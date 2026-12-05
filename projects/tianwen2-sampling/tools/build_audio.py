"""Mix narration + procedural score into public/audio/mix.wav (48 kHz stereo).

Score: low drone (55 Hz root + fifth, slow swell), sub-thump hits on the five shake beats,
a rising whoosh into the touchdown. VO is placed at the timeline offsets; drone ducks under VO.
"""
import json, subprocess
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
tl = json.loads((ROOT / "artifacts/timeline.json").read_text())
N = int(tl["total"] * SR)

def load(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).astype(np.float64)

vo = np.zeros(N)
for s in tl["segments"]:
    a = load(ROOT / "assets/audio" / s["file"]); i = int(s["start"] * SR)
    vo[i:i + len(a)] += a[: max(0, N - i)]

t = np.arange(N) / SR
rngn = np.random.default_rng(3)
# drone
drone = 0.5 * np.sin(2 * np.pi * 55 * t) + 0.3 * np.sin(2 * np.pi * 82.41 * t + 0.4) + 0.15 * np.sin(2 * np.pi * 110 * t + 1.1)
drone *= 0.6 + 0.4 * np.sin(2 * np.pi * t / 9.0) ** 2
noise = rngn.standard_normal(N)
k = np.exp(-np.arange(2000) / 400.0); k /= k.sum()
air = np.convolve(noise, k, mode="same") * 0.6
bed = (drone + air) * 0.09
# duck under narration (envelope follower)
env = np.convolve(np.abs(vo), np.ones(4800) / 4800, mode="same")
bed *= 1 - 0.55 * np.clip(env / (env.max() * 0.25 + 1e-9), 0, 1)
# hits
M = tl["marks"]
hits = [M["ho3Lock"], M["r1"], M["r2"], M["r3"], M["touchdown"]]
fx = np.zeros(N)
for h in hits:
    i = int(h * SR); L = int(0.9 * SR); tt = np.arange(L) / SR
    f = 46 + 50 * np.exp(-tt * 18)
    thump = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 5.5)
    click = rngn.standard_normal(L) * np.exp(-tt * 60) * 0.25
    fx[i:i + L] += (thump + click)[: max(0, N - i)] * (0.75 if h != M["touchdown"] else 1.0)
# whoosh into touchdown
w0, w1 = int((M["touchdown"] - 1.6) * SR), int(M["touchdown"] * SR)
sw = rngn.standard_normal(w1 - w0); ramp = np.linspace(0, 1, w1 - w0) ** 2.5
kk = np.exp(-np.arange(300) / 60.0); kk /= kk.sum()
fx[w0:w1] += np.convolve(sw, kk, mode="same") * ramp * 0.5
# low tail swell at the end
mix = vo * 1.0 + bed + fx * 0.55
mix /= max(1e-9, np.abs(mix).max()) / 0.89
st = np.stack([mix, mix], 1).astype(np.float32)
out = ROOT / "public/audio/mix_raw.f32"
st.tofile(out)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(out),
                "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", str(SR), str(ROOT / "public/audio/mix.wav")], check=True)
out.unlink()
print("ok", N / SR)
