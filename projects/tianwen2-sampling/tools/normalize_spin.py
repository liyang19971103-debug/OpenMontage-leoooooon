"""Re-frame the A2 rotation clip so the rock keeps a constant size and stays centred.

The clip is a sequence of CNSA shots taken at different ranges, so the rock jumps in size
between shots. Per frame: bbox of bright pixels → smoothed centre/size → square crop → 720².
"""
import subprocess, sys
import numpy as np
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
src, dst = ROOT / "public/fx/a2_spin_raw.mp4", ROOT / "public/fx/a2_spin.mp4"
S = 720
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, S, S)
boxes = []
for f in fr:
    ys, xs = np.where(f > 40)
    if len(xs) < 200:
        boxes.append(boxes[-1] if boxes else (S / 2, S / 2, S * 0.6)); continue
    x0, x1 = np.percentile(xs, [1, 99]); y0, y1 = np.percentile(ys, [1, 99])
    boxes.append(((x0 + x1) / 2, (y0 + y1) / 2, max(x1 - x0, y1 - y0)))
b = np.array(boxes)
# light smoothing inside shots only (a big size jump = new shot)
out = b.copy()
for i in range(len(b)):
    lo, hi = max(0, i - 2), min(len(b), i + 3)
    win = [j for j in range(lo, hi) if abs(b[j, 2] - b[i, 2]) < 0.15 * b[i, 2]]
    out[i] = b[win].mean(0)
rgb = subprocess.run(["ffmpeg", "-v", "error", "-i", str(src), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
rgb = np.frombuffer(rgb, np.uint8).reshape(-1, S, S, 3)
from PIL import Image
enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{S}x{S}", "-r", "30", "-i", "-",
                        "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(dst)], stdin=subprocess.PIPE)
for f, (cx, cy, sz) in zip(rgb, out):
    side = sz / 0.62  # rock fills 62 % of the frame
    pad = int(side)
    canvas = np.zeros((S + 2 * pad, S + 2 * pad, 3), np.uint8); canvas[pad:pad + S, pad:pad + S] = f
    x0, y0 = int(cx - side / 2) + pad, int(cy - side / 2) + pad
    crop = Image.fromarray(canvas[y0:y0 + int(side), x0:x0 + int(side)]).resize((S, S), Image.LANCZOS)
    enc.stdin.write(np.asarray(crop).tobytes())
enc.stdin.close(); enc.wait()
print("frames", len(fr), "size range", int(b[:, 2].min()), int(b[:, 2].max()))
