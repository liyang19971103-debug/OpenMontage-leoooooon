"""Cut the licensed track to the film grid, detect kick/snare hits, synthesize SFX, emit lib/data.gen.ts.

    python projects/the-tag/music/prepare_music.py

Inputs : music/music_src.mp3 (Pixabay "Sad Soul Hip Hop" by AlexGrohl, Pixabay Content License), ../timeline.json
Outputs: public/music.mp3, public/sfx.mp3, lib/data.gen.ts (timeline + beat/kick/snare grids for the scenes)
"""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

PROJ = Path(__file__).resolve().parents[1]
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
SR = 48000
DUR = TL["duration_s"]
OFF = TL["music"]["offset_s"]


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True)
    if r.returncode:
        sys.exit(r.stderr.decode()[-1500:])
    return r.stdout


def cut_music():
    fade_at = DUR - 4.0
    af = f"afade=t=in:st=0:d=0.25,afade=t=out:st={fade_at:.2f}:d=4,loudnorm=I=-16:TP=-1.5:LRA=11,aresample={SR}"
    sh(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", f"{OFF:.3f}", "-t", f"{DUR + 0.2:.3f}",
        "-i", str(PROJ / "music/music_src.mp3"), "-af", af, "-ac", "2", "-b:a", "256k", str(PROJ / "public/music.mp3")])
    raw = sh(["ffmpeg", "-hide_banner", "-loglevel", "error", "-i", str(PROJ / "public/music.mp3"), "-ac", "1", "-ar", "22050", "-f", "f32le", "-"])
    return np.frombuffer(raw, dtype=np.float32)


def band_onsets(y, sr, lo, hi, thr):
    hop = 256; n = 2048
    frames = np.lib.stride_tricks.sliding_window_view(y, n)[::hop] * np.hanning(n)
    S = np.abs(np.fft.rfft(frames, axis=1))
    f = np.fft.rfftfreq(n, 1 / sr)
    e = S[:, (f >= lo) & (f < hi)].sum(1)
    e = np.log1p(e)
    flux = np.maximum(0, np.diff(e, prepend=e[0]))
    t = (np.arange(len(flux)) * hop + n / 2) / sr
    w = int(3.0 * sr / hop)  # adaptive: normalise by the local 6 s max so quiet sections still register
    from numpy.lib.stride_tricks import sliding_window_view as swv
    pad = np.pad(flux, (w, w), mode="edge")
    flux = flux / (swv(pad, 2 * w + 1).max(1)[: len(flux)] + 1e-9) * (e > np.percentile(e, 20))
    hits, last = [], -1
    for i in range(1, len(flux) - 1):
        if flux[i] > thr and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1] and t[i] - last > 0.18:
            hits.append((round(float(t[i]), 3), round(float(flux[i]), 2))); last = t[i]
    return hits


# ---------- SFX synthesis (deterministic, seeded) ----------
rng = np.random.default_rng(7)
def env(n, a=0.002, d=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)
def noise(sec): return rng.standard_normal(int(sec * SR))
def tone(f, sec, d=0.3, a=0.002):
    t = np.arange(int(sec * SR)) / SR
    return np.sin(2 * np.pi * f * t) * env(len(t), a, d)
def lp(x, k):  # crude one-pole lowpass, k in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i, v in enumerate(x):
        s += k * (v - s); y[i] = s
    return y
def hp(x, k): return x - lp(x, k)
def sweep(f0, f1, sec, d):
    t = np.arange(int(sec * SR)) / SR
    f = f0 * (f1 / f0) ** (t / sec)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.01, d)

def make(kind):
    if kind == "tag_tick":   return 0.35 * (tone(2400, .25, .05) + .5 * tone(3600, .25, .03)) + .1 * hp(noise(.25), .5) * env(int(.25*SR), .001, .01)
    if kind == "hit_soft":   return 0.6 * sweep(120, 45, .9, .35) + .15 * lp(noise(.9), .05) * env(int(.9*SR), .005, .15)
    if kind == "door_creak": t=np.arange(int(1.6*SR))/SR; return 0.12*np.sign(np.sin(2*np.pi*(180+60*np.sin(t*3))*t))*lp(np.abs(noise(1.6)),.02)*np.sin(np.pi*t/1.6)
    if kind == "light_swell":t=np.arange(int(2.5*SR))/SR; return 0.18*lp(noise(2.5),.01)*(t/2.5)**2*np.exp(-np.maximum(0,t-2.2)*20)
    if kind in ("box_lid","ribbon","ticket","paper","page"):
        sec = {"page": .35, "paper": .6}.get(kind, .45)
        x = hp(noise(sec), .3) * env(int(sec*SR), .01, sec/3)
        return (0.18 if kind != "page" else 0.22) * lp(x, .35)
    if kind == "glass":      return 0.25 * (tone(1760,1.2,.6)+.6*tone(2637,1.2,.4)+.3*tone(4186,1.2,.25))
    if kind == "glass_clink":return 0.2 * (tone(2093,.8,.25)+.5*tone(3136,.8,.18))
    if kind == "bottle":     return 0.25 * (tone(880,1,.5)+.4*tone(1318,1,.35))
    if kind == "pen":        x=hp(noise(1.2),.6)*(0.5+0.5*np.sin(np.arange(int(1.2*SR))/SR*2*np.pi*7)); return .05*x*env(len(x),.05,.8)
    if kind == "pen_strike": x=hp(noise(.5),.5)*env(int(.5*SR),.01,.2); return .12*x
    if kind == "room_tone":  return 0.05 * lp(noise(3.4), .004) * np.sin(np.pi*np.arange(int(3.4*SR))/SR/3.4)
    if kind == "whoosh":     t=np.arange(int(.8*SR))/SR; return .3*lp(noise(.8),.08)*np.sin(np.pi*t/.8)**3
    if kind == "mirror":     return 0.15 * (tone(1046,1.5,.9,.05)+tone(1568,1.5,.7,.05))
    if kind == "tag_drop":   return 0.3 * tone(1900,.2,.04) + .2*sweep(300,120,.2,.06)
    if kind == "slam":       return 0.7 * sweep(90,40,.7,.25) + .25*hp(noise(.7),.4)*env(int(.7*SR),.001,.05)
    if kind == "type_roll":  x=np.zeros(int(1.6*SR)); [x.__setitem__(slice(i,i+800), x[i:i+800]+tone(3000,800/SR,.004)) for i in range(0,len(x)-800,int(SR*.045))]; return .25*x*np.linspace(1,.3,len(x))
    if kind == "tag_flip":   return .25*lp(noise(.3),.2)*env(int(.3*SR),.005,.08)
    if kind == "stamp":      return .8*sweep(110,50,.5,.12) + .3*lp(noise(.5),.1)*env(int(.5*SR),.001,.04)
    if kind == "thread_snap":return .4*hp(noise(.3),.6)*env(int(.3*SR),.0005,.03) + .2*tone(1200,.3,.05)
    if kind == "curtain":    t=np.arange(int(2.2*SR))/SR; return .25*lp(noise(2.2),.03)*np.sin(np.pi*np.minimum(1,t/2.0))**2
    if kind == "thud_low":   return .7*sweep(70,35,1.4,.5)
    if kind == "line_draw":  t=np.arange(int(1.8*SR))/SR; return .1*lp(noise(1.8),.05)*np.sin(np.pi*t/1.8)
    if kind == "chime":      return 0.18 * (tone(1318,2.5,1.2)+.7*tone(1975,2.5,.9)+.4*tone(2637,2.5,.6))
    if kind == "snip":       return .35*(hp(noise(.12),.7)*env(int(.12*SR),.0005,.02)) + .25*tone(4200,.12,.02)
    if kind == "spray":      t=np.arange(int(.9*SR))/SR; return .18*hp(noise(.9),.5)*np.exp(-t*3)*np.minimum(1,t/.03)
    raise KeyError(kind)


def write_sfx():
    out = np.zeros(int((DUR + 3) * SR))
    for c in TL["sfx"]:
        x = make(c["kind"]); i = int(c["t"] * SR)
        out[i:i + len(x)] += x[: len(out) - i]
    out = np.tanh(out * 1.2) * 0.8
    st = (np.stack([out, out], 1) * 32767).astype("<i2")
    tmp = PROJ / "public/.sfx.tmp.wav"
    with wave.open(str(tmp), "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes())
    sh(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(tmp), "-b:a", "192k", str(PROJ / "public/sfx.mp3")])
    tmp.unlink()


def main():
    y = cut_music()
    kicks = band_onsets(y, 22050, 30, 140, 0.30)
    snares = band_onsets(y, 22050, 1800, 6000, 0.35)
    write_sfx()
    data = {"timeline": TL, "kicks": kicks, "snares": snares}
    (PROJ / "lib/data.gen.ts").write_text(
        "// AUTO-GENERATED by music/prepare_music.py — do not edit.\n"
        "export const DATA = " + json.dumps(data, ensure_ascii=False) + " as const;\n", encoding="utf-8")
    print(f"music.mp3 + sfx.wav written; {len(kicks)} kicks, {len(snares)} snares")


if __name__ == "__main__":
    main()
