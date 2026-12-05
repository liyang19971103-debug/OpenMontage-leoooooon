"""Photo mosaic whose lit tiles spell 14亿 (technique: 照片马赛克·拼图揭幕). Writes public/mosaic_dim.jpg + mosaic_lit.jpg (3x res)."""
import re, sys, io
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
from fontTools.ttLib import TTFont

P = Path(__file__).resolve().parents[1]
FS = Path(sys.argv[1])  # dir with unpacked fontsource packs
pkg = next(FS.glob("fontsource-noto-serif-sc-*/package"))
css = (pkg / "900.css").read_text()
def chunk_for(ch):
    for m in re.finditer(r"@font-face\s*{(.*?)}", css, re.S):
        b = m.group(1); url = re.search(r"files/([^)]+\.woff2)", b).group(1); r = re.search(r"unicode-range:\s*([^;]+);", b)
        for part in r.group(1).split(","):
            part = part.strip()[2:]
            a, _, z = part.partition("-"); z = z or a
            if int(a, 16) <= ord(ch) <= int(z, 16): return pkg / "files" / url
def ttf(path):
    f = TTFont(str(path)); f.flavor = None; b = io.BytesIO(); f.save(b); b.seek(0); return b
SCALE = 3; TW = 30 * SCALE; COLS, ROWS = 36, 64
Wd, Hd = COLS * TW, ROWS * TW
# glyph mask at 1x then measured per tile
mask = Image.new("L", (1080, 1920), 0); d = ImageDraw.Draw(mask)
f_num = ImageFont.truetype(ttf(chunk_for("1")), 420); f_yi = ImageFont.truetype(ttf(chunk_for("亿")), 420)
text = [("1", f_num), ("4", f_num), ("亿", f_yi)]
widths = [d.textbbox((0, 0), t, font=f)[2] - d.textbbox((0, 0), t, font=f)[0] for t, f in text]
gap = 6; total = sum(widths) + gap * 2; x = (1080 - total) / 2; ybase = 600
for (t, f), w in zip(text, widths):
    bb = d.textbbox((0, 0), t, font=f); d.text((x - bb[0], ybase - bb[1] + (0 if t != "亿" else -10)), t, font=f, fill=255); x += w + gap
m = np.array(mask, np.float32) / 255
cov = m.reshape(ROWS, 30, COLS, 30).mean(axis=(1, 3))
Image.fromarray((m * 255).astype(np.uint8)).save(P / "assets/mosaic_mask.png")

srcs = sorted((P / "public/img").glob("h_*.jpg")) + [P / f"public/img/{n}.jpg" for n in ["dish_duck", "dish_xlb", "dish_mapo", "chopsticks", "reunion", "friends", "foreigner"]]
tiles = []
for s in srcs:
    im = Image.open(s).convert("RGB"); w, h = im.size; side = min(w, h)
    for j, (ox, oy, z) in enumerate([(0.5, 0.5, 1.0), (0.5, 0.35, 0.7), (0.4, 0.6, 0.6)]):
        sd = int(side * z); cx, cy = int(w * ox), int(h * oy)
        box = (max(0, cx - sd // 2), max(0, cy - sd // 2)); box = (*box, box[0] + sd, box[1] + sd)
        tiles.append(im.crop(box).resize((TW - 4, TW - 4), Image.LANCZOS))
rng = np.random.default_rng(14)
dim = Image.new("RGB", (Wd, Hd), (11, 8, 7)); lit = dim.copy()
gold = Image.new("RGB", (TW - 4, TW - 4), (227, 184, 103))
for r in range(ROWS):
    for c in range(COLS):
        t = tiles[rng.integers(len(tiles))]
        k = float(cov[r, c])
        dt = ImageEnhance.Brightness(ImageEnhance.Color(t).enhance(0.55)).enhance(0.34 + rng.uniform(-0.06, 0.06))
        dim.paste(dt, (c * TW + 2, r * TW + 2))
        if k > 0.08:
            lt = Image.blend(ImageEnhance.Brightness(t).enhance(1.25), gold, 0.32)
            lt = Image.blend(dt, lt, min(1, k * 1.6))
        else:
            lt = dt
        lit.paste(lt, (c * TW + 2, r * TW + 2))
dim.save(P / "public/mosaic_dim.jpg", quality=86); lit.save(P / "public/mosaic_lit.jpg", quality=86)
# which tile sits at the start-of-zoom focus (portrait grandma) — put a grandma tile at the center tile
print("ok", Wd, Hd, len(tiles), "glyph rows", np.where(cov.max(1) > 0.08)[0][[0, -1]])
# soft gold glow of the glyph + a crisp edge line (overlaid in the drop for legibility)
from PIL import ImageFilter
mk = Image.open(P / "assets/mosaic_mask.png")
glow = mk.filter(ImageFilter.GaussianBlur(18))
edge = mk.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.MaxFilter(3))
rgba = np.zeros((1920, 1080, 4), np.uint8); rgba[..., 0], rgba[..., 1], rgba[..., 2] = 251, 220, 150
rgba[..., 3] = np.clip(np.array(glow, np.float32) * 0.55 + np.array(edge, np.float32) * 0.9, 0, 255).astype(np.uint8)
Image.fromarray(rgba, "RGBA").save(P / "public/mosaic_glow.png", optimize=True)
