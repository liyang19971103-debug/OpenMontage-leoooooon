"""
《洞穴》— 原创程序化配乐 + 逐帧节拍图（beatmap）生成器

    python projects/plato-cave/tools/make_music.py

Writes public/music.wav + public/music.mp3 (98 s, 120 BPM, D minor → D major lift),
src/beatmap.ts (CUE frames, per-frame envelopes, event lists) and stems (gitignored).

THIS FILE IS THE CLOCK. Every cue the visuals use is defined in CUE on the
120-BPM grid (15 frames = 1 beat, 60 frames = 1 bar), scored here, and exported.
Instrument/DSP helpers are reused (mechanics only) from projects/subtraction.

Arc:
  0-5s    hook: wall shadow → contrast slam (纸片) → "柏拉图讲过一个洞穴——"
  5-20s   cave: fire-crackle bed, slow taiko, low strings — chains clamp at 7s
  20-34s  mirror: the wall becomes a screen — music turns digital (sub + shaker + clap)
  34-52s  escape: build → WHITEOUT (44s) → D-major air outside
  52-65s  return: minor again, heavy half-time, laughter stabs, Socrates hit
  65-84s  awakening: groove rebuilds layer by layer to the peak "转过头"
  84-89s  near-silence (heartbeat): "此刻，你也正盯着一面墙"
  89-98s  CTA: warm resolution, one hit per icon, fade
"""
from __future__ import annotations

import json
import subprocess
import wave
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 44100
BPM = 120
FPS = 30
BEAT_F = 15
BAR_F = 60
TOTAL_FRAMES = 2820             # 94 s (score time; warped below)
N = int(TOTAL_FRAMES / FPS * SR)
rng = np.random.default_rng(399)

CUE = {
    # hook
    "hook": 0, "reveal": 45, "plato": 105,
    # cave
    "cave": 150, "chain": 210, "turn": 300, "parade": 390, "believe": 480, "world": 540,
    # mirror
    "absurd": 600, "morph": 660, "m1": 720, "m2": 780, "m3": 840, "m4": 900, "us": 960,
    # escape (~35% re-hook)
    "brk": 1020, "glare": 1110, "hurt": 1170, "climb": 1230, "white": 1320, "outside": 1410, "proj": 1470,
    # return
    "back": 1560, "laugh": 1650, "insist": 1695, "kill": 1740, "socr": 1830, "socr2": 1890,
    # awakening (~65% re-hook)
    "what": 1950, "notMore": 2010, "doubt": 2070, "q1": 2160, "q2": 2220, "q3": 2280, "noNeed": 2370, "turn2": 2430,
    # meta
    "meta": 2520, "behind": 2610,
    # cta
    "cta": 2670, "like": 2700, "follow": 2730, "comment": 2760, "end": 2790,
}
HOOK_KEYS = set(CUE)
BODY_SHIFT = 0
OFF = 0

# --------------------------------------------------------------------- narration time-warp
# tools/vo_plan.json (from tools/make_vo.py) anchors each spoken line to a cue in SCORE
# time. Every gap between anchors is stretched (never shrunk) so the line fits, rounded
# up to whole beats; all other cues are interpolated and snapped to the beat grid.
import json as _json
VO_PLAN = ROOT / "tools" / "vo_plan.json"
VO = []
PACE = 1.35                     # visual pace vs the v1 score (user: 1.3–1.4x faster)
SCORE_CUE = dict(CUE)


def _speech_bounds(path):
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(pcm, np.int16).astype(float) / 32768
    hop = SR // 100
    e = np.array([np.sqrt((x[i:i + hop] ** 2).mean()) for i in range(0, len(x) - hop, hop)])
    on = np.where(e > 0.02)[0]
    return x, (on[0] * hop if len(on) else 0), ((on[-1] + 1) * hop if len(on) else len(x))


if VO_PLAN.exists():
    plan = _json.loads(VO_PLAN.read_text(encoding="utf-8"))["lines"]
    for ln in plan:
        x, a, b = _speech_bounds(ROOT / "assets" / "audio" / "vo" / f"{ln['id']}.mp3")
        ln["pcm"] = x[a:b]
        ln["speech"] = (b - a) / SR
        ln["old"] = SCORE_CUE[ln["cue"]] + ln["beats"] * BEAT_F
    plan.sort(key=lambda l: l["old"])
    pts = [(0, 0)]
    for i, ln in enumerate(plan):
        nxt_old = plan[i + 1]["old"] if i + 1 < len(plan) else TOTAL_FRAMES
        need = ln["speech"] * FPS + (10 if i + 1 < len(plan) else 60)
        old_len = nxt_old - ln["old"]
        new_len = int(np.ceil(max(need, old_len / PACE) / BEAT_F)) * BEAT_F
        if pts[-1][0] != ln["old"]:
            prev_old, prev_new = pts[-1]
            pts.append((ln["old"], prev_new + (ln["old"] - prev_old)))
        ln["at"] = pts[-1][1]
        pts.append((nxt_old, pts[-1][1] + new_len))
    po, pn = np.array([p[0] for p in pts], float), np.array([p[1] for p in pts], float)
    warp = lambda f: float(np.interp(f, po, pn))
    CUE = {k: int(round(warp(v) / BEAT_F) * BEAT_F) for k, v in SCORE_CUE.items()}
    for ln in plan:                      # anchored cues land exactly on their line
        if ln["beats"] == 0:
            CUE[ln["cue"]] = ln["at"]
    TOTAL_FRAMES = int(round(pn[-1] / BAR_F + 0.49)) * BAR_F
    N = int(TOTAL_FRAMES / FPS * SR)
    VO = plan
    print("narration warp:", SCORE_CUE["end"], "->", CUE["end"], "frames; total", TOTAL_FRAMES / FPS, "s")


def bars(a, b):
    """Whole bars from cue a (rounded up) to cue b (exclusive)."""
    return range(int(np.ceil(CUE[a] / BAR_F)), int(CUE[b] // BAR_F))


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



# --------------------------------------------------------------------- new instruments (this film)
def crackle(length, density=26, g=1.0):
    """Fire bed: low roar (filtered noise) + random wood pops."""
    n = smp(length)
    t = tt(n)
    roar = lp(rng.standard_normal(n), 380) * (0.6 + 0.4 * lp(rng.standard_normal(n), 2) * 6).clip(0.2, 1.2) * 0.5
    pops = np.zeros(n)
    k = int(length * density)
    for _ in range(k):
        i = rng.integers(0, max(1, n - smp(0.02)))
        m = smp(rng.uniform(0.002, 0.012))
        pops[i:i + m] += rng.standard_normal(m) * np.exp(-np.arange(m) / (m / 4 + 1)) * rng.uniform(0.2, 1.0)
    pops = hp(pops, 1500)
    return (roar + pops * 0.9) * edge_env(n, 0.8, 0.8) * g


def clink(f0=1900, length=0.9, g=1.0):
    """Metal chain link: inharmonic partials."""
    n = smp(length)
    t = tt(n)
    x = sum(np.sin(2 * np.pi * f0 * r * t + r) * np.exp(-t * (3 + 4 * r)) / (1 + r) for r in (1.0, 2.76, 5.4, 8.93))
    return x * edge_env(n, 0.001, 0.05) * g * 0.5


def shatter(length=1.4):
    out = np.zeros(smp(length))
    for k in range(14):
        c = clink(rng.uniform(1400, 4200), 0.6, rng.uniform(0.3, 1.0))
        i = smp(rng.uniform(0, 0.35) ** 1.5)
        m = min(len(c), len(out) - i)
        out[i:i + m] += c[:m]
    nz = hp(rng.standard_normal(len(out)), 3000) * np.exp(-tt(len(out)) * 9) * 0.4
    return out * 0.5 + nz


def laugh_stab(f=330, length=0.5):
    """Detuned, pitch-falling vowel-ish stab (crowd jeer), filtered."""
    n = smp(length)
    t = tt(n)
    out = np.zeros(n)
    for d in (-0.3, 0.0, 0.25, 0.5):
        ff = f * 2 ** (d / 12) * (1 - 0.18 * t / length)
        trem = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 7.5 * t))
        out += saw(1, n) * 0 + np.sign(np.sin(2 * np.pi * np.cumsum(ff) / SR)) * trem
    return bp(out / 4, 500, 2600) * edge_env(n, 0.01, 0.15) * 0.6


def air_pad(notes, length, a=1.2):
    return string_pad(notes, length, cutoff=3800, a=a)


# ===================================================================== ARRANGEMENT
c = CUE
DM = [("D2", ["D3", "F3", "A3"]), ("Bb1", ["D3", "F3", "Bb3"]), ("G1", ["D3", "G3", "Bb3"]), ("A1", ["C#3", "E3", "A3"])]

# ---- HOOK (bars 0-2)
IMPACT(c["hook"], 0.75, 0.15)
MUS.add(drone(hz("D2"), 5.2), 0.0, 0.7)
FX.add(crackle(5.2, 18), 0.0, 0.45)
for q in range(0, 7):                                      # heartbeat-like double taiko
    KICK.add(taiko(0.8, 0.9), bt(q), 0.45 + 0.05 * q)
    ev("kick", fr(bt(q)))
IMPACT(c["reveal"], 1.0, 0.3)                              # contrast: beast → paper cut-out
FX.add(snap(), sec(c["reveal"]), 0.5)
FX.add(piano(hz("A5"), 1.6), sec(c["reveal"]), 0.25)
HIT(c["reveal"])
FX.add(riser(sec(c["cave"] - c["plato"]), 300, 8000), sec(c["plato"]), 0.4)
FX.add(sine_tone(hz("D5"), 1.4), sec(c["plato"]), 0.05)
HIT(c["plato"])

# ---- CAVE (bars 2.5-10): fire bed, slow taiko, low strings
IMPACT(c["cave"], 0.8, 0.25)
HIT(c["cave"])
FX.add(crackle(sec(c["absurd"] - c["cave"]) + 1.0, 22), sec(c["cave"]), 0.55)
MUS.add(drone(hz("D2"), sec(c["absurd"] - c["cave"])), sec(c["cave"]), 0.55)
_b0 = bars("cave", "absurd")[0]
for bar in bars("cave", "absurd"):
    root, chord = DM[(bar - _b0) % 4]
    K(bar * 4, 1.0, 0.9)
    K(bar * 4 + 2.5, 0.6, 0.9)
    if bar >= _b0 + 2:
        K(bar * 4 + 3, 0.5, 0.95)
        RIM(bar * 4 + 1.5, 0.22)
    BASS.add(sub(hz(root) * 2, 1.7), bt(bar * 4), 0.4)
    MUS.add(string_pad(chord, 2.1, 1200, 0.5), bt(bar * 4), 0.42)
    if bar >= _b0 + 3:
        ostinato(bar, {"D2": "D2", "Bb1": "Bb1", "G1": "F1", "A1": "C2"}[root], 0.06, every=0.5)
IMPACT(c["chain"], 0.85, 0.0, root="D#1")                 # chains clamp
for k in range(3):
    FX.add(clink(1700 + 300 * k, 0.8), sec(c["chain"]) + 0.07 * k, 0.5)
HIT(c["chain"])
FX.add(reverse_swell(1.0), sec(c["turn"]) - 1.0, 0.4)
IMPACT(c["turn"], 0.6, 0.2)
HIT(c["turn"])
for key in ("parade",):
    HIT(c[key])
for k in range(6):                                         # each shadow passing = a soft wood knock
    f = c["parade"] + 15 * k
    FX.add(woodblock(), sec(f), 0.25)
    HIT(f)
HIT(c["believe"])
FX.add(riser(2.0, 300, 9000), sec(c["world"]) - 2.0, 0.35)
IMPACT(c["world"], 1.0, 0.35)
FX.add(piano(hz("D5"), 2.0), sec(c["world"]), 0.3)
HIT(c["world"])

# ---- MIRROR (bars 10-17): the wall becomes a screen — digital groove
HIT(c["absurd"])
FX.add(glitch(0.35), sec(c["absurd"]) + 0.9, 0.2)
IMPACT(c["morph"], 0.95, 0.3, root="D1")
FX.add(glitch(0.6), sec(c["morph"]), 0.4)
FX.add(delete_zap(0.6), sec(c["morph"]), 0.35)
HIT(c["morph"])
_b0 = bars("morph", "us")[0]
for bar in bars("morph", "us"):
    root, chord = PROG[(bar - _b0) % 4]
    groove(bar, 1, clap_on=bar >= _b0 + 1, hats="16" if bar >= _b0 + 2 else "8")
    bassline(bar, root, 0.55, pattern=(0.5, 1.0, 1.5, 2.5, 3.0, 3.5) if bar >= _b0 + 2 else (0.5, 1.5, 2.5, 3.5))
    ostinato(bar, root, 0.09, every=0.25)
    if bar >= _b0 + 3:
        MUS.add(string_pad(chord, 2.0, 1800, 0.3), bt(bar * 4), 0.45)
for key in ("m1", "m2", "m3", "m4"):
    FX.add(blip(1800, 3200, 0.08), sec(c[key]), 0.3)
    FX.add(braam("D1", 1.4, 1400), sec(c[key]), 0.22)
    ev("blip", c[key])
    HIT(c[key])
for k in range(8):                                         # feed scroll ticks during m3
    FX.add(blip(2600, 2900, 0.03), sec(c["m3"]) + 0.25 + k * 0.125, 0.1)
for k in range(16):
    SNARE.add(frame_drum(0.2), bt(beat_of(c["us"]) - 4 + k / 4), 0.2 + 0.03 * k)
IMPACT(c["us"], 1.0, 0.4)
FX.add(piano(hz("A4"), 2.2), sec(c["us"]), 0.3)
HIT(c["us"])

# ---- ESCAPE (bars 17-26)
IMPACT(c["brk"], 1.0, 0.3)
FX.add(shatter(), sec(c["brk"]), 0.8)
HIT(c["brk"])
FX.add(crackle(sec(c["climb"] - c["brk"]), 34), sec(c["brk"]), 0.6)
_b0 = bars("brk", "white")[0]
for bar in bars("brk", "white"):
    root, chord = DM[(bar - _b0) % 4]
    for q in range(4):
        K(bar * 4 + q, 0.9 + 0.04 * min(6, bar - _b0), 0.9)
    if bar >= _b0 + 2:
        for q in range(4):
            H(bar * 4 + q + 0.5, 0.2)
    BASS.add(sub(hz(root) * 2, 1.8), bt(bar * 4), 0.45)
    MUS.add(string_pad(chord, 2.0, 1300 + 150 * min(8, bar - _b0), 0.4), bt(bar * 4), 0.45)
IMPACT(c["glare"], 0.7, 0.35)
FX.add(cymbal_swell(2.5), sec(c["glare"]), 0.35)
HIT(c["glare"])
HIT(c["hurt"])
HIT(c["climb"])
roll0 = beat_of(c["climb"])
b = roll0
k = 0
while b < beat_of(c["white"]):
    step = 0.5 if b < roll0 + 2 else 0.25 if b < roll0 + 4 else 0.125
    SNARE.add(frame_drum(0.15), bt(b), min(0.65, 0.15 + 0.014 * k))
    ev("snare", fr(bt(b)))
    b += step
    k += 1
FX.add(riser(sec(c["white"] - c["climb"]), 250, 13000), sec(c["climb"]), 0.55)
IMPACT(c["white"], 1.0, 0.6)
HIT(c["white"])
MUS.add(air_pad(["D3", "A3", "D4", "F#4", "A4"], sec(c["back"] - c["white"]), 0.2), sec(c["white"]), 0.6)
MEL_UP = ["F#5", "A5", "E5", "D5", "A4", "B4"]
for k, beat in enumerate(range(int(beat_of(c["outside"])), int(beat_of(c["back"])), 2)):
    MUS.add(piano(hz(MEL_UP[k % len(MEL_UP)]), 2.0), bt(beat), 0.3)
for bar in range(int(c["outside"] / BAR_F), int(c["back"] / BAR_F)):
    BASS.add(sub(hz("D2") * 2, 1.9, 1.0), bt(bar * 4), 0.3)
    K(bar * 4, 0.55, 1.0)
HIT(c["outside"])
HIT(c["proj"])
FX.add(piano(hz("D6"), 2.0), sec(c["proj"]), 0.2)

# ---- RETURN (bars 26-32): back into the dark
IMPACT(c["back"], 0.9, 0.0, root="D1")
FX.add(reverse_swell(0.8), sec(c["back"]) - 0.8, 0.4)
HIT(c["back"])
FX.add(crackle(sec(c["socr"] - c["back"]), 22), sec(c["back"]), 0.5)
MUS.add(drone(hz("D2"), sec(c["what"] - c["back"])), sec(c["back"]), 0.6)
for bar in bars("back", "socr"):
    root = "D2" if bar % 2 == 0 else "Bb1"
    K(bar * 4, 1.1, 0.85)
    K(bar * 4 + 2.5, 0.8, 0.85)
    CL(bar * 4 + 2, 0.5)
    BASS.add(sub(hz(root) * 2, 1.5, 1.6), bt(bar * 4), 0.5)
    ostinato(bar, root, 0.08, every=0.5)
HIT(c["laugh"])
for k in range(6):
    FX.add(laugh_stab(300 + 40 * (k % 3), 0.35), sec(c["laugh"]) + 0.12 + k * 0.25, 0.25, pan=(-0.5 if k % 2 else 0.5))
HIT(c["insist"])
FX.add(piano(hz("A4"), 2.4), sec(c["insist"]), 0.3)          # he holds his ground: one clear note
IMPACT(c["kill"], 0.8, 0.0, root="C#1")
FX.add(braam("C#1", 2.6, 1600), sec(c["kill"]), 0.45)
HIT(c["kill"])
FX.add(riser(1.5, 200, 6000), sec(c["socr"]) - 1.5, 0.3)
IMPACT(c["socr"], 1.0, 0.0)
FX.add(piano(hz("D4"), 3.5), sec(c["socr"]), 0.4)
FX.add(piano(hz("A3"), 3.5), sec(c["socr"]), 0.3)
HIT(c["socr"])
HIT(c["socr2"])
FX.add(heartbeat(0.3), sec(c["socr2"]), 1.0)

# ---- AWAKENING (bars 32.5-42): rebuild layer by layer
HIT(c["what"])
FX.add(sine_tone(hz("A5"), 1.6), sec(c["what"]), 0.06)
IMPACT(c["notMore"], 0.7, 0.15)
HIT(c["notMore"])
IMPACT(c["doubt"], 0.9, 0.3)
HIT(c["doubt"])
for i, bar in enumerate(bars("notMore", "meta")):
    root, chord = PROG[i % 4]
    groove(bar, 1, clap_on=i >= 2, hats="16" if i >= 4 else "8", rimshot=i >= 5)
    bassline(bar, root, 0.55)
    ostinato(bar, root, 0.08 + 0.005 * i, every=0.25 if i >= 1 else 0.5)
    if i >= 3:
        MUS.add(string_pad(chord, 2.0, 1600 + 150 * i, 0.3), bt(bar * 4), 0.5)
    MUS.add(piano(hz(OST[root][0]) * 2, 1.8), bt(bar * 4), 0.18)
for key in ("q1", "q2", "q3"):
    FX.add(snap(), sec(c[key]), 0.45)
    FX.add(piano(hz("A5"), 1.2), sec(c[key]) + 0.1, 0.18)
    HIT(c[key])
IMPACT(c["noNeed"], 0.8, 0.25)
HIT(c["noNeed"])
FX.add(riser(sec(c["turn2"] - c["noNeed"]), 400, 12000), sec(c["noNeed"]), 0.4)
IMPACT(c["turn2"], 1.0, 0.5)
FX.add(braam("D1", 2.4), sec(c["turn2"]), 0.4)
HIT(c["turn2"])

# ---- META (bars 42-44.5): near-silence
for b in range(int(beat_of(c["meta"])) + 1, int(beat_of(c["cta"])), 2):
    FX.add(heartbeat(0.25), bt(b), 1.0)
FX.add(sine_tone(hz("D5"), sec(c["cta"] - c["meta"])), sec(c["meta"]), 0.035)
HIT(c["meta"])
FX.add(ui_click(), sec(c["behind"]), 0.3)
HIT(c["behind"])

# ---- CTA (bars 44.5-49): warm resolution
IMPACT(c["cta"], 0.7, 0.3)
HIT(c["cta"])
FX.add(crackle(sec(TOTAL_FRAMES - c["cta"]), 14), sec(c["cta"]), 0.35)
MUS.add(air_pad(["D3", "A3", "D4", "F#4", "A4"], sec(TOTAL_FRAMES - c["cta"]), 0.6), sec(c["cta"]), 0.5)
for k, fr_ in enumerate((c["like"], c["like"] + 8)):   # one-line CTA: two soft hits (点赞 / 关注)
    IMPACT(fr_, 0.45, 0.0)
    FX.add(piano(hz(["D5", "F#5", "A5"][k]), 2.4), sec(fr_), 0.35)
    HIT(fr_)
for bar in bars("cta", "end"):
    K(bar * 4, 0.6, 0.95)
    BASS.add(sub(hz("D2") * 2, 1.8, 1.0), bt(bar * 4), 0.3)
FX.add(piano(hz("D4"), 3.0), sec(c["end"]) - 1.0, 0.25)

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


# near-silence before the CTA (heartbeat + one tone + click only)
silence_window(CUE["meta"], CUE["cta"], stems["fx"])
# ---- narration bus: place lines, duck the music under the voice
vo = np.zeros(N)
for ln in VO:
    i = smp(sec(ln["at"]) + 0.06)
    m = min(len(ln["pcm"]), N - i)
    vo[i:i + m] += ln["pcm"][:m]
if VO:
    vo = vo / (np.max(np.abs(vo)) + 1e-9)
    gate = np.convolve((np.abs(vo) > 0.01).astype(float), np.ones(smp(0.25)) / smp(0.25), "same")
    gate = np.clip(gate * 3, 0, 1)
    k = smp(0.12)
    gate = np.convolve(gate, np.ones(k) / k, "same")
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * (1 - 0.55 * gate)
    rev = fftconvolve(vo, IR[0][: smp(0.9)])[:N] * 0.06
    mix = mix * 0.7 + np.stack([vo + rev, vo + rev]) * 0.95
e0 = smp(sec(TOTAL_FRAMES) - 1.2)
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

# ===================================================================== NARRATION TRACK (subtitles)
vl = []
for i, ln in enumerate(VO):
    nxt = VO[i + 1]["at"] if i + 1 < len(VO) else TOTAL_FRAMES
    end = min(nxt, ln["at"] + int(ln["speech"] * FPS) + 22)
    vl.append({"id": ln["id"], "at": ln["at"], "end": end, "say": ln["say"], "text": ln["sub"], "key": ln["key"], "tone": ln["tone"]})
(ROOT / "src" / "vo.ts").write_text(
    "// AUTO-GENERATED by tools/make_music.py from tools/vo_plan.json — narration lines in film frames.\n"
    "export interface VoLine { id: string; at: number; end: number; say: string; text: string; key: string; tone: string }\n"
    "export const VO_LINES: VoLine[] = " + json.dumps(vl, ensure_ascii=False) + ";\n", encoding="utf-8")
print("narration lines:", len(vl))
