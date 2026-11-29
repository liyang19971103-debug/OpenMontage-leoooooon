"""
《减法》— 原创程序化配乐 + 逐帧节拍图（beatmap）生成器

    python projects/subtraction/tools/make_music.py

Writes
  public/music.wav, public/music.mp3     master (120.0 s, 120 BPM, D minor)
  src/beatmap.ts                         CUE frames + per-frame envelopes + event frame lists
  assets/audio/stems/*.wav               stems for inspection (gitignored)

Design rule: THIS FILE IS THE CLOCK. Every cue the visuals use (text slams,
flashes, zoom punches, deletions, the silence, the drop) is defined here in
CUE, placed on the 120-BPM grid, scored here, and exported to beatmap.ts.
Scenes import CUE/ events from beatmap.ts — no hand-estimated frame numbers.

Arrangement follows the narrative AND performs the subtraction:
  0-26s  layers are ADDED bar by bar  -> densest at 26s ("存储已满")
  26-36s breakdown (为道日损)
  36-50s each deletion removes one musical layer
  86-90s near-silence (only a faint heartbeat, one click)
  90s    drop = fewest elements, heaviest hit (kick + sub + one bell)
  110-120s heartbeat -> one tone -> silence
"""
from __future__ import annotations

import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 44100
BPM = 120
FPS = 30
BEAT_F = 15                     # frames per beat
BAR_F = 60
TOTAL_FRAMES = 3600             # 120 s
N = int(TOTAL_FRAMES / FPS * SR)
rng = np.random.default_rng(1129)

# --------------------------------------------------------------------- CUES
# Named narrative cues, in frames, all on the beat grid (multiples of 15, or 7.5 rounded).
CUE = {
    # hook (0-4s) — shared by H1/H2/H3
    "hook": 0, "h1": 30, "h2": 60, "h3": 90,
    # scan (4-14s)
    "scan": 120, "row0": 135, "row1": 165, "row2": 195, "row3": 225, "row4": 240, "row5": 255,
    "tree": 270, "treeFull": 360, "treeNote": 390,
    # addition (14-26s)
    "add": 420, "inst1": 450, "inst2": 510, "inst3": 570,
    "curve": 600, "refill1": 630, "refill2": 690, "refill3": 750, "full": 780,
    # 为道日损 (26-36s)
    "minus": 840, "quoteA": 900, "quoteB": 960, "trans": 1020, "trans2": 1050,
    # delete (36-50s)  — ~30% re-hook
    "del": 1080, "d1": 1140, "d2": 1200, "d3": 1260, "d4": 1320, "d5": 1380, "cache": 1440,
    # error (50-62s)
    "errSel": 1500, "err": 1560, "wrong": 1620, "bind": 1680, "cut": 1740, "line": 1770,
    # two processes (62-72s)
    "proc": 1860, "letgo": 2040,
    # last file (72-86s) — ~60% re-hook
    "last": 2160, "reveal": 2220, "fear1": 2370, "fear2": 2430, "confirm": 2520,
    # near-silence (86-90s)
    "silence": 2580, "click": 2685,
    # drop (90-102s)
    "drop": 2700, "p1": 2760, "p2": 2790, "p3": 2820, "admin": 2850, "quote2": 2880, "trans3": 2970,
    # golden line (102-110s)
    "gold": 3060, "gold2": 3180,
    # outro (110-120s)
    "outro": 3300, "input": 3360, "cta": 3420, "mark": 3480, "end": 3570,
}


def sec(frame: float) -> float:
    return frame / FPS


def smp(seconds: float) -> int:
    return int(round(seconds * SR))


def bt(beat: float) -> float:          # beat index -> seconds
    return beat * 0.5


# --------------------------------------------------------------------- dsp helpers
def _sos(kind, fc, order=2):
    if kind == "band":
        lo, hi = fc
        return butter(order, [lo, min(hi, SR * 0.45)], btype="band", fs=SR, output="sos")
    return butter(order, min(fc, SR * 0.45), btype=kind, fs=SR, output="sos")


def lp(x, fc, order=2):
    return sosfilt(_sos("low", fc, order), x)


def hp(x, fc, order=2):
    return sosfilt(_sos("high", fc, order), x)


def bp(x, lo, hi, order=2):
    return sosfilt(_sos("band", (lo, hi), order), x)


def hz(name: str) -> float:
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
             "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    p, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((12 * (o + 1) + names[p] - 69) / 12)


def tt(n):
    return np.arange(n) / SR


def env_ad(n, a=0.002, d=0.2, curve=1.0):
    e = np.exp(-tt(n) / max(d, 1e-4) * curve)
    na = max(1, smp(a))
    e[:na] *= np.linspace(0, 1, na)
    return e


# --------------------------------------------------------------------- instruments
def kick(punch=1.0, length=0.42, tone=48):
    n = smp(length)
    t = tt(n)
    f = tone + 210 * punch * np.exp(-t * 45)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 8.0)
    click = hp(rng.standard_normal(n), 3000) * np.exp(-t * 600) * 0.25
    return np.tanh((body + click) * 2.2) * 0.95


def rim(length=0.09):
    n = smp(length)
    t = tt(n)
    x = np.sin(2 * np.pi * 1730 * t) * 0.6 + np.sin(2 * np.pi * 820 * t) * 0.5
    return (x + bp(rng.standard_normal(n), 2000, 7000) * 0.4) * np.exp(-t * 70)


def clap(length=0.3):
    n = smp(length)
    t = tt(n)
    env = np.zeros(n)
    for off in (0.0, 0.007, 0.015, 0.024):
        i = smp(off)
        env[i:] += np.exp(-t[: n - i] * 200) * 0.7
    env += np.exp(-t * 18) * 0.45
    return bp(rng.standard_normal(n), 1100, 7000) * env


def hat(open_=False):
    n = smp(0.28 if open_ else 0.045)
    t = tt(n)
    sig = sum(np.sign(np.sin(2 * np.pi * f * t)) for f in (3140, 4170, 5280, 6610, 8130))
    sig = hp(sig / 5 + 0.6 * rng.standard_normal(n), 7000, 3)
    return sig * np.exp(-t * (11 if open_ else 95)) * 0.6


def sub(freq, length, drive=1.4):
    n = smp(length)
    t = tt(n)
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
    e = np.minimum(1, t / 0.006) * np.minimum(1, (length - t) / 0.02).clip(0, 1)
    return np.tanh(x * drive) * e


def fm_bell(freq, length=1.2, idx=2.6, ratio=3.5, decay=2.2):
    n = smp(length)
    t = tt(n)
    mod_env = np.exp(-t * decay * 2.2)
    m = np.sin(2 * np.pi * freq * ratio * t) * idx * mod_env
    car = np.sin(2 * np.pi * freq * t + m)
    return car * env_ad(n, 0.002, 1 / decay)


def pluck(freq, length=0.22, bright=3200):
    n = smp(length)
    t = tt(n)
    x = 2 * ((t * freq) % 1.0) - 1.0
    x = 0.6 * x + 0.4 * np.sign(np.sin(2 * np.pi * freq * t))
    return lp(x, bright) * np.exp(-t * 16)


def pad(notes, length, cutoff=1400, a=0.3):
    n = smp(length)
    t = tt(n)
    L = np.zeros(n)
    R = np.zeros(n)
    for k, nt in enumerate(notes):
        f = hz(nt)
        for d, side in ((-0.06, 0), (0.06, 1)):
            ff = f * 2 ** (d / 12)
            tri = 2 * np.abs(2 * ((t * ff + 0.17 * k) % 1.0) - 1) - 1
            (L if side == 0 else R)[:] += tri
    e = np.minimum(1, t / a) * np.minimum(1, (length - t) / 0.4).clip(0, 1)
    return np.stack([lp(L, cutoff) * e, lp(R, cutoff) * e]) / (len(notes) * 2)


def drone(freq, length):
    n = smp(length)
    t = tt(n)
    x = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 1.5 * t + 0.3) + 0.3 * np.sin(2 * np.pi * freq * 2.003 * t)
    wob = 0.75 + 0.25 * np.sin(2 * np.pi * 0.25 * t)
    e = np.minimum(1, t / 1.2) * np.minimum(1, (length - t) / 0.8).clip(0, 1)
    return lp(x, 600) * wob * e * 0.6


def boom(length=2.6, f0=70, f1=30):
    n = smp(length)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t * 2.5)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5) * 1.8)


def crash(length=2.0):
    n = smp(length)
    t = tt(n)
    return hp(rng.standard_normal(n), 4000) * np.exp(-t * 2.0) * 0.5


def riser(length, lo=300, hi=9000):
    n = smp(length)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    edges = np.linspace(0, n, 41).astype(int)
    for k in range(40):
        a, b = edges[k], edges[k + 1]
        fc = lo * (hi / lo) ** (k / 40)
        out[a:b] = bp(x[max(0, a - 1500):b], fc * 0.7, fc * 1.4)[-(b - a):]
    return out * np.linspace(0, 1, n) ** 2.4


def alarm(length=0.22, f=1320):
    n = smp(length)
    t = tt(n)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return lp(x, 5000) * np.minimum(1, (length - t) / 0.03).clip(0, 1) * np.minimum(1, t / 0.003)


def blip(f0=2400, f1=3600, length=0.07):
    n = smp(length)
    t = tt(n)
    f = np.linspace(f0, f1, n)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 45)


def ui_click():
    n = smp(0.035)
    t = tt(n)
    return (np.sin(2 * np.pi * 2900 * t) * 0.5 + hp(rng.standard_normal(n), 4000) * 0.5) * np.exp(-t * 300)


def delete_zap(length=0.45):
    """descending bit-crushed zap — the 'delete' sound."""
    n = smp(length)
    t = tt(n)
    f = 1800 * (90 / 1800) ** (t / length)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    step = 14
    x = np.repeat(x[::step], step)[:n]
    x = np.round(x * 6) / 6
    return x * np.exp(-t * 6) * 0.6


def glitch(length=0.5):
    n = smp(length)
    x = np.zeros(n)
    seg = smp(0.018)
    for i in range(0, n, seg):
        m = min(seg, n - i)
        f = rng.choice([180, 360, 720, 1440, 2880])
        x[i:i + m] = np.sign(np.sin(2 * np.pi * f * tt(m))) * rng.uniform(0.1, 1.0) * (rng.random() > 0.25)
    return lp(x, 8000) * 0.45


def snap():
    n = smp(0.25)
    t = tt(n)
    return (hp(rng.standard_normal(n), 2500) * np.exp(-t * 60) + np.sin(2 * np.pi * 140 * t) * np.exp(-t * 25)) * 0.8


def heartbeat(gain=1.0):
    out = np.zeros(smp(0.7))
    a = lp(kick(0.35, 0.3, 42), 500)
    b = lp(kick(0.25, 0.3, 40), 450) * 0.6
    out[: len(a)] += a
    i = smp(0.24)
    out[i:i + len(b)] += b[: len(out) - i]
    return out * gain


def sine_tone(freq, length, a=0.01):
    n = smp(length)
    t = tt(n)
    return np.sin(2 * np.pi * freq * t) * np.minimum(1, t / a) * np.minimum(1, (length - t) / 0.6).clip(0, 1)


# --------------------------------------------------------------------- tracks
class Track:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, sig, at, gain=1.0, pan=0.0):
        i = smp(at)
        if i >= N:
            return
        if sig.ndim == 1:
            st = np.stack([sig * np.sqrt(0.5 * (1 - pan)), sig * np.sqrt(0.5 * (1 + pan))]) * gain * 1.41
        else:
            st = sig * gain
        m = min(st.shape[1], N - i)
        self.x[:, i:i + m] += st[:, :m]


KICK, SNARE, HAT, BASS, MUS, FX = (Track() for _ in range(6))
EV = {"kick": [], "snare": [], "hat": [], "impact": [], "hit": [], "delete": [], "blip": []}
IMPACT_W: dict[int, float] = {}       # impact frame -> visual weight 0..1


def fr(seconds):
    return int(round(seconds * FPS))


def K(beat, g=1.0, punch=1.0, tone=48):
    KICK.add(kick(punch, tone=tone), bt(beat), g)
    EV["kick"].append(fr(bt(beat)))


def CL(beat, g=0.7):
    SNARE.add(clap(), bt(beat), g, 0.05)
    EV["snare"].append(fr(bt(beat)))


def RIM(beat, g=0.4):
    SNARE.add(rim(), bt(beat), g, -0.2)


def H(beat, g=0.25, open_=False):
    HAT.add(hat(open_), bt(beat), g, 0.25)
    EV["hat"].append(fr(bt(beat)))


def HIT(frame):
    EV["hit"].append(int(frame))


def IMPACT(frame, w=1.0, crash_g=0.3):
    t = sec(frame)
    FX.add(boom(), t, 0.85 * w)
    FX.add(kick(1.4, 0.6, 40), t, 0.9 * w)
    if crash_g:
        FX.add(crash(1.6), t, crash_g * w)
    EV["impact"].append(int(frame))
    IMPACT_W[int(frame)] = round(w, 2)


def beat_of(frame):
    return frame / BEAT_F


def groove(bar0, bars, *, kick_g=1.0, clap_on=True, hats="8", rimshot=False):
    for b in range(bar0, bar0 + bars):
        for q in range(4):
            K(b * 4 + q, kick_g)
        if clap_on:
            CL(b * 4 + 1)
            CL(b * 4 + 3)
        if hats == "8":
            for q in range(4):
                H(b * 4 + q + 0.5, 0.28)
        elif hats == "16":
            for s16 in range(16):
                H(b * 4 + s16 / 4, 0.3 if s16 % 2 else 0.14, open_=(s16 % 8 == 6))
        if rimshot:
            RIM(b * 4 + 2.75)
            RIM(b * 4 + 3.5, 0.3)


PROG = [("D2", ["D3", "F3", "A3", "C4"]), ("Bb1", ["D3", "F3", "Bb3", "D4"]),
        ("F1", ["C3", "F3", "A3", "C4"]), ("C2", ["C3", "E3", "G3", "C4"])]
ARP = {"D2": ["D5", "A4", "F5", "A4", "C5", "A4", "E5", "A4"],
       "Bb1": ["D5", "Bb4", "F5", "Bb4", "D5", "Bb4", "A4", "Bb4"],
       "F1": ["C5", "A4", "F5", "A4", "C5", "A4", "G5", "A4"],
       "C2": ["E5", "C5", "G5", "C5", "E5", "C5", "D5", "C5"]}


def bassline(bar, root, g=0.55, pattern=(0.5, 1.5, 2.5, 3.5), length=0.22):
    for p in pattern:
        BASS.add(sub(hz(root) * 2, length), bt(bar * 4 + p), g)


def arp_bar(bar, root, g=0.12, every=0.5):
    notes = ARP[root]
    k = 0
    b = 0.0
    while b < 4:
        MUS.add(pluck(hz(notes[k % len(notes)])), bt(bar * 4 + b), g, pan=(-0.4 if k % 2 else 0.4))
        k += 1
        b += every


# ===================================================================== ARRANGEMENT
# ---- HOOK (bars 0-1): alarm pulses on the three hook hits, riser into scan
IMPACT(CUE["hook"], 1.0, 0.35)
FX.add(glitch(0.3), 0.0, 0.5)
for f in (CUE["h1"], CUE["h2"], CUE["h3"]):
    FX.add(alarm(0.16, 1320), sec(f), 0.32)
    FX.add(alarm(0.16, 990), sec(f) + 0.18, 0.28)
    K(beat_of(f), 0.75, 0.8)
    HIT(f)
MUS.add(drone(hz("D2"), 4.2), 0.0, 0.5)
FX.add(riser(1.0), sec(CUE["scan"]) - 1.0, 0.35)

# ---- SCAN (bars 2-6): kick + sub + 8th hats; a blip per scanned file row
groove(2, 5, clap_on=False, hats="8")
for bar in range(2, 7):
    root = PROG[(bar - 2) % 4][0]
    bassline(bar, root, 0.5)
for key in ("row0", "row1", "row2", "row3", "row4", "row5"):
    FX.add(blip(2200, 3400), sec(CUE[key]), 0.35)
    EV["blip"].append(CUE[key])
    HIT(CUE[key])
FX.add(crash(1.2), sec(CUE["tree"]), 0.22)
HIT(CUE["tree"])
for k in range(7):                                   # treemap blocks fill, one per block
    f = CUE["tree"] + 9 + k * 9
    FX.add(blip(1600 + 140 * k, 2000 + 160 * k, 0.05), sec(f), 0.22)
    EV["blip"].append(f)
FX.add(fm_bell(hz("A5"), 0.9, 1.4, 2.0, 3), sec(CUE["treeFull"]), 0.22)
HIT(CUE["treeFull"])
HIT(CUE["treeNote"])

# ---- ADD (bars 7-12): ONE NEW LAYER PER BAR (the addition, audible)
for i, bar in enumerate(range(7, 13)):
    root, chord = PROG[(bar - 7) % 4]
    groove(bar, 1, clap_on=True, hats="16" if i >= 2 else "8", rimshot=i >= 4)
    bassline(bar, root, 0.55, pattern=(0.5, 1.0, 1.5, 2.5, 3.0, 3.5) if i >= 3 else (0.5, 1.5, 2.5, 3.5))
    if i >= 1:
        arp_bar(bar, root, 0.11)
    if i >= 3:
        MUS.add(pad(chord, 2.0, 1600), bt(bar * 4), 0.5)
    if i >= 4:
        arp_bar(bar, root, 0.06, every=0.25)       # second, faster arp
for key in ("inst1", "inst2", "inst3"):
    FX.add(fm_bell(hz("A5"), 0.6, 1.2, 2.0, 5), sec(CUE[key]), 0.18)
    FX.add(fm_bell(hz("D6"), 0.6, 1.2, 2.0, 5), sec(CUE[key]) + 0.12, 0.14)
    HIT(CUE[key])
HIT(CUE["curve"])
for key in ("refill1", "refill2", "refill3"):
    FX.add(alarm(0.12, 1480), sec(CUE[key]), 0.18)
    HIT(CUE[key])
for k in range(16):                                   # snare roll into FULL
    SNARE.add(clap(0.12), bt(48 + k / 4), 0.22 + 0.025 * k)
FX.add(riser(2.0, 400, 11000), sec(CUE["full"]) - 2.0, 0.45)

# ---- 为道日损 (bars 13-17): breakdown, everything stripped to drone + pulse
IMPACT(CUE["full"], 1.0, 0.45)
FX.add(glitch(0.6), sec(CUE["full"]), 0.35)
MUS.add(drone(hz("D2"), 10.0), sec(CUE["full"]), 0.55)
MUS.add(pad(["D3", "A3", "D4", "F4"], 10.0, 900, a=1.5), sec(CUE["full"]) + 0.5, 0.45)
IMPACT(CUE["minus"], 0.55, 0.0)
FX.add(sine_tone(hz("A5"), 2.5), sec(CUE["minus"]), 0.12)
for b in range(int(beat_of(CUE["minus"])) + 2, int(beat_of(CUE["del"])), 2):   # half-time heartbeat-like pulse
    KICK.add(lp(kick(0.5, 0.35, 44), 700), bt(b), 0.45)
for key, nt in (("quoteA", "D5"), ("quoteB", "A5"), ("trans", "F5"), ("trans2", "E5")):
    MUS.add(fm_bell(hz(nt), 2.0, 1.8, 3.5, 1.6), sec(CUE[key]), 0.2)
    HIT(CUE[key])
FX.add(riser(1.5), sec(CUE["del"]) - 1.5, 0.35)

# ---- DELETE (bars 18-24): groove back; each deletion REMOVES a layer
HIT(CUE["del"])
IMPACT(CUE["del"], 0.6, 0.25)
layers = {"arp": True, "pad": True, "hat16": True, "rim": True}
dels = [CUE["d1"], CUE["d2"], CUE["d3"], CUE["d4"], CUE["d5"]]
drop_order = ["arp", "pad", "hat16", "rim", None]
for bar in range(18, 25):
    f0 = bar * BAR_F
    for k, d in enumerate(dels):
        if d <= f0 and drop_order[k]:
            layers[drop_order[k]] = False
    root, chord = PROG[(bar - 18) % 4]
    groove(bar, 1, hats="16" if layers["hat16"] else "8", rimshot=layers["rim"])
    bassline(bar, root, 0.55)
    if layers["arp"]:
        arp_bar(bar, root, 0.1)
    if layers["pad"]:
        MUS.add(pad(chord, 2.0, 1500), bt(bar * 4), 0.4)
for d in dels:
    FX.add(delete_zap(), sec(d), 0.5)
    EV["delete"].append(d)
    HIT(d)
for k in range(24):                                  # the ×999 burst at d4
    FX.add(blip(3000 - 80 * k, 1500 - 40 * k, 0.04), sec(CUE["d4"]) + 0.03 + k * 0.025, 0.12)
HIT(CUE["cache"])
MUS.add(fm_bell(hz("D5"), 1.4, 1.2, 2.0, 2.5), sec(CUE["cache"]), 0.16)

# ---- ERROR (bars 25-30)
groove(25, 1, hats="8")
bassline(25, "D2", 0.55)
FX.add(ui_click(), sec(CUE["errSel"]), 0.4)
FX.add(ui_click(), sec(CUE["errSel"]) + 0.75, 0.4)
IMPACT(CUE["err"], 0.85, 0.0)
FX.add(glitch(0.9), sec(CUE["err"]), 0.6)
for k in range(4):                                  # beat-repeat stutter
    FX.add(alarm(0.09, 880), sec(CUE["err"]) + 0.12 * k, 0.25)
HIT(CUE["err"])
HIT(CUE["wrong"])
for bar in range(27, 31):                           # half-time return
    root = PROG[(bar - 27) % 4][0]
    K(bar * 4, 1.0)
    K(bar * 4 + 2.5, 0.8)
    CL(bar * 4 + 2)
    for q in range(4):
        H(bar * 4 + q + 0.5, 0.22)
    bassline(bar, root, 0.5, pattern=(0.0, 0.75, 2.5))
HIT(CUE["bind"])
FX.add(snap(), sec(CUE["cut"]), 0.7)
HIT(CUE["cut"])
IMPACT(CUE["line"], 0.8, 0.3)
HIT(CUE["line"])

# ---- TWO PROCESSES (bars 31-35): harsh 16th distorted bass (A) + clean (B)
for bar in range(31, 36):
    root, chord = PROG[(bar - 31) % 4]
    groove(bar, 1, hats="8")
    if bar * BAR_F < CUE["letgo"]:
        for s16 in range(16):                        # process A: overclocked
            x = np.tanh(sub(hz(root) * 2, 0.11, 1.0) * 6) * 0.5 + 0.2 * glitch(0.11)
            BASS.add(lp(x, 2500), bt(bar * 4 + s16 / 4), 0.28, -0.5)
    BASS.add(sub(hz(root) * 2, 1.6), bt(bar * 4), 0.45, 0.3)
    MUS.add(fm_bell(hz(ARP[root][0]), 1.5, 1.0, 2.0, 2.0), bt(bar * 4), 0.12, 0.5)
FX.add(glitch(0.25), sec(CUE["letgo"]) - 0.2, 0.3)
HIT(CUE["letgo"])
MUS.add(fm_bell(hz("A5"), 2.0, 1.2, 3.5, 1.5), sec(CUE["letgo"]), 0.18)

# ---- LAST FILE (bars 36-42): tension build
IMPACT(CUE["last"], 0.9, 0.3)
HIT(CUE["last"])
for bar in range(36, 43):
    root = "D2" if bar % 2 == 0 else "Bb1"
    for q in range(4):
        K(bar * 4 + q, 1.05, 1.1, 44)
    if bar >= 38:
        CL(bar * 4 + 1)
        CL(bar * 4 + 3)
    for q in range(4):
        H(bar * 4 + q + 0.5, 0.2)
    bassline(bar, root, 0.6, pattern=(0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5), length=0.18)
MUS.add(drone(hz("D2"), 14.0), sec(CUE["last"]), 0.5)
HIT(CUE["reveal"])
FX.add(alarm(0.3, 660), sec(CUE["reveal"]), 0.22)
HIT(CUE["fear1"])
HIT(CUE["fear2"])
roll_start = beat_of(CUE["fear2"]) + 2
k = 0
b = roll_start
while b < beat_of(CUE["silence"]):                  # accelerating snare roll
    step = 0.5 if b < roll_start + 4 else 0.25 if b < roll_start + 8 else 0.125
    SNARE.add(clap(0.1), bt(b), min(0.65, 0.18 + 0.012 * k))
    EV["snare"].append(fr(bt(b)))
    b += step
    k += 1
FX.add(riser(sec(CUE["silence"] - CUE["fear2"]), 300, 12000), sec(CUE["fear2"]), 0.5)
HIT(CUE["confirm"])
FX.add(ui_click(), sec(CUE["confirm"]), 0.35)

# ---- NEAR-SILENCE (bars 43-44): only a faint heartbeat and the click
for b in range(int(beat_of(CUE["silence"])) + 1, int(beat_of(CUE["drop"])), 2):
    if bt(b) < sec(CUE["click"]) - 0.2:
        FX.add(heartbeat(0.22), bt(b), 1.0)
FX.add(ui_click(), sec(CUE["click"]), 0.55)
HIT(CUE["click"])

# ---- DROP (bars 45-50): fewest elements, heaviest weight
IMPACT(CUE["drop"], 1.0, 0.5)
HIT(CUE["drop"])
BELL = ["D5", "A4", "F5", "E5", "D5", "C5", "A4", "A4"]
for bar in range(45, 51):
    for q in range(4):
        K(bar * 4 + q, 1.15, 1.2, 46)
    BASS.add(sub(hz("D2") * 2 if bar % 2 == 0 else hz("Bb1") * 2, 1.9, 1.8), bt(bar * 4), 0.6)
    MUS.add(fm_bell(hz(BELL[(bar - 45) % 8]), 1.6, 2.0, 3.5, 1.8), bt(bar * 4), 0.22)
    MUS.add(fm_bell(hz(BELL[(bar - 44) % 8]), 1.2, 1.6, 3.5, 2.2), bt(bar * 4 + 2.5), 0.14)
for key in ("p1", "p2", "p3", "admin"):
    HIT(CUE[key])
    FX.add(blip(1200, 1800, 0.09), sec(CUE[key]), 0.18)
IMPACT(CUE["quote2"], 0.5, 0.15)
HIT(CUE["quote2"])
HIT(CUE["trans3"])

# ---- GOLDEN LINE (bars 51-54): kick leaves; bell + pad
IMPACT(CUE["gold"], 0.6, 0.25)
HIT(CUE["gold"])
MUS.add(pad(["D3", "A3", "D4", "E4", "A4"], 8.2, 1200, a=0.8), sec(CUE["gold"]), 0.5)
for bar in range(51, 55):
    MUS.add(fm_bell(hz(BELL[(bar - 51) % 4]), 2.0, 1.4, 3.5, 1.4), bt(bar * 4), 0.17)
    BASS.add(sub(hz("D2") * 2, 1.8, 1.2), bt(bar * 4), 0.35)
HIT(CUE["gold2"])

# ---- OUTRO (bars 55-59): heartbeat -> one tone -> silence
for b in range(int(beat_of(CUE["outro"])), int(beat_of(CUE["mark"])), 2):
    FX.add(heartbeat(0.4), bt(b), 1.0)
for key in ("outro", "input", "cta"):
    HIT(CUE[key])
FX.add(ui_click(), sec(CUE["input"]), 0.3)
HIT(CUE["mark"])
IMPACT(CUE["mark"], 0.35, 0.0)
FX.add(sine_tone(hz("D5"), sec(CUE["end"] - CUE["mark"])), sec(CUE["mark"]), 0.16)
FX.add(sine_tone(hz("A5"), sec(CUE["end"] - CUE["mark"])), sec(CUE["mark"]), 0.08)

# ===================================================================== MIX
def norm(tr):
    return tr.x


stems = {"kick": KICK.x * 0.85, "snare": SNARE.x * 0.55, "hat": HAT.x * 0.5,
         "bass": BASS.x * 0.7, "music": MUS.x * 0.8, "fx": FX.x * 0.7}
mix = sum(stems.values())
# sidechain duck the music/bass under kicks (pump)
duck = np.ones(N)
for kf in EV["kick"]:
    i = smp(kf / FPS)
    m = min(smp(0.22), N - i)
    if m > 0:
        duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.45 * np.exp(-tt(m) * 14))
mix = mix - (stems["bass"] + stems["music"]) * (1 - duck)
# hard silence window before the drop (keep heartbeat + click from FX only)
s0, s1 = smp(sec(CUE["silence"])), smp(sec(CUE["drop"]))
fade = smp(0.06)
mask = np.ones(N)
mask[s0:s1] = 0.0
mask[s0:s0 + fade] = np.linspace(1, 0, fade)
mix = mix * mask + stems["fx"] * (1 - mask)
# last 0.9 s: fade to true silence
e0 = smp(sec(CUE["end"]) - 0.4)
mix[:, e0:] *= np.linspace(1, 0, N - e0) ** 2
mix = np.tanh(mix * 0.95) / np.tanh(0.95)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.92


def write_wav(path: Path, st):
    path.parent.mkdir(parents=True, exist_ok=True)
    data = (np.clip(st, -1, 1).T * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


pub = ROOT / "public"
write_wav(pub / "music.wav", mix)
stem_dir = ROOT / "assets" / "audio" / "stems"
for name, st in stems.items():
    write_wav(stem_dir / f"{name}.wav", st / (np.max(np.abs(st)) + 1e-9) * 0.9)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(pub / "music.wav"),
                "-af", "loudnorm=I=-12:TP=-1.5:LRA=11", "-ar", "44100", "-b:a", "224k",
                str(pub / "music.mp3")], check=True)

# ===================================================================== BEATMAP
spf = SR // FPS


def env(st):
    mono = np.abs(st).max(axis=0)
    v = np.array([mono[i * spf:(i + 1) * spf].max() if i * spf < N else 0 for i in range(TOTAL_FRAMES)])
    if (v > 0).any():
        v = v / (np.percentile(v[v > 0], 99) + 1e-9)
    return np.clip(v, 0, 1)


def arr(a):
    return "[" + ",".join(f"{x:.2f}".rstrip("0").rstrip(".") if x else "0" for x in a) + "]"


envs = {"KICK": env(stems["kick"]), "SNARE": env(stems["snare"]), "HAT": env(stems["hat"]),
        "BASS": env(stems["bass"]), "ENERGY": env(mix)}
lines = ["// AUTO-GENERATED by tools/make_music.py — do not edit by hand.",
         "// The score is the clock: every cue frame below is where the music hits.",
         f"export const TOTAL_FRAMES = {TOTAL_FRAMES};",
         "export const CUE = {" + ", ".join(f"{k}: {v}" for k, v in CUE.items()) + "} as const;",
         "export type CueName = keyof typeof CUE;"]
for k, v in envs.items():
    lines.append(f"export const {k}: number[] = {arr(v)};")
for k, v in EV.items():
    lines.append(f"export const {k.upper()}_FRAMES: number[] = [{','.join(str(x) for x in sorted(set(v)))}];")
lines.append("export const IMPACT_WEIGHT: Record<number, number> = {" + ", ".join(f"{k}: {v}" for k, v in sorted(IMPACT_W.items())) + "};")
(ROOT / "src").mkdir(exist_ok=True)
(ROOT / "src" / "beatmap.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("ok", TOTAL_FRAMES / FPS, "s;", {k: len(v) for k, v in EV.items()})
