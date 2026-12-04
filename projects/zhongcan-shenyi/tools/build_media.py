"""Prepare public/ media: graded-ready vertical clips, resized stills, grain, paper, globe points, mosaic."""
import json, subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageDraw, ImageFont, ImageEnhance

P = Path(__file__).resolve().parents[1]
PUB = P / "public"; (PUB / "vid").mkdir(parents=True, exist_ok=True); (PUB / "img").mkdir(exist_ok=True)
V = P / "assets/video"; I = P / "assets/images"

CLIPS = {  # name: (pixabay id, start s, dur s, x-center fraction for 9:16 crop)
 "knife": (11610, 7.0, 5, 0.55), "chop": (11592, 17.0, 5, 0.52), "wok": (367547, 0, 5, 0.5),
 "wok2": (367546, 0, 5, 0.5), "wonton": (11613, 23.0, 5, 0.5), "dough": (11563, 1.0, 5, 0.45),
 "brush": (10378, 0.0, 5, 0.5), "lantern": (57770, 0.0, 6, 0.5), "gold": (215544, 0.0, 9, 0.5),
 "soup": (11614, 8.0, 5, 0.5),
}
for name, (pid, ss, d, xc) in CLIPS.items():
    out = PUB / f"vid/{name}.mp4"
    if out.exists(): continue
    src = V / f"px_{pid}.mp4"
    w, h = map(int, subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(src)]).decode().strip().split(","))
    if w / h > 9 / 16:
        cw = int(h * 9 / 16) // 2 * 2; x = int(min(max(xc * w - cw / 2, 0), w - cw))
        vf = f"crop={cw}:{h}:{x}:0,scale=1080:1920:flags=lanczos"
    else:
        vf = "scale=1080:-2:flags=lanczos,crop=1080:1920"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(ss), "-i", str(src), "-t", str(d), "-an", "-vf", vf + ",fps=30",
                    "-c:v", "libx264", "-crf", "19", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out)], check=True)
    print("clip", name)

# stills: verticals to 1080x1920 cover, squares to 1080
for f in sorted(I.glob("*.jpg")):
    out = PUB / f"img/{f.name}"
    if out.exists(): continue
    im = Image.open(f).convert("RGB")
    if im.width < im.height:
        im = im.resize((1080, round(im.height * 1080 / im.width)), Image.LANCZOS)
        top = (im.height - 1920) // 2; im = im.crop((0, max(0, top), 1080, max(0, top) + 1920))
    else:
        im = im.resize((1080, 1080), Image.LANCZOS)
    im.save(out, quality=90); print("img", f.name)

# grain tiles
rng = np.random.default_rng(7)
for k in range(4):
    out = PUB / f"grain_{k}.png"
    if out.exists(): continue
    nse = rng.normal(0, 1, (512, 512)); a = np.clip(np.abs(nse) * 46, 0, 255).astype(np.uint8)
    img = np.zeros((512, 512, 4), np.uint8); img[..., :3] = np.where(nse[..., None] > 0, 235, 20); img[..., 3] = a
    Image.fromarray(img, "RGBA").save(out, optimize=True)

# rice paper: warm cream with fibers (opaque, 1080x1920)
out = PUB / "paper.jpg"
if not out.exists():
    base = np.ones((1920, 1080, 3), np.float32) * np.array([242, 232, 213], np.float32)
    n1 = rng.normal(0, 1, (480, 270)); n1 = np.array(Image.fromarray(((n1 - n1.min()) / np.ptp(n1) * 255).astype(np.uint8)).resize((1080, 1920), Image.BICUBIC), np.float32) / 255
    base *= (0.94 + 0.08 * n1[..., None])
    fib = Image.new("L", (1080, 1920), 0); d = ImageDraw.Draw(fib)
    for _ in range(2600):
        x, y = rng.uniform(0, 1080), rng.uniform(0, 1920); ang = rng.uniform(0, np.pi); L = rng.uniform(8, 60)
        d.line([(x, y), (x + np.cos(ang) * L, y + np.sin(ang) * L)], fill=int(rng.uniform(40, 120)), width=1)
    fib = np.array(fib.filter(ImageFilter.GaussianBlur(0.6)), np.float32) / 255
    base *= (1 - 0.10 * fib[..., None])
    Image.fromarray(np.clip(base, 0, 255).astype(np.uint8)).save(out, quality=92)

# globe land points (lat, lon) on a fibonacci sphere
out = PUB / "globe.json"
if not out.exists():
    from global_land_mask import globe
    N = 9000; i = np.arange(N) + 0.5
    lat = np.degrees(np.arcsin(1 - 2 * i / N)); lon = (np.degrees(np.pi * (1 + 5 ** 0.5) * i) % 360) - 180
    land = globe.is_land(lat, lon)
    pts = [[round(float(a), 2), round(float(b), 2)] for a, b in zip(lat[land], lon[land])]
    json.dump(pts, open(out, "w")); print("globe pts", len(pts))
