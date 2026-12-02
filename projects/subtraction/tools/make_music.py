"""
《减法》— 原创程序化配乐 + 逐帧节拍图（beatmap）生成器  ·  v2 电影感

    python projects/subtraction/tools/make_music.py

Writes
  public/music.wav, public/music.mp3     master (120.0 s, 120 BPM, D minor)
  src/beatmap.ts                         CUE frames + per-frame envelopes + event frame lists
  assets/audio/stems/*.wav               stems for inspection (gitignored)

Design rule: THIS FILE IS THE CLOCK. Every cue the visuals use (text slams,
narrator lines, flashes, zoom punches, deletions, the silences, the drop) is
defined here in CUE, placed on the 120-BPM grid, scored here, and exported to
beatmap.ts. Scenes import CUE / event lists — no hand-estimated frame numbers.

v2 palette (cinematic hybrid, still strong pulse): taiko + frame drum pulse,
staccato string ostinato, sustained string pad, low "braam" brass hits,
piano, sub bass, shaker; UI sound design (blips, clicks, delete zaps) kept.
Reverb via a synthesized impulse response (FFT convolution).

Arrangement follows the narrative AND performs the subtraction:
  0-5s    hook: pulse → overload braam (1.2s) → contrast slam (2.5s) → drums out,
          riser under "如果，你是 A——" (3.75s) → alarm hit at 5s (你的人生，存储已满)
  (v3: the body below is scored in v2 time and placed BODY_SHIFT = 30 frames later)
  5-27s   layers ADDED bar by bar  -> densest at 27s ("加法，解决不了满")
  26-36s  breakdown (为道日损)
  36-50s  each deletion removes one musical layer
  86-90s  near-silence (only a faint heartbeat, one click)
  90s     drop = fewest elements, heaviest hit (taiko + sub + one piano voice)
  110-120s heartbeat -> one tone -> silence
"""
from __future__ import annotations

import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 44100
BPM = 120
FPS = 30
BEAT_F = 15                     # frames per beat
BAR_F = 60
TOTAL_FRAMES = 3630             # 121 s (5 s opening + body shifted by BODY_SHIFT)
N = int(TOTAL_FRAMES / FPS * SR)
rng = np.random.default_rng(1129)

# --------------------------------------------------------------------- CUES
CUE = {
    # hook H1 (0-5s): 两个人做一样的事 → 加一个念头 → 对比 100% vs 12% → 如果，你是 A——
    # (h2/h3 are aliases kept for the legacy H2/H3 openings)
    "hook": 0, "h1": 38, "cmp": 75, "ifA": 113, "h2": 75, "h3": 113,
    # ---- everything below is written in BODY time and exported + BODY_SHIFT frames ----
    # 4s alarm + scan (4-14s)
    "scan": 120, "scanList": 165, "row0": 165, "row1": 180, "row2": 195, "row3": 210, "row4": 225, "row5": 240,
    "tree": 270, "treeFull": 360, "treeNote": 390,
    # addition (14-26s)
    "add": 420, "inst1": 450, "inst2": 510, "inst3": 570,
    "curve": 600, "refill1": 630, "refill2": 690, "refill3": 750, "full": 780,
    # 为道日损 (26-36s)
    "minus": 840, "laoziSay": 870, "quoteA": 900, "quoteB": 960, "trans": 990, "trans2": 1020, "flip": 1050,
    # delete (36-50s)  — ~30% re-hook
    "del": 1080, "d1": 1140, "d2": 1200, "d3": 1260, "d4": 1320, "d5": 1380, "cache": 1440,
    # error (50-62s)
    "errSel": 1500, "err": 1560, "wrong": 1620, "bind": 1680, "cut": 1740, "line": 1770,
    # two processes (62-72s)
    "proc": 1860, "push": 1950, "letgo": 2040,
    # last file (72-86s) — ~60% re-hook
    "last": 2160, "lastBig": 2190, "reveal": 2220, "fear1": 2370, "fear2": 2430, "confirm": 2520,
    # near-silence (86-90s)
    "silence": 2580, "click": 2685,
    # drop (90-102s)
    "drop": 2700, "noCrash": 2715, "remains": 2745, "p1": 2760, "p2": 2790, "p3": 2820, "admin": 2850,
    "quote2": 2880, "trans3": 2970, "noNeed": 3000,
    # golden line (102-110s)
    "gold": 3060, "gold2": 3180,
    # outro (110-120s)
    "outro": 3300, "outro2": 3330, "input": 3360, "cta": 3420, "mark": 3480, "end": 3570,
}
HOOK_KEYS = {"hook", "h1", "cmp", "ifA", "h2", "h3"}
BODY_SHIFT = 30                 # frames: the v3 opening is 1 s longer than the v2 one
OFF = 0                         # current placement offset in frames (0 while scoring the hook)


def sec(frame: float) -> float:
    return frame / FPS


def smp(seconds: float) -> int:
    return int(round(seconds * SR))


def bt(beat: float) -> float:          # beat index -> seconds
    return beat * 0.5


def fr(seconds):
    return int(round(seconds * FPS))


def beat_of(frame):
    return frame / BEAT_F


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


def sweep_lp(x, fcs):
    """Piecewise time-varying low-pass: fcs = cutoff per chunk (len k)."""
    n = len(x)
    out = np.zeros(n)
    edges = np.linspace(0, n, len(fcs) + 1).astype(int)
    for k, fc in enumerate(fcs):
        a, b = edges[k], edges[k + 1]
        if b > a:
            out[a:b] = lp(x[max(0, a - 2000):b], fc)[-(b - a):]
    return out


def hz(name: str) -> float:
    names = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6,
             "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}
    p, o = name[:-1], int(name[-1])
    return 440.0 * 2 ** ((12 * (o + 1) + names[p] - 69) / 12)


def tt(n):
    return np.arange(n) / SR


def saw(freq, n, phase=0.0):
    return 2.0 * ((tt(n) * freq + phase) % 1.0) - 1.0


def edge_env(n, a=0.005, r=0.03):
    t = tt(n)
    L = n / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.clip((L - t) / max(r, 1e-4), 0, 1)


# --------------------------------------------------------------------- instruments
def taiko(g=1.0, pitch=1.0, length=0.75):
    """Low drum: pitched membrane sweep + skin noise + stick click."""
    n = smp(length)
    t = tt(n)
    f = 52 * pitch + 46 * pitch * np.exp(-t * 18)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5.2)
    skin = bp(rng.standard_normal(n), 90, 900) * np.exp(-t * 22) * 0.55
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t * 500) * 0.18
    return np.tanh((body + skin + click) * 2.0) * g


def frame_drum(length=0.35):
    n = smp(length)
    t = tt(n)
    f = 140 + 90 * np.exp(-t * 30)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12)
    return (body + bp(rng.standard_normal(n), 300, 2500) * np.exp(-t * 30) * 0.5) * 0.7


def stomp_clap(length=0.4):
    n = smp(length)
    t = tt(n)
    env = np.zeros(n)
    for off in (0.0, 0.008, 0.017, 0.027):
        i = smp(off)
        env[i:] += np.exp(-t[: n - i] * 160) * 0.65
    env += np.exp(-t * 12) * 0.4
    clap = bp(rng.standard_normal(n), 900, 5500) * env
    return clap + taiko(0.5, 1.6, length) * 0.45


def shaker(open_=False):
    n = smp(0.12 if open_ else 0.06)
    t = tt(n)
    x = bp(rng.standard_normal(n), 4500, 12000)
    env = np.minimum(1, t / 0.008) * np.exp(-t * (28 if open_ else 70))
    return x * env * 0.7


def woodblock():
    n = smp(0.08)
    t = tt(n)
    return (np.sin(2 * np.pi * 1180 * t) + 0.4 * np.sin(2 * np.pi * 2760 * t)) * np.exp(-t * 60) * 0.6


def sub(freq, length, drive=1.4):
    n = smp(length)
    t = tt(n)
    x = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(4 * np.pi * freq * t)
    return np.tanh(x * drive) * edge_env(n, 0.006, 0.03)


def string_stac(freq, length=0.16, bright=3200):
    """One staccato string-section note (detuned saws, soft bow attack)."""
    n = smp(length)
    t = tt(n)
    x = (saw(freq * 2 ** (-0.07 / 12), n, 0.13) + saw(freq * 2 ** (0.07 / 12), n, 0.71) + saw(freq, n, 0.42)) / 3
    x += 0.35 * saw(freq / 2, n, 0.29)
    env = np.minimum(1, t / 0.012) * np.exp(-t * 7) * edge_env(n, 0.001, 0.04)
    return lp(x, bright) * env


def string_pad(notes, length, cutoff=1500, a=0.6):
    n = smp(length)
    L = np.zeros(n)
    R = np.zeros(n)
    for k, nt in enumerate(notes):
        f = hz(nt)
        for d, side in ((-0.08, 0), (0.08, 1), (0.0, 0), (0.03, 1)):
            (L if side == 0 else R)[:] += saw(f * 2 ** (d / 12), n, (0.17 * k + d) % 1)
    vib = 1 + 0.002 * np.sin(2 * np.pi * 5.2 * tt(n))
    e = edge_env(n, a, 0.6)
    return np.stack([lp(L * vib, cutoff) * e, lp(R * vib, cutoff) * e]) / (len(notes) * 2)


def braam(root="D1", length=2.4, peak=2400, drive=2.4):
    """Low brass-like hit: detuned saw stack through an opening/closing low-pass."""
    n = smp(length)
    f = hz(root)
    x = sum(saw(f * m * 2 ** (d / 12), n, rng.random()) for m, d in ((1, -0.1), (1, 0.1), (2, 0.05), (1.5, 0.0), (0.5, 0.0)))
    k = 36
    fcs = [180 + (peak - 180) * min(1, (i / k) * 5) * np.exp(-max(0, i / k - 0.2) * 2.2) for i in range(k)]
    y = sweep_lp(x / 5, fcs)
    return np.tanh(y * drive) * edge_env(n, 0.02, 0.5)


def piano(freq, length=2.6, g=1.0):
    n = smp(length)
    t = tt(n)
    B = 0.00035
    x = np.zeros(n)
    for k in range(1, 9):
        fk = k * freq * np.sqrt(1 + B * k * k)
        if fk > SR * 0.45:
            break
        x += np.sin(2 * np.pi * fk * t + k * 0.7) * (1 / k ** 1.15) * np.exp(-t * (1.1 + 0.55 * k))
    ham = lp(rng.standard_normal(n), 2500) * np.exp(-t * 120) * 0.12
    return (x + ham) * edge_env(n, 0.002, 0.25) * g * 0.6


def drone(freq, length):
    n = smp(length)
    t = tt(n)
    x = saw(freq, n) + saw(freq * 1.003, n, 0.5) + 0.5 * saw(freq * 1.5, n, 0.2)
    wob = 0.75 + 0.25 * np.sin(2 * np.pi * 0.25 * t)
    return lp(x, 420) * wob * edge_env(n, 1.2, 0.8) * 0.35


def boom(length=2.6, f0=70, f1=30):
    n = smp(length)
    t = tt(n)
    f = f1 + (f0 - f1) * np.exp(-t * 2.5)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.5) * 1.8)


def cymbal_swell(length=2.0):
    n = smp(length)
    t = tt(n)
    return hp(rng.standard_normal(n), 5000) * np.exp(-t * 2.0) * 0.35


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


def reverse_swell(length=1.0):
    return riser(length, 600, 7000) * 0.8


def alarm(length=0.22, f=1320):
    n = smp(length)
    t = tt(n)
    x = np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * 2 * t) * 0.3
    return lp(x, 5000) * edge_env(n, 0.003, 0.03)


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
    a = lp(taiko(1.0, 0.8, 0.3), 450)
    b = lp(taiko(0.6, 0.75, 0.3), 400)
    out[: len(a)] += a
    i = smp(0.24)
    out[i:i + len(b)] += b[: len(out) - i]
    return out * gain


def sine_tone(freq, length, a=0.01):
    n = smp(length)
    t = tt(n)
    return np.sin(2 * np.pi * freq * t) * np.minimum(1, t / a) * np.clip((length - t) / 0.6, 0, 1)


# --------------------------------------------------------------------- tracks
class Track:
    def __init__(self):
        self.x = np.zeros((2, N))

    def add(self, sig, at, gain=1.0, pan=0.0):
        i = smp(at + OFF / FPS)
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
IMPACT_W: dict[int, float] = {}


def ev(name, frame):
    """Record an event in EXPORTED time (body offset applied)."""
    EV[name].append(int(round(frame)) + OFF)


def K(beat, g=1.0, pitch=1.0):
    KICK.add(taiko(1.0, pitch), bt(beat), g)
    ev("kick", fr(bt(beat)))


def CL(beat, g=0.6):
    SNARE.add(stomp_clap(), bt(beat), g, 0.05)
    ev("snare", fr(bt(beat)))


def RIM(beat, g=0.35):
    SNARE.add(woodblock(), bt(beat), g, -0.3)


def H(beat, g=0.25, open_=False):
    HAT.add(shaker(open_), bt(beat), g, 0.3)
    ev("hat", fr(bt(beat)))


def HIT(frame):
    ev("hit", int(frame))


def IMPACT(frame, w=1.0, crash_g=0.3, root="D1"):
    t = sec(frame)
    FX.add(boom(), t, 0.7 * w)
    FX.add(taiko(1.0, 0.85, 1.2), t, 0.95 * w)
    FX.add(braam(root, 2.2), t, 0.55 * w)
    if crash_g:
        FX.add(cymbal_swell(1.8), t, crash_g * w)
    ev("impact", int(frame))
    IMPACT_W[int(frame) + OFF] = round(w, 2)


def groove(bar0, bars, *, kick_g=1.0, clap_on=True, hats="8", rimshot=False):
    for b in range(bar0, bar0 + bars):
        for q in range(4):
            K(b * 4 + q, kick_g * (1.0 if q % 2 == 0 else 0.8))
        if clap_on:
            CL(b * 4 + 1)
            CL(b * 4 + 3)
        if hats == "8":
            for q in range(4):
                H(b * 4 + q + 0.5, 0.3)
        elif hats == "16":
            for s16 in range(16):
                H(b * 4 + s16 / 4, 0.32 if s16 % 2 else 0.16, open_=(s16 % 8 == 6))
        if rimshot:
            RIM(b * 4 + 2.75)
            RIM(b * 4 + 3.5, 0.28)


PROG = [("D2", ["D3", "F3", "A3", "D4"]), ("Bb1", ["D3", "F3", "Bb3", "D4"]),
        ("F1", ["C3", "F3", "A3", "C4"]), ("C2", ["C3", "E3", "G3", "C4"])]
OST = {"D2": ["D4", "A3", "F4", "A3"], "Bb1": ["D4", "Bb3", "F4", "Bb3"],
       "F1": ["C4", "A3", "F4", "A3"], "C2": ["E4", "C4", "G4", "C4"]}


def bassline(bar, root, g=0.55, pattern=(0.5, 1.5, 2.5, 3.5), length=0.24):
    for p in pattern:
        BASS.add(sub(hz(root) * 2, length), bt(bar * 4 + p), g)


def ostinato(bar, root, g=0.12, every=0.25, octave=1):
    notes = OST[root]
    k = 0
    b = 0.0
    while b < 4:
        acc = 1.0 if k % 4 == 0 else 0.7
        MUS.add(string_stac(hz(notes[k % 4]) * octave), bt(bar * 4 + b), g * acc, pan=(-0.35 if k % 2 else 0.35))
        k += 1
        b += every


# ===================================================================== ARRANGEMENT
# ---- HOOK (0-5s, hook time): setup → overload → CONTRAST slam → "如果，你是 A——" (drums out, riser)
IMPACT(CUE["hook"], 0.7, 0.2)
ostinato(0, "D2", 0.07, every=0.5)                     # low pulse under "两个人，做一样的事"
b = 4.0
k = 0
while b < beat_of(CUE["ifA"]):                         # tightens after the overload, stops at "如果，你是 A"
    MUS.add(string_stac(hz(OST["D2"][k % 4])), bt(b), 0.1, pan=(-0.35 if k % 2 else 0.35))
    b += 0.25
    k += 1
for q in range(int(beat_of(CUE["ifA"]))):
    KICK.add(taiko(0.7, 1.0), bt(q), (0.5 if q % 2 == 0 else 0.32) + 0.04 * q)
    ev("kick", fr(bt(q)))
IMPACT(CUE["h1"], 0.65, 0.0, root="D#1")               # 加一个念头: overload
FX.add(glitch(0.4), sec(CUE["h1"]), 0.35)
FX.add(alarm(0.12, 1480), sec(CUE["h1"]) + 0.27, 0.2)
HIT(CUE["h1"])
IMPACT(CUE["cmp"], 0.9, 0.3)                           # 100% vs 12%: the contrast slam
FX.add(piano(hz("A5"), 1.4), sec(CUE["cmp"]), 0.25)
HIT(CUE["cmp"])
MUS.add(drone(hz("D2"), sec(CUE["scan"] + BODY_SHIFT - CUE["ifA"]) + 0.4), sec(CUE["ifA"]), 0.7)
FX.add(riser(sec(CUE["scan"] + BODY_SHIFT - CUE["ifA"]), 400, 11000), sec(CUE["ifA"]), 0.45)
FX.add(sine_tone(hz("D#5"), 1.2), sec(CUE["ifA"]), 0.06)
HIT(CUE["ifA"])

# ===== from here on: BODY time (v2 cue values), placed BODY_SHIFT frames later
OFF = BODY_SHIFT

# ---- 4s ALARM + SCAN (bars 2-6)
IMPACT(CUE["scan"], 1.0, 0.35)
for k in range(3):
    FX.add(alarm(0.16, 1320), sec(CUE["scan"]) + 0.12 + k * 0.36, 0.28)
    FX.add(alarm(0.16, 990), sec(CUE["scan"]) + 0.3 + k * 0.36, 0.24)
HIT(CUE["scan"])
groove(2, 5, clap_on=False, hats="8")
for bar in range(2, 7):
    root = PROG[(bar - 2) % 4][0]
    bassline(bar, root, 0.5)
    if bar >= 3:
        ostinato(bar, root, 0.08, every=0.5)
for key in ("row0", "row1", "row2", "row3", "row4", "row5"):
    FX.add(blip(2200, 3400), sec(CUE[key]), 0.3)
    ev("blip", CUE[key])
    HIT(CUE[key])
FX.add(cymbal_swell(1.2), sec(CUE["tree"]), 0.25)
HIT(CUE["tree"])
for k in range(7):
    f = CUE["tree"] + 9 + k * 9
    FX.add(blip(1600 + 140 * k, 2000 + 160 * k, 0.05), sec(f), 0.2)
    ev("blip", f)
FX.add(piano(hz("A5"), 1.6), sec(CUE["treeFull"]), 0.3)
HIT(CUE["treeFull"])
HIT(CUE["treeNote"])

# ---- ADD (bars 7-12): ONE NEW LAYER PER BAR
for i, bar in enumerate(range(7, 13)):
    root, chord = PROG[(bar - 7) % 4]
    groove(bar, 1, clap_on=True, hats="16" if i >= 2 else "8", rimshot=i >= 4)
    bassline(bar, root, 0.55, pattern=(0.5, 1.0, 1.5, 2.5, 3.0, 3.5) if i >= 3 else (0.5, 1.5, 2.5, 3.5))
    ostinato(bar, root, 0.1, every=0.25 if i >= 1 else 0.5)
    if i >= 3:
        MUS.add(string_pad(chord, 2.0, 1700, 0.3), bt(bar * 4), 0.55)
    if i >= 4:
        ostinato(bar, root, 0.06, every=0.25, octave=2)
for key in ("inst1", "inst2", "inst3"):
    FX.add(piano(hz("A5"), 1.0), sec(CUE[key]), 0.22)
    FX.add(piano(hz("D6"), 1.0), sec(CUE[key]) + 0.12, 0.18)
    HIT(CUE[key])
HIT(CUE["curve"])
for key in ("refill1", "refill2", "refill3"):
    FX.add(alarm(0.12, 1480), sec(CUE[key]), 0.16)
    HIT(CUE[key])
for k in range(16):                                   # roll into FULL
    SNARE.add(frame_drum(0.2), bt(48 + k / 4), 0.25 + 0.03 * k)
FX.add(riser(2.0, 400, 11000), sec(CUE["full"]) - 2.0, 0.45)
FX.add(braam("D1", 2.0), sec(CUE["refill3"]), 0.4)

# ---- 为道日损 (bars 13-17): breakdown
IMPACT(CUE["full"], 1.0, 0.45)
FX.add(glitch(0.6), sec(CUE["full"]), 0.3)
MUS.add(drone(hz("D2"), 10.0), sec(CUE["full"]), 0.6)
MUS.add(string_pad(["D3", "A3", "D4", "F4"], 10.0, 1100, a=1.8), sec(CUE["full"]) + 0.5, 0.5)
IMPACT(CUE["minus"], 0.55, 0.0)
FX.add(sine_tone(hz("A5"), 2.5), sec(CUE["minus"]), 0.1)
for b in range(int(beat_of(CUE["minus"])) + 2, int(beat_of(CUE["del"])), 2):
    KICK.add(lp(taiko(0.6, 0.9), 700), bt(b), 0.45)
for key, nt in (("laoziSay", "A4"), ("quoteA", "D5"), ("quoteB", "A5"), ("trans", "F5"), ("trans2", "E5")):
    MUS.add(piano(hz(nt), 2.4), sec(CUE[key]), 0.3)
    HIT(CUE[key])
FX.add(riser(1.5), sec(CUE["del"]) - 1.5, 0.35)
HIT(CUE["flip"])

# ---- DELETE (bars 18-24): groove back; each deletion REMOVES a layer
HIT(CUE["del"])
IMPACT(CUE["del"], 0.6, 0.25)
layers = {"ost16": True, "pad": True, "hat16": True, "rim": True}
dels = [CUE["d1"], CUE["d2"], CUE["d3"], CUE["d4"], CUE["d5"]]
drop_order = ["ost16", "pad", "hat16", "rim", None]
for bar in range(18, 25):
    f0 = bar * BAR_F
    for k, d in enumerate(dels):
        if d <= f0 and drop_order[k]:
            layers[drop_order[k]] = False
    root, chord = PROG[(bar - 18) % 4]
    groove(bar, 1, hats="16" if layers["hat16"] else "8", rimshot=layers["rim"])
    bassline(bar, root, 0.55)
    ostinato(bar, root, 0.1, every=0.25 if layers["ost16"] else 0.5)
    if layers["pad"]:
        MUS.add(string_pad(chord, 2.0, 1500), bt(bar * 4), 0.45)
for d in dels:
    FX.add(delete_zap(), sec(d), 0.5)
    ev("delete", d)
    HIT(d)
for k in range(24):
    FX.add(blip(3000 - 80 * k, 1500 - 40 * k, 0.04), sec(CUE["d4"]) + 0.03 + k * 0.025, 0.12)
HIT(CUE["cache"])
MUS.add(piano(hz("D5"), 2.0), sec(CUE["cache"]), 0.28)

# ---- ERROR (bars 25-30)
groove(25, 1, hats="8")
bassline(25, "D2", 0.55)
HIT(CUE["errSel"])
FX.add(ui_click(), sec(CUE["errSel"]), 0.4)
FX.add(ui_click(), sec(CUE["errSel"]) + 0.75, 0.4)
IMPACT(CUE["err"], 0.85, 0.0, root="D#1")
FX.add(glitch(0.9), sec(CUE["err"]), 0.55)
for k in range(4):
    FX.add(alarm(0.09, 880), sec(CUE["err"]) + 0.12 * k, 0.22)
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
    ostinato(bar, root, 0.07, every=0.5)
HIT(CUE["bind"])
FX.add(snap(), sec(CUE["cut"]), 0.7)
HIT(CUE["cut"])
IMPACT(CUE["line"], 0.8, 0.3)
HIT(CUE["line"])

# ---- TWO PROCESSES (bars 31-35): overdriven 16ths (A) vs a clean line (B)
for bar in range(31, 36):
    root, chord = PROG[(bar - 31) % 4]
    groove(bar, 1, hats="8")
    if bar * BAR_F < CUE["letgo"]:
        for s16 in range(16):
            x = np.tanh(sub(hz(root) * 2, 0.11, 1.0) * 6) * 0.5 + 0.2 * glitch(0.11)
            BASS.add(lp(x, 2500), bt(bar * 4 + s16 / 4), 0.26, -0.5)
    BASS.add(sub(hz(root) * 2, 1.6), bt(bar * 4), 0.45, 0.3)
    MUS.add(piano(hz(OST[root][0]) * 2, 1.8), bt(bar * 4), 0.2, 0.4)
HIT(CUE["proc"])
HIT(CUE["push"])
FX.add(glitch(0.25), sec(CUE["letgo"]) - 0.2, 0.3)
HIT(CUE["letgo"])
MUS.add(piano(hz("A5"), 2.6), sec(CUE["letgo"]), 0.3)
MUS.add(string_pad(["D4", "F4", "A4"], 4.0, 1400, 0.8), sec(CUE["letgo"]), 0.35)

# ---- LAST FILE (bars 36-42): tension build
IMPACT(CUE["last"], 0.9, 0.3)
HIT(CUE["last"])
HIT(CUE["lastBig"])
for bar in range(36, 43):
    root = "D2" if bar % 2 == 0 else "Bb1"
    for q in range(4):
        K(bar * 4 + q, 1.05, 0.95)
    if bar >= 38:
        CL(bar * 4 + 1)
        CL(bar * 4 + 3)
    for q in range(4):
        H(bar * 4 + q + 0.5, 0.2)
    bassline(bar, root, 0.6, pattern=(0.0, 0.5, 1.0, 1.5, 2.0, 2.5, 3.0, 3.5), length=0.18)
    ostinato(bar, root, 0.08 + 0.01 * (bar - 36), every=0.25)
MUS.add(drone(hz("D2"), 14.0), sec(CUE["last"]), 0.55)
HIT(CUE["reveal"])
FX.add(braam("D1", 2.6, 1600), sec(CUE["reveal"]), 0.4)
HIT(CUE["fear1"])
HIT(CUE["fear2"])
roll_start = beat_of(CUE["fear2"]) + 2
k = 0
b = roll_start
while b < beat_of(CUE["silence"]):                  # accelerating roll
    step = 0.5 if b < roll_start + 4 else 0.25 if b < roll_start + 8 else 0.125
    SNARE.add(frame_drum(0.15), bt(b), min(0.7, 0.2 + 0.013 * k))
    ev("snare", fr(bt(b)))
    b += step
    k += 1
FX.add(riser(sec(CUE["silence"] - CUE["fear2"]), 300, 12000), sec(CUE["fear2"]), 0.5)
HIT(CUE["confirm"])
FX.add(ui_click(), sec(CUE["confirm"]), 0.35)

# ---- NEAR-SILENCE (bars 43-44)
for b in range(int(beat_of(CUE["silence"])) + 1, int(beat_of(CUE["drop"])), 2):
    if bt(b) < sec(CUE["click"]) - 0.2:
        FX.add(heartbeat(0.22), bt(b), 1.0)
FX.add(ui_click(), sec(CUE["click"]), 0.55)
HIT(CUE["click"])

# ---- DROP (bars 45-50): fewest elements, heaviest weight
IMPACT(CUE["drop"], 1.0, 0.5)
HIT(CUE["drop"])
MEL = ["D5", "A4", "F5", "E5", "D5", "C5", "A4", "A4"]
for bar in range(45, 51):
    for q in range(4):
        K(bar * 4 + q, 1.2, 0.9)
    BASS.add(sub(hz("D2") * 2 if bar % 2 == 0 else hz("Bb1") * 2, 1.9, 1.8), bt(bar * 4), 0.6)
    MUS.add(piano(hz(MEL[(bar - 45) % 8]), 2.4), bt(bar * 4), 0.36)
    MUS.add(piano(hz(MEL[(bar - 44) % 8]), 1.8), bt(bar * 4 + 2.5), 0.24)
for key in ("noCrash", "remains", "p1", "p2", "p3", "admin"):
    HIT(CUE[key])
for key in ("p1", "p2", "p3"):
    FX.add(blip(1200, 1800, 0.09), sec(CUE[key]), 0.16)
IMPACT(CUE["quote2"], 0.5, 0.15)
HIT(CUE["quote2"])
HIT(CUE["trans3"])
HIT(CUE["noNeed"])

# ---- GOLDEN LINE (bars 51-54): drums leave; strings + piano
IMPACT(CUE["gold"], 0.6, 0.25)
HIT(CUE["gold"])
MUS.add(string_pad(["D3", "A3", "D4", "E4", "A4"], 8.2, 1300, a=0.8), sec(CUE["gold"]), 0.55)
for bar in range(51, 55):
    MUS.add(piano(hz(MEL[(bar - 51) % 4]), 2.6), bt(bar * 4), 0.3)
    BASS.add(sub(hz("D2") * 2, 1.8, 1.2), bt(bar * 4), 0.35)
HIT(CUE["gold2"])

# ---- OUTRO (bars 55-59): heartbeat -> one tone -> silence
for b in range(int(beat_of(CUE["outro"])), int(beat_of(CUE["mark"])), 2):
    FX.add(heartbeat(0.4), bt(b), 1.0)
for key in ("outro", "outro2", "input", "cta"):
    HIT(CUE[key])
FX.add(ui_click(), sec(CUE["input"]), 0.3)
HIT(CUE["mark"])
IMPACT(CUE["mark"], 0.35, 0.0)
FX.add(piano(hz("D5"), 3.0), sec(CUE["mark"]), 0.3)
FX.add(sine_tone(hz("A5"), sec(CUE["end"] - CUE["mark"])), sec(CUE["mark"]), 0.06)

# ===================================================================== MIX
stems = {"kick": KICK.x * 0.8, "snare": SNARE.x * 0.5, "hat": HAT.x * 0.45,
         "bass": BASS.x * 0.7, "music": MUS.x * 0.85, "fx": FX.x * 0.7}


def reverb_ir(length=2.4, decay=2.6, tone=5000):
    n = smp(length)
    t = tt(n)
    ir = np.stack([lp(rng.standard_normal(n), tone) * np.exp(-t * decay) for _ in range(2)])
    ir[:, : smp(0.012)] = 0
    return ir / np.sqrt((ir ** 2).sum(axis=1, keepdims=True))


IR = reverb_ir()


def wet(st, amt):
    return np.stack([fftconvolve(st[c], IR[c])[:N] for c in range(2)]) * amt


mix = sum(stems.values())
mix = mix + wet(stems["music"] + stems["snare"] * 0.6 + stems["fx"] * 0.5, 0.9)
# sidechain pump under the pulse
duck = np.ones(N)
for kf in EV["kick"]:
    i = smp(kf / FPS)
    m = min(smp(0.22), N - i)
    if m > 0:
        duck[i:i + m] = np.minimum(duck[i:i + m], 1 - 0.35 * np.exp(-tt(m) * 14))
mix = mix - (stems["bass"] + stems["music"]) * (1 - duck)


def silence_window(f0, f1, keep):
    """Mute everything except `keep` (fx bus) between two cues."""
    global mix
    s0, s1 = smp(sec(f0)), smp(sec(f1))
    fade = smp(0.04)
    mask = np.ones(N)
    mask[s0:s1] = 0.0
    mask[s0:s0 + fade] = np.linspace(1, 0, fade)
    mix = mix * mask + keep * (1 - mask)


# near-silence before the drop (heartbeat + click only)
silence_window(CUE["silence"] + BODY_SHIFT, CUE["drop"] + BODY_SHIFT, stems["fx"])
e0 = smp(sec(CUE["end"] + BODY_SHIFT) - 0.4)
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
         "export const CUE = {" + ", ".join(f"{k}: {v if k in HOOK_KEYS else v + BODY_SHIFT}" for k, v in CUE.items()) + "} as const;",
         "export type CueName = keyof typeof CUE;"]
for k, v in envs.items():
    lines.append(f"export const {k}: number[] = {arr(v)};")
for k, v in EV.items():
    lines.append(f"export const {k.upper()}_FRAMES: number[] = [{','.join(str(x) for x in sorted(set(v)))}];")
lines.append("export const IMPACT_WEIGHT: Record<number, number> = {" + ", ".join(f"{k}: {v}" for k, v in sorted(IMPACT_W.items())) + "};")
(ROOT / "src").mkdir(exist_ok=True)
(ROOT / "src" / "beatmap.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("ok", TOTAL_FRAMES / FPS, "s;", {k: len(v) for k, v in EV.items()})
