"""
《人类和AI的欲望》 — 原创程序化配乐 + 逐帧节拍图生成器

Writes:
  public/music.wav, public/music.mp3        master track (46s, 120 BPM)
  src/beatmap.ts                             per-frame envelopes for audio-reactive visuals
  assets/audio/stems/*.wav                   stems (kick/snare/hat/bass/music/fx) for inspection

The arrangement is the single source of truth for timing: the visuals read
src/timeline.ts (same constants), and the envelopes exported here, so every
motion hit lands on an actual drum hit.

Run:  python projects/human-ai-desire/tools/make_music.py
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import butter, fftconvolve, sosfilt

ROOT = Path(__file__).resolve().parents[1]
SR = 44100
BPM = 120
FPS = 30
BEAT = 60.0 / BPM            # 0.5 s
BAR = BEAT * 4               # 2.0 s
TOTAL_FRAMES = 1380          # 46 s
DUR = TOTAL_FRAMES / FPS
N = int(DUR * SR)
rng = np.random.default_rng(20261128)


def t_of_beat(b: float) -> float:
    return b * BEAT


def s(sec: float) -> int:
    return int(round(sec * SR))


# ----------------------------------------------------------------- helpers
def lp(x, fc, order=2):
    sos = butter(order, min(fc, SR * 0.45), btype="low", fs=SR, output="sos")
    return sosfilt(sos, x)


def hp(x, fc, order=2):
    sos = butter(order, fc, btype="high", fs=SR, output="sos")
    return sosfilt(sos, x)


def bp(x, lo, hi, order=2):
    sos = butter(order, [lo, min(hi, SR * 0.45)], btype="band", fs=SR, output="sos")
    return sosfilt(sos, x)


def note_hz(name: str) -> float:
    names = {"C": 0, "C#": 1, "D": 2, "D#": 3, "E": 4, "F": 5, "F#": 6, "G": 7,
             "G#": 8, "A": 9, "A#": 10, "B": 11}
    pitch, octave = name[:-1], int(name[-1])
    midi = 12 * (octave + 1) + names[pitch]
    return 440.0 * 2 ** ((midi - 69) / 12)


def saw(freq, n, phase=0.0):
    t = np.arange(n) / SR
    return 2.0 * ((t * freq + phase) % 1.0) - 1.0


def sq(freq, n, duty=0.5):
    t = np.arange(n) / SR
    return np.where((t * freq) % 1.0 < duty, 1.0, -1.0)


def adsr(n, a=0.005, d=0.1, sus=0.6, r=0.1):
    env = np.ones(n) * sus
    na, nd, nr = s(a), s(d), s(r)
    na = max(1, min(na, n))
    env[:na] = np.linspace(0, 1, na)
    if na + nd < n:
        env[na:na + nd] = np.linspace(1, sus, nd)
    if nr < n:
        env[-nr:] *= np.linspace(1, 0, nr)
    return env


class Track:
    def __init__(self):
        self.L = np.zeros(N)
        self.R = np.zeros(N)

    def add(self, sig, at_sec, gain=1.0, pan=0.0):
        i = s(at_sec)
        if i >= N:
            return
        if sig.ndim == 1:
            l = sig * gain * np.sqrt(0.5 * (1 - pan))
            r = sig * gain * np.sqrt(0.5 * (1 + pan))
        else:
            l, r = sig[0] * gain, sig[1] * gain
        m = min(len(l), N - i)
        self.L[i:i + m] += l[:m]
        self.R[i:i + m] += r[:m]

    @property
    def st(self):
        return np.stack([self.L, self.R])


# ----------------------------------------------------------------- instruments
def kick(punch=1.0, length=0.45):
    n = s(length)
    t = np.arange(n) / SR
    f = 45 + 160 * np.exp(-t * 38) * punch
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t * 7.5)
    click = hp(rng.standard_normal(n), 2500) * np.exp(-t * 400) * 0.35
    k = np.tanh((body + click) * 1.8)
    return k


def sub_boom(length=2.5, f0=62, f1=32):
    n = s(length)
    t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 2.2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.tanh(np.sin(ph) * np.exp(-t * 1.6) * 1.6)


def clap(length=0.35):
    n = s(length)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    env = np.zeros(n)
    for k, off in enumerate([0.0, 0.009, 0.018]):
        i = s(off)
        env[i:] += np.exp(-(t[: n - i]) * 180) * (0.8 if k < 2 else 1.0)
    env += np.exp(-t * 16) * 0.5
    c = bp(noise, 900, 6000) * env
    body = np.sin(2 * np.pi * 190 * t) * np.exp(-t * 30) * 0.4
    return (c + body) * 0.9


def snare_roll_hit(length=0.12):
    n = s(length)
    t = np.arange(n) / SR
    return (bp(rng.standard_normal(n), 1500, 9000) * np.exp(-t * 45)
            + np.sin(2 * np.pi * 220 * t) * np.exp(-t * 60) * 0.5)


def hat(open_=False):
    n = s(0.35 if open_ else 0.06)
    t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 7500, 4)
    return x * np.exp(-t * (9 if open_ else 70))


def crash(length=2.4):
    n = s(length)
    t = np.arange(n) / SR
    x = hp(rng.standard_normal(n), 3500, 2) + 0.4 * hp(rng.standard_normal(n), 8000, 2)
    return x * np.exp(-t * 1.7) * 0.6


def tick(freq=3200):
    n = s(0.03)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-t * 260) + hp(rng.standard_normal(n), 5000) * np.exp(-t * 500) * 0.5


def blip(f0=1800, f1=3600, length=0.18):
    n = s(length)
    t = np.arange(n) / SR
    f = np.linspace(f0, f1, n)
    return sq(1, n) * 0 + np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 18)


def supersaw(freq, n, voices=7, detune=0.18):
    out = np.zeros(n)
    for v in range(voices):
        d = (v - (voices - 1) / 2) / ((voices - 1) / 2) * detune
        out += saw(freq * 2 ** (d / 12), n, phase=rng.random())
    return out / voices


def pad_chord(notes, length, cutoff=1800, stereo=True):
    n = s(length)
    L = np.zeros(n)
    R = np.zeros(n)
    for nt in notes:
        f = note_hz(nt)
        L += supersaw(f, n)
        R += supersaw(f * 1.002, n)
    env = adsr(n, a=0.08, d=0.3, sus=0.8, r=0.25)
    return np.stack([lp(L, cutoff) * env, lp(R, cutoff) * env]) / len(notes)


def bass_note(freq, length, cutoff=380, drive=2.2):
    n = s(length)
    x = 0.6 * saw(freq, n) + 0.6 * saw(freq * 1.005, n) + 0.5 * np.sin(2 * np.pi * freq / 2 * np.arange(n) / SR)
    env = adsr(n, a=0.003, d=0.08, sus=0.7, r=0.03)
    filt_env = cutoff * (1 + 3 * np.exp(-np.arange(n) / SR * 22))
    # cheap time-varying LP: process in 3 chunks
    y = lp(x, float(filt_env.mean()), 2)
    return np.tanh(y * drive) * env


def reese(freq, length, cutoff=700):
    n = s(length)
    x = saw(freq, n) + saw(freq * 1.012, n) + saw(freq * 0.497, n) * 0.8
    t = np.arange(n) / SR
    wob = 0.5 + 0.5 * np.sin(2 * np.pi * 4 * t)  # 1/8 note wobble at 120 bpm
    y = lp(x, cutoff) * (0.5 + 0.5 * wob) + lp(x, cutoff * 3) * 0.25 * wob
    return np.tanh(y * 2.8) * adsr(n, a=0.004, d=0.05, sus=0.9, r=0.03)


def pluck(freq, length=0.25, bright=4500, kind="sq"):
    n = s(length)
    t = np.arange(n) / SR
    x = sq(freq, n, 0.3) if kind == "sq" else saw(freq, n)
    return lp(x, bright) * np.exp(-t * 14)


def lead_stab(notes, length=0.4):
    n = s(length)
    x = np.zeros(n)
    for nt in notes:
        x += supersaw(note_hz(nt), n, voices=5, detune=0.25)
    x = lp(x / len(notes), 5000)
    return np.tanh(x * 1.5) * adsr(n, a=0.002, d=0.15, sus=0.35, r=0.12)


def noise_riser(length, f_lo=400, f_hi=9000):
    n = s(length)
    x = rng.standard_normal(n)
    out = np.zeros(n)
    chunks = 48
    edges = np.linspace(0, n, chunks + 1).astype(int)
    for k in range(chunks):
        a, b = edges[k], edges[k + 1]
        fc = f_lo * (f_hi / f_lo) ** (k / chunks)
        seg = bp(x[max(0, a - 2000):b], fc * 0.7, fc * 1.4)[-(b - a):]
        out[a:b] = seg
    env = np.linspace(0, 1, n) ** 2.2
    return out * env


def pitch_riser(length, f0=200, f1=1600):
    n = s(length)
    f = f0 * (f1 / f0) ** (np.linspace(0, 1, n) ** 1.6)
    ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) + 0.3 * np.sin(ph * 2.01)
    return x * np.linspace(0, 1, n) ** 2 * 0.5


def reverse_swell(length=1.0):
    c = crash(length * 1.6)[: s(length)]
    return c[::-1] * np.linspace(0.2, 1, s(length))


def heartbeat():
    out = np.zeros(s(0.6))
    a = kick(0.4, 0.3) * 0.9
    b = kick(0.3, 0.3) * 0.6
    out[: len(a)] += a
    i = s(0.22)
    out[i:i + len(b)] += b[: len(out) - i]
    return lp(out, 900)


def glitch_burst(length=0.25):
    n = s(length)
    x = np.zeros(n)
    seg = s(0.012)
    for i in range(0, n, seg):
        f = rng.choice([400, 800, 1600, 3200, 6400])
        m = min(seg, n - i)
        tt = np.arange(m) / SR
        x[i:i + m] = np.sign(np.sin(2 * np.pi * f * tt)) * rng.uniform(0.2, 1)
    return lp(x, 9000) * 0.35


def downlifter(length=1.0):
    n = s(length)
    f = 1800 * (60 / 1800) ** np.linspace(0, 1, n)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.linspace(1, 0, n) * 0.5 + noise_riser(length)[::-1] * 0.4


def whoosh(length=0.5):
    n = s(length)
    x = rng.standard_normal(n)
    env = np.sin(np.linspace(0, np.pi, n)) ** 2
    return bp(x, 500, 4000) * env * 0.6


def typing(n_keys, span):
    out = np.zeros(s(span) + s(0.05))
    for k in range(n_keys):
        i = s(span * k / n_keys + rng.uniform(0, 0.02))
        tk = tick(rng.uniform(2400, 4200)) * rng.uniform(0.4, 0.8)
        out[i:i + len(tk)] += tk[: len(out) - i]
    return out


# ----------------------------------------------------------------- arrangement
kickT, snareT, hatT, bassT, musT, fxT = (Track() for _ in range(6))
EVENTS = {"kick": [], "snare": [], "impact": [], "hit": []}


def bar_start(bar):
    return bar * BAR


def K(beat, gain=1.0, punch=1.0):
    kickT.add(kick(punch), t_of_beat(beat), gain)
    EVENTS["kick"].append(round(beat * BEAT * FPS))


def C(beat, gain=0.8):
    snareT.add(clap(), t_of_beat(beat), gain, pan=0.05)
    EVENTS["snare"].append(round(beat * BEAT * FPS))


def IMPACT(beat, gain=1.0):
    t0 = t_of_beat(beat)
    fxT.add(sub_boom(), t0, 0.9 * gain)
    fxT.add(crash(1.4), t0, 0.32 * gain)
    fxT.add(kick(1.3, 0.6), t0, 1.0 * gain)
    EVENTS["impact"].append(round(beat * BEAT * FPS))


CHORDS = {
    "Am": (["A3", "C4", "E4", "A4"], "A1"),
    "F": (["F3", "A3", "C4", "F4"], "F1"),
    "C": (["G3", "C4", "E4", "G4"], "C2"),
    "G": (["G3", "B3", "D4", "G4"], "G1"),
    "E": (["G#3", "B3", "E4", "G#4"], "E1"),
    "Dm": (["F3", "A3", "D4", "F4"], "D2"),
}
ARP = {
    "Am": ["A4", "C5", "E5", "A5", "E5", "C5", "A4", "E5"],
    "F": ["F4", "A4", "C5", "F5", "C5", "A4", "F4", "C5"],
    "C": ["E4", "G4", "C5", "E5", "C5", "G4", "E4", "G4"],
    "G": ["D4", "G4", "B4", "D5", "B4", "G4", "D4", "B4"],
    "E": ["E4", "G#4", "B4", "E5", "B4", "G#4", "E4", "B4"],
}

# --- 0-1 HOOK (0–4s)
IMPACT(0, 1.0)
fxT.add(glitch_burst(0.35), 0.0, 0.8)
musT.add(pad_chord(CHORDS["Am"][0], BAR * 2, cutoff=700), 0.0, 0.55)
musT.add(lp(supersaw(note_hz("A1"), s(BAR * 2)), 200) * adsr(s(BAR * 2), 0.4, 0.1, 1, 0.2), 0.0, 0.5)
for b in range(4, 8, 1):
    hatT.add(hat(), t_of_beat(b) + BEAT / 2, 0.25)
K(4, 0.6, 0.6)
K(6, 0.6, 0.6)
fxT.add(noise_riser(BAR * 0.75), t_of_beat(6.5), 0.55)
fxT.add(reverse_swell(0.5), t_of_beat(7), 0.5)
fxT.add(glitch_burst(0.2), t_of_beat(2), 0.35)  # under "先看看人类的" type-on

# --- 2-7 HUMAN (4–16s) full groove
human = ["Am", "F", "C", "G", "Am", "F"]
for i, ch in enumerate(human):
    bar = 2 + i
    b0 = bar * 4
    notes, root = CHORDS[ch]
    musT.add(pad_chord(notes, BAR, cutoff=2000), bar_start(bar), 0.26)
    for q in range(4):
        K(b0 + q, 1.0)
        # rolling offbeat bass: 3 sixteenths after each kick
        for sxt in (1, 2, 3):
            bassT.add(bass_note(note_hz(root), BEAT / 4 * 0.9), t_of_beat(b0 + q + sxt / 4), 0.55)
    C(b0 + 1)
    C(b0 + 3)
    for sx in range(16):
        acc = 0.32 if sx % 2 == 1 else 0.16
        hatT.add(hat(open_=(sx % 4 == 2)), t_of_beat(b0 + sx / 4), acc * (0.5 if sx % 4 == 2 else 1))
    # word-hit stabs every 2 beats (word cuts land here)
    if bar < 6:
        for hb in (0, 2):
            musT.add(lead_stab(notes, 0.35), t_of_beat(b0 + hb), 0.28)
            EVENTS["hit"].append(round((b0 + hb) * BEAT * FPS))
fxT.add(crash(1.6), bar_start(2), 0.4)
# bar 6 "更多" flood: snare roll 8ths -> 16ths
for k in range(8):
    snareT.add(snare_roll_hit(), t_of_beat(24 + k / 2), 0.35 + 0.04 * k)
for k in range(8):
    snareT.add(snare_roll_hit(), t_of_beat(26 + k / 4), 0.5 + 0.04 * k)
for k in range(16):
    EVENTS["hit"].append(round((24 + k / 2 if k < 8 else 26 + (k - 8) / 4) * BEAT * FPS))
fxT.add(pitch_riser(BAR, 300, 1200), bar_start(6), 0.35)
# bar 7: ∞ forms — crash + impact
IMPACT(28, 0.8)
fxT.add(whoosh(0.8), t_of_beat(27.4), 0.6)
fxT.add(downlifter(1.0), t_of_beat(30), 0.5)
fxT.add(glitch_burst(0.5), t_of_beat(31), 0.7)

# tape-stop on the last beat of bar 7 is simulated by muting drums there
# (handled in post: mute window below)

# --- 8-11 AI breakdown (16–24s)
ai = ["Am", "F", "Am", "E"]
for i, ch in enumerate(ai):
    bar = 8 + i
    b0 = bar * 4
    notes, root = CHORDS[ch]
    musT.add(pad_chord(notes, BAR, cutoff=900), bar_start(bar), 0.35)
    musT.add(lp(np.sin(2 * np.pi * note_hz(root) * np.arange(s(BAR)) / SR), 150) * adsr(s(BAR), 0.02, 0.2, 0.9, 0.1),
             bar_start(bar), 0.55)
    K(b0, 0.85)
    if i >= 2:
        K(b0 + 2.5, 0.55)
    for sx in range(16):
        nt = ARP[ch][sx % 8]
        pan = -0.5 if sx % 2 == 0 else 0.5
        p = pluck(note_hz(nt), 0.22, bright=2200 + 500 * i)
        musT.add(p, t_of_beat(b0 + sx / 4), 0.22, pan)
        musT.add(p * 0.45, t_of_beat(b0 + sx / 4) + BEAT * 0.75, 0.22, -pan)  # dotted delay
    for q in range(4):
        hatT.add(hat(), t_of_beat(b0 + q + 0.5), 0.18)
    C(b0 + 3, 0.35)
fxT.add(sub_boom(1.5, 80, 40), bar_start(8), 0.6)
fxT.add(glitch_burst(0.3), bar_start(8), 0.6)
fxT.add(whoosh(0.6), t_of_beat(33.6), 0.4)
# terminal typing (bar 9, f540-~580) and "→ 0" blip
fxT.add(typing(18, 1.2), t_of_beat(36.2), 0.55)
fxT.add(blip(900, 2400, 0.4), t_of_beat(39), 0.35)
EVENTS["hit"].append(round(39 * BEAT * FPS))
# equation (bar 10) & "满足你" (bar 11)
fxT.add(typing(14, 0.9), t_of_beat(40.3), 0.45)
fxT.add(whoosh(0.5), t_of_beat(43.5), 0.4)
fxT.add(blip(600, 1200, 0.3), t_of_beat(44), 0.35)

# --- 12-15 BUILD (24–32s)
build = ["Am", "F", "C", "G"]
for i, ch in enumerate(build):
    bar = 12 + i
    b0 = bar * 4
    notes, root = CHORDS[ch]
    musT.add(pad_chord(notes, BAR, cutoff=900 + 900 * i), bar_start(bar), 0.3 + 0.05 * i)
    beats_here = 4 if bar < 15 else 3
    for q in range(beats_here):
        K(b0 + q, 0.9 + 0.03 * i)
        for sxt in (1, 2, 3):
            bassT.add(bass_note(note_hz(root), BEAT / 4 * 0.9, cutoff=300 + 150 * i), t_of_beat(b0 + q + sxt / 4), 0.45)
    for sx in range(16 if bar < 15 else 12):
        nt = ARP[ch][sx % 8]
        musT.add(pluck(note_hz(nt), 0.2, bright=2500 + 1500 * i), t_of_beat(b0 + sx / 4), 0.2, -0.4 if sx % 2 else 0.4)
    # accelerating snare roll: 4, 8, 16, 32 per bar
    div = [1, 2, 4, 8][i]
    nhits = 4 * div if bar < 15 else 3 * div
    for k in range(nhits):
        g = 0.25 + 0.5 * (i / 3) + 0.15 * (k / nhits)
        snareT.add(snare_roll_hit(), t_of_beat(b0 + k / div), g)
        EVENTS["snare"].append(round((b0 + k / div) * BEAT * FPS))
fxT.add(noise_riser(BAR * 3.75), bar_start(12), 0.75)
fxT.add(pitch_riser(BAR * 3.75, 150, 1800), bar_start(12), 0.4)
fxT.add(crash(), bar_start(12), 0.4)
# pre-drop: beat 63 (f945-959) total silence, then reverse swell into drop
fxT.add(reverse_swell(0.45), t_of_beat(63.1), 0.8)

# --- 16-18 DROP (32–38s)
IMPACT(64, 1.3)
fxT.add(glitch_burst(0.4), t_of_beat(64), 0.6)
drop = ["Am", "F", "G"]
for i, ch in enumerate(drop):
    bar = 16 + i
    b0 = bar * 4
    notes, root = CHORDS[ch]
    musT.add(pad_chord(notes, BAR, cutoff=3200), bar_start(bar), 0.3)
    for q in range(4):
        K(b0 + q, 1.2, 1.2)
    C(b0 + 1, 0.9)
    C(b0 + 3, 0.9)
    # reese bass in 8ths, ducked by kick later
    for e in range(8):
        bassT.add(reese(note_hz(root), BEAT / 2 * 0.95), t_of_beat(b0 + e / 2), 0.85)
    for sx in range(16):
        hatT.add(hat(open_=(sx % 4 == 2)), t_of_beat(b0 + sx / 4), 0.34 if sx % 2 else 0.2)
    for hb in (0, 2):
        if not (bar == 16 and hb == 0):
            musT.add(lead_stab(notes, 0.3), t_of_beat(b0 + hb), 0.3)
        EVENTS["hit"].append(round((b0 + hb) * BEAT * FPS))
    if bar > 16:
        fxT.add(glitch_burst(0.18), t_of_beat(b0 - 0.25), 0.55)
# bar 18 second half: "也永远不会对你说——" stutter
for k in range(4):
    fxT.add(glitch_burst(0.06), t_of_beat(74 + k * 0.25), 0.5)
fxT.add(downlifter(0.9), t_of_beat(74.2), 0.35)

# --- 19 SILENCE "够了" (38–40s)
fxT.add(heartbeat(), t_of_beat(77.0), 1.0)
EVENTS["impact"].append(round(77 * BEAT * FPS))

# --- 20-22 OUTRO (40–46s)
outro = ["F", "C", "Am"]
for i, ch in enumerate(outro):
    bar = 20 + i
    notes, root = CHORDS[ch]
    musT.add(pad_chord(notes, BAR + (0.8 if i == 2 else 0), cutoff=1200), bar_start(bar), 0.3)
    for e, nt in enumerate(ARP[ch][:4]):
        musT.add(pluck(note_hz(nt), 0.9, bright=1600, kind="saw"), t_of_beat(bar * 4 + e), 0.16)
    fxT.add(heartbeat(), t_of_beat(bar * 4), 0.65)
    EVENTS["kick"].append(round(bar * 4 * BEAT * FPS))
fxT.add(typing(10, 1.0), t_of_beat(87.2), 0.45)  # "你，想要什么？" typed

# ----------------------------------------------------------------- mix
def stereo(track: Track):
    return track.st


kick_st, snare_st, hat_st, bass_st, mus_st, fx_st = map(stereo, (kickT, snareT, hatT, bassT, musT, fxT))

# sidechain envelope from kick onsets
side = np.ones(N)
for f in EVENTS["kick"]:
    i = s(f / FPS)
    L = s(0.32)
    m = min(L, N - i)
    curve = 1 - 0.78 * np.exp(-np.arange(m) / SR * 11)
    side[i:i + m] = np.minimum(side[i:i + m], curve)

bass_st *= side
mus_st *= 0.35 + 0.65 * side

# reverb send for music + snare
ir_n = s(2.2)
ir_t = np.arange(ir_n) / SR
irL = rng.standard_normal(ir_n) * np.exp(-ir_t * 2.6)
irR = rng.standard_normal(ir_n) * np.exp(-ir_t * 2.6)
irL, irR = lp(irL, 6000), lp(irR, 6000)
irL /= np.sqrt((irL ** 2).sum())
irR /= np.sqrt((irR ** 2).sum())
send = mus_st * 0.45 + snare_st * 0.25 + fx_st * 0.08
rev = np.stack([fftconvolve(send[0], irL)[:N], fftconvolve(send[1], irR)[:N]]) * 0.55

mix = kick_st * 0.95 + snare_st * 0.65 + hat_st * 0.4 + bass_st * 0.8 + mus_st * 0.85 + fx_st * 0.85 + rev


def mute(f0, f1, fade=0.01):
    a, b = s(f0 / FPS), s(f1 / FPS)
    g = np.ones(N)
    g[a:b] = 0
    fl = s(fade)
    g[max(0, a - fl):a] = np.linspace(1, 0, min(fl, a))
    if b + fl < N:
        g[b:b + fl] = np.linspace(0, 1, fl)
    return g


# tape-stop feel: last half-beat of bar 7 drums out (glitch burst carries it)
gate = np.ones(N)
gate *= np.where((np.arange(N) >= s(472 / FPS)) & (np.arange(N) < s(480 / FPS)), 0.15, 1.0)
# pre-drop silence: f945–959
pre = mute(945, 958, 0.004)
# hard silence before "够了": f1140–1153 (heartbeat enters at 1155)
sil = mute(1140, 1154, 0.006)
for arr in (mix,):
    arr *= gate * pre * sil
# keep the heartbeat + reverse swell that live inside the muted windows
mix += np.stack([fx_st[0], fx_st[1]]) * (1 - pre) * 0.8
mix += np.stack([fx_st[0], fx_st[1]]) * (1 - sil) * 0.9

# final fade
fl = s(1.2)
mix[:, -fl:] *= np.linspace(1, 0, fl) ** 1.5

# master: gentle glue + soft clip
mix = np.tanh(mix * 0.9) / np.tanh(0.9)
mix /= np.max(np.abs(mix)) + 1e-9
mix *= 0.93

pub = ROOT / "public"
pub.mkdir(parents=True, exist_ok=True)
stems_dir = ROOT / "assets" / "audio" / "stems"
stems_dir.mkdir(parents=True, exist_ok=True)


def write_wav(path: Path, st):
    import wave
    st = np.clip(st, -1, 1)
    data = (st.T * 32767).astype(np.int16)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())


write_wav(pub / "music.wav", mix)
for name, st in [("kick", kick_st), ("snare", snare_st), ("hat", hat_st), ("bass", bass_st), ("music", mus_st), ("fx", fx_st)]:
    pk = np.max(np.abs(st)) + 1e-9
    write_wav(stems_dir / f"{name}.wav", st / pk * 0.9)

subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(pub / "music.wav"),
                "-af", "loudnorm=I=-11:TP=-2.0:LRA=9,alimiter=limit=0.8:attack=1:release=50:level=false", "-ar", "44100", "-b:a", "256k",
                str(pub / "music.mp3")], check=True)

# ----------------------------------------------------------------- beat map
spf = SR // FPS


def env_per_frame(st, smooth=0.0):
    mono = np.abs(st).max(axis=0)
    vals = np.array([mono[i * spf:(i + 1) * spf].max() if i * spf < N else 0 for i in range(TOTAL_FRAMES)])
    vals = vals / (np.percentile(vals[vals > 0], 99) + 1e-9) if (vals > 0).any() else vals
    return np.clip(vals, 0, 1)


def rms_per_frame(st):
    mono = st.mean(axis=0)
    vals = np.array([np.sqrt((mono[i * spf:(i + 1) * spf] ** 2).mean()) for i in range(TOTAL_FRAMES)])
    return np.clip(vals / (vals.max() + 1e-9), 0, 1)


final_mix = mix
beat = {
    "kick": env_per_frame(kick_st * gate * pre * sil + fx_st * 0 + 0),
    "snare": env_per_frame(snare_st * gate * pre * sil),
    "hat": env_per_frame(hat_st * gate * pre * sil),
    "bass": env_per_frame(bass_st * gate * pre * sil),
    "energy": rms_per_frame(final_mix),
}
# impacts / heartbeats feed the kick envelope too (visual punch)
fx_env = env_per_frame(fx_st)
beat["kick"] = np.maximum(beat["kick"], fx_env * 0.9)

lines = ["// AUTO-GENERATED by tools/make_music.py — do not edit by hand.",
         "// Per-frame (30fps) normalized envelopes of the original score, for audio-reactive motion.",
         f"export const TOTAL_FRAMES = {TOTAL_FRAMES};"]
for k, v in beat.items():
    lines.append(f"export const {k.upper()}: number[] = [{','.join(f'{x:.2f}'.rstrip('0').rstrip('.') or '0' for x in v)}];")
for k, v in EVENTS.items():
    lines.append(f"export const {k.upper()}_FRAMES: number[] = [{','.join(str(x) for x in sorted(set(v)))}];")
(ROOT / "src").mkdir(exist_ok=True)
(ROOT / "src" / "beatmap.ts").write_text("\n".join(lines) + "\n", encoding="utf-8")
print("ok", DUR, "s;", {k: len(v) for k, v in EVENTS.items()})
