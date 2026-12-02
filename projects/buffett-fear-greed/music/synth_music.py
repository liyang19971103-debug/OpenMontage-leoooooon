"""Deterministic, beat-locked score + SFX for 《别人恐惧时，我贪婪》.

numpy only. 95 BPM lo-fi / neo-soul: Rhodes (FM), felt piano, swung brushed hats,
soft kick + snap, round bass, vinyl crackle. Arrangement and SFX cue times come
from ../timeline.json, so the music grid is exactly the picture grid.

Outputs
  public/music.wav   score stem (ducked under VO inside Remotion)
  public/sfx.wav     SFX stem (never ducked)
  lib/data.gen.ts    timeline + kick / snare / accent times the visuals pulse to

Run:  python projects/buffett-fear-greed/music/synth_music.py
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PROJ = HERE.parent
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))

SR = 48000
BPM = TL["bpm"]
BEAT = 60.0 / BPM
BAR = 4 * BEAT
SWING = 0.58  # lo-fi swing on 8ths/16ths
TOTAL = TL["duration_s"]
N = int((TOTAL + 3.0) * SR)
rng = np.random.default_rng(19300830)

dry = np.zeros((2, N))   # music, dry
send = np.zeros((2, N))  # music, reverb send
fx = np.zeros((2, N))    # sfx, dry
fx_send = np.zeros((2, N))
side = np.ones(N)        # kick sidechain
beats = {"kick": [], "snare": [], "accent": []}


# ───────────────────────────────────────────────────────────── helpers
def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(round(start * SR))
    if i >= buf.shape[1] or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: buf.shape[1] - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[0, i : i + len(sig)] += sig * gain * l * np.sqrt(2)
    buf[1, i : i + len(sig)] += sig * gain * r * np.sqrt(2)


def play(start, sig, gain=1.0, pan=0.0, wet=0.25, bus="music"):
    d, s_ = (dry, send) if bus == "music" else (fx, fx_send)
    add(d, start, sig, gain * (1 - wet * 0.5), pan)
    if wet > 0:
        add(s_, start, sig, gain * wet, pan)


def bandpass(sig, lo=None, hi=None, order=4):
    n = len(sig)
    if n == 0:
        return sig
    S = np.fft.rfft(sig)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** order)
    if hi:
        g *= 1 / (1 + (f / hi) ** order)
    return np.fft.irfft(S * g, n)


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def adsr(n, a=0.005, tau=0.8, rel=0.08, hold=None):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(a, 1e-5)) * np.exp(-np.maximum(t - a, 0) / tau)
    if hold is not None:
        r0 = int(hold * SR)
        if r0 < n:
            e[r0:] *= np.exp(-(t[r0:] - hold) / rel)
    return e


def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def swung(beat_pos):
    """beat_pos in beats; push the off-8th later for swing."""
    whole = np.floor(beat_pos)
    frac = beat_pos - whole
    if abs(frac - 0.5) < 1e-6:
        frac = SWING
    elif abs(frac - 0.25) < 1e-6:
        frac = SWING / 2
    elif abs(frac - 0.75) < 1e-6:
        frac = SWING + (1 - SWING) / 2
    return (whole + frac) * BEAT


def reverb_buf(buf, decay=2.6, lo=180, hi=6500):
    n = int(decay * SR)
    out = np.zeros_like(buf)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (decay / 6.9))
        ir = bandpass(ir, lo, hi)
        ir[: int(0.012 * SR)] = 0  # pre-delay
        ir /= np.sqrt(np.sum(ir**2)) + 1e-9
        L = 1 << int(np.ceil(np.log2(buf.shape[1] + n)))
        out[ch] = np.fft.irfft(np.fft.rfft(buf[ch], L) * np.fft.rfft(ir, L), L)[: buf.shape[1]]
    return out


# ───────────────────────────────────────────────────────────── instruments
def rhodes(t, midi, sec=2.0, vel=1.0, pan=0.0, wet=0.3, bright=1.0):
    n = int((sec + 0.6) * SR)
    tt = np.arange(n) / SR
    f = mtof(midi)
    idx = (1.6 * bright) * np.exp(-tt / 0.35) + 0.25
    mod = np.sin(2 * np.pi * f * tt) * idx
    car = np.sin(2 * np.pi * f * tt + mod)
    tine = np.sin(2 * np.pi * f * 7.02 * tt) * np.exp(-tt / 0.018) * 0.35 * bright
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.6 * tt + pan * 3)
    env = adsr(n, 0.003, 1.6 + 0.4 * (72 - midi) / 24, 0.12, hold=sec)
    play(t, (car + tine) * env * trem * 0.22 * vel, 1.0, pan, wet)


def piano(t, midi, sec=3.0, vel=1.0, pan=0.0, wet=0.4):
    n = int((sec + 1.2) * SR)
    tt = np.arange(n) / SR
    f = mtof(midi)
    sig = np.zeros(n)
    for h in range(1, 9):
        fh = f * h * (1 + 0.0004 * h * h)
        sig += np.sin(2 * np.pi * fh * tt + h) * (1 / h**1.4) * np.exp(-tt / (2.4 / h**0.7))
    ham = bandpass(rng.standard_normal(int(0.01 * SR)), 300, 3000) * 0.08
    sig[: len(ham)] += ham
    env = adsr(n, 0.004, 3.0, 0.25, hold=sec)
    sig = bandpass(sig, None, 2600 + 1200 * vel)  # felt
    play(t, sig * env * 0.2 * vel, 1.0, pan, wet)


def chord(t, notes, sec, vel=1.0, inst=rhodes, strum=0.012, **kw):
    for k, m in enumerate(notes):
        inst(t + k * strum, m, sec, vel * (0.85 + 0.15 * (k == len(notes) - 1)), pan=(k - len(notes) / 2) * 0.18, **kw)


def pad(t, notes, sec, gain=1.0, cutoff=1400, attack=0.8):
    n = int((sec + 1.2) * SR)
    tt = np.arange(n) / SR
    sig = np.zeros(n)
    for m in notes:
        for det in (-0.004, 0.0, 0.005):
            ph = (mtof(m) * (1 + det) * tt + rng.random()) % 1
            sig += 2 * ph - 1
    sig = bandpass(sig, 120, cutoff, 2)
    env = np.minimum(1, tt / attack) * np.where(tt > sec, np.exp(-(tt - sec) / 0.5), 1)
    play(t, sig * env * 0.018 * gain, 1.0, 0.0, 0.6)


def bass(t, midi, sec, gain=1.0):
    n = int((sec + 0.15) * SR)
    tt = np.arange(n) / SR
    f = mtof(midi)
    sig = np.sin(2 * np.pi * f * tt) + 0.28 * np.sin(4 * np.pi * f * tt) + 0.08 * np.sin(6 * np.pi * f * tt)
    env = adsr(n, 0.006, 0.9, 0.06, hold=sec * 0.92)
    play(t, softclip(sig * env, 1.3) * 0.32 * gain, 1.0, 0.0, 0.0)


def kick(t, gain=1.0, mark=True):
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    f = 48 + 75 * np.exp(-tt / 0.03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(ph) * np.exp(-tt / 0.22)
    click = bandpass(rng.standard_normal(int(0.004 * SR)), 1500, 6000) * 0.25
    sig[: len(click)] += click
    play(t, softclip(sig, 1.6) * 0.75 * gain, 1.0, 0.0, 0.0)
    i = int(t * SR)
    w = int(0.22 * SR)
    if 0 <= i < N - w:
        side[i : i + w] = np.minimum(side[i : i + w], 1 - 0.45 * gain * np.exp(-np.arange(w) / SR / 0.07))
    if mark:
        beats["kick"].append({"t": round(t, 4), "s": round(min(1.0, gain), 2)})


def snap(t, gain=1.0, mark=True):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    noise = bandpass(rng.standard_normal(n), 1400, 7500) * np.exp(-tt / 0.07)
    body = np.sin(2 * np.pi * 185 * tt) * np.exp(-tt / 0.05) * 0.5
    play(t, (noise * 0.45 + body * 0.35) * gain, 1.0, 0.05, 0.35)
    if mark:
        beats["snare"].append({"t": round(t, 4), "s": round(min(1.0, gain), 2)})


def hat(t, gain=1.0, open_=False, pan=0.25):
    n = int((0.25 if open_ else 0.06) * SR)
    tt = np.arange(n) / SR
    sig = bandpass(rng.standard_normal(n), 6500, 15000) * np.exp(-tt / (0.08 if open_ else 0.014))
    play(t, sig * 0.16 * gain, 1.0, pan, 0.12)


def shaker(t, gain=1.0):
    n = int(0.09 * SR)
    tt = np.arange(n) / SR
    sig = bandpass(rng.standard_normal(n), 4000, 11000) * np.sin(np.pi * tt / tt[-1]) ** 2
    play(t, sig * 0.08 * gain, 1.0, -0.3, 0.1)


def heart(t, gain=1.0):
    for dt, g in ((0, 1.0), (0.2, 0.62)):
        n = int(0.32 * SR)
        tt = np.arange(n) / SR
        f = 40 + 30 * np.exp(-tt / 0.04)
        sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.11)
        play(t + dt, bandpass(sig, None, 260) * 0.9 * g * gain, 1.0, 0.0, 0.05)


# ───────────────────────────────────────────────────────────── harmony
# Royal-road IV–V–iii–vi in C:  Fmaj9 · G6/9 · Em7 · Am9
MAJ = [
    (41, [57, 60, 64, 67]),
    (43, [59, 62, 64, 69]),
    (40, [59, 62, 64, 67]),
    (45, [60, 64, 67, 71]),
]
# Minor colour for the fall:  Dm9 · Am7 · B♭maj7 · E7♭9
MIN = [
    (38, [57, 60, 64, 65]),
    (45, [55, 60, 64, 67]),
    (46, [57, 62, 65, 69]),
    (40, [56, 59, 62, 65]),
]
MELODY = [  # one bar each, (beat offset, midi) — gentle pentatonic answers
    [(0.5, 76), (1.5, 74), (2.5, 72), (3.0, 74)],
    [(0.5, 74), (1.5, 76), (2.5, 79), (3.5, 76)],
    [(0.5, 76), (1.0, 74), (2.0, 71), (3.0, 72)],
    [(0.5, 72), (1.5, 74), (2.5, 76), (3.5, 79)],
]


def bars(s, e):
    b0 = int(round(s / BAR * 4))  # in beats
    t = s
    while t < e - 1e-6:
        yield t, int(round(t / BAR))
        t += BAR


def prog_at(t, P=MAJ):
    return P[int(round(t / BAR)) % 4]


def drums(s, e, kick_pat=(0, 1.75, 2.5), snare_pat=(1, 3), hats=True, kg=1.0, sg=1.0, hg=1.0, sixteenth=False):
    for t0, _ in bars(s, e):
        for kp in kick_pat:
            tt = t0 + swung(kp)
            if tt < e:
                kick(tt, kg * (1.0 if kp in (0, 2) else 0.7))
        for sp in snare_pat:
            tt = t0 + swung(sp)
            if tt < e:
                snap(tt, sg)
        if hats:
            step = 0.25 if sixteenth else 0.5
            for k in range(int(4 / step)):
                bp = k * step
                tt = t0 + swung(bp)
                if tt < e:
                    hat(tt, hg * (0.55 if (bp % 1) else 0.9), open_=(bp == 3.5 and not sixteenth))


def comp(s, e, P=MAJ, vel=1.0, rhythm=((0, 1.5), (2.5, 1.4)), inst=rhodes, bass_on=True, octave=0, bright=1.0):
    for t0, _ in bars(s, e):
        root, notes = prog_at(t0, P)
        notes = [m + octave for m in notes]
        for off, ln in rhythm:
            tt = t0 + swung(off)
            if tt < e:
                kw = {"bright": bright} if inst is rhodes else {}
                chord(tt, notes, min(ln * BEAT, e - tt), vel, inst=inst, **kw)
        if bass_on:
            bass(t0, root, BEAT * 1.6)
            if t0 + swung(2.5) < e:
                bass(t0 + swung(2.5), root + (7 if (int(round(t0 / BAR)) % 2) else 12), BEAT * 1.2, 0.8)


def melody(s, e, vel=0.7, octave=0):
    for t0, bi in bars(s, e):
        for off, m in MELODY[bi % 4]:
            tt = t0 + swung(off)
            if tt < e:
                rhodes(tt, m + octave, BEAT * 0.9, vel, pan=0.2, wet=0.45, bright=1.3)


def vinyl(s, e, gain=1.0):
    n = int((e - s) * SR)
    hiss = bandpass(rng.standard_normal(n), 2500, 9000) * 0.006
    crack = np.zeros(n)
    idx = rng.integers(0, n, size=int((e - s) * 9))
    crack[idx] = rng.standard_normal(len(idx)) * 0.5
    crack = bandpass(crack, 1200, 9000)
    play(s, (hiss + crack) * gain, 1.0, 0.0, 0.0)


# ───────────────────────────────────────────────────────────── sections
def g_pulse(s, e):
    # the market's heartbeat: one lub-dub per beat over a low drone
    for k in range(int(round((e - s) / BEAT))):
        heart(s + k * BEAT, 0.9)
        beats["kick"].append({"t": round(s + k * BEAT, 4), "s": 1.0})
    pad(s, [45, 52, 57], e - s, 0.8, 900, 0.05)


def g_flat(s, e):
    pass


def g_intro(s, e):
    vinyl(s, e, 1.0)
    for t0, bi in bars(s, e):
        root, notes = prog_at(t0)
        chord(t0, notes, BAR * 0.95, 0.75, inst=piano, strum=0.03)
        bass(t0, root + 12, BAR * 0.9, 0.35)
    piano(s + 2 * BEAT, 76, 1.2, 0.5, 0.2)
    piano(s + 6 * BEAT, 74, 1.2, 0.45, 0.2)


def g_groove(s, e):
    vinyl(s, e, 0.8)
    drums(s, e)
    comp(s, e)
    pad(s, [m + 12 for m in (57, 64)], e - s, 0.5)


def g_groove_warm(s, e):
    g_groove(s, e)
    melody(s, e, 0.55)


def g_climb(s, e):
    vinyl(s, e, 0.6)
    drums(s, e, kg=1.0, sg=1.0, hg=1.1, sixteenth=True)
    comp(s, e, bright=1.3)
    # rising 16th arp, opening up as the line climbs
    k = 0
    t = s
    while t < e - 1e-6:
        root, notes = prog_at(t)
        frac = (t - s) / (e - s)
        m = notes[k % 4] + 12 + (12 if k % 8 >= 4 else 0)
        rhodes(t, m, BEAT * 0.3, 0.32 + 0.4 * frac, pan=0.35 * np.sin(k), wet=0.3, bright=1.4)
        k += 1
        t += BEAT / 4
    pad(s, [69, 72, 76], e - s, 0.4 + 0.6, 2200, 2.0)


def g_summit(s, e):
    root, notes = prog_at(s)
    chord(s, [n + 12 for n in notes], (e - s) * 0.98, 1.0, strum=0.006, bright=1.5)
    bass(s, root, e - s)
    kick(s, 1.0)
    pad(s, [69, 72, 76, 79], e - s, 1.0, 3000, 0.02)


def g_gap(s, e):
    vinyl(s, e, 1.3)


def g_fall(s, e):
    vinyl(s, e, 1.0)
    drums(s, e, kick_pat=(0, 2.5), snare_pat=(1, 3), kg=0.8, sg=0.55, hg=0.6)
    comp(s, e, P=MIN, vel=0.8, rhythm=((0, 3.6),), bright=0.6)
    for t0, bi in bars(s, e):  # descending motif
        for j, m in enumerate((76, 74, 72, 69)):
            rhodes(t0 + j * BEAT + BEAT * 0.5, m - 2 * (bi % 2), BEAT * 0.7, 0.4, pan=-0.25, wet=0.5, bright=0.7)
    pad(s, [50, 57, 60], e - s, 0.7, 700, 1.5)


def g_groove_full(s, e):
    vinyl(s, e, 0.6)
    drums(s, e, kg=1.1, sg=1.15, hg=1.0, sixteenth=True)
    comp(s, e, bright=1.2)
    melody(s, e, 0.5)


def g_halftime(s, e):
    vinyl(s, e, 0.8)
    drums(s, e, kick_pat=(0, 1.75), snare_pat=(2,), hg=0.7)
    comp(s, e, rhythm=((0, 3.8),), vel=0.85)
    pad(s, [64, 67, 71], e - s, 0.9, 1600, 1.2)
    for t0, _ in bars(s, e):
        for k in range(8):
            shaker(t0 + swung(k * 0.5), 0.8)


def g_crash(s, e):
    vinyl(s, e, 1.0)
    pad(s, [38, 45, 50], e - s, 1.3, 500, 0.4)
    k = 0
    t = s
    while t < e - 1e-6:  # clock ticks on every beat
        n = int(0.03 * SR)
        sig = bandpass(rng.standard_normal(n), 2500, 9000) * np.exp(-np.arange(n) / SR / 0.004)
        play(t, sig * (0.5 if k % 2 == 0 else 0.32), 1.0, 0.3 if k % 2 else -0.3, 0.1)
        if k % 4 == 0:
            heart(t, 0.5)
        k += 1
        t += BEAT
    for t0, _ in bars(s, e):
        root, notes = prog_at(t0, MIN)
        chord(t0, notes, BAR * 0.9, 0.45, inst=piano, strum=0.05)


def g_lift(s, e):
    vinyl(s, e, 0.6)
    # build into it: first two bars lighter, then full; light again under D4/D5
    mid = s + 2 * BAR
    soft = TL["lines"][[l["id"] for l in TL["lines"]].index("D4")]["start"]
    drums(s, mid, kick_pat=(0, 2.5), snare_pat=(3,), hg=0.6)
    drums(mid, soft, kg=1.05, sg=1.05, hg=1.0, sixteenth=True)
    drums(soft, e, kick_pat=(0, 2.5), snare_pat=(1, 3), kg=0.85, sg=0.7, hg=0.7)
    comp(s, e, bright=1.15)
    melody(mid, e, 0.6)
    pad(s, [64, 67, 71, 74], e - s, 1.0, 2400, 2.0)


def g_piano(s, e):
    vinyl(s, e, 0.8)
    ts = list(bars(s, e))
    for i, (t0, _) in enumerate(ts):
        root, notes = prog_at(t0)
        last = i == len(ts) - 1 or t0 + 2 * BAR > e
        if i >= 4:  # resolve on Fmaj9 → C/E and let it ring
            root, notes = (41, [57, 60, 64, 67]) if i == 4 else (36, [55, 60, 64, 67, 72])
        chord(t0, notes, (e - t0) if (i >= 5 or last) else BAR * 0.95, 0.7, inst=piano, strum=0.04)
        bass(t0, root + 12, BAR * 0.9, 0.3)
        if i >= 5:
            break
    piano(s + 1.5 * BEAT, 76, 1.4, 0.4)
    piano(s + 5.5 * BEAT, 79, 1.4, 0.4)
    piano(s + 9.5 * BEAT, 76, 1.4, 0.35)


GROOVES = {k[2:]: v for k, v in globals().items() if k.startswith("g_")}


# ───────────────────────────────────────────────────────────── SFX
def sfx_blip(t):
    n = int(0.09 * SR)
    sig = np.sin(2 * np.pi * 1046.5 * t_axis(0.09)) * np.exp(-np.arange(n) / SR / 0.03)
    play(t, sig * 0.35, 1.0, 0, 0.2, "sfx")


def sfx_flatline(t):
    sec = 2.2
    n = int(sec * SR)
    tt = np.arange(n) / SR
    sig = np.sin(2 * np.pi * 1046.5 * tt) * np.minimum(1, tt / 0.01) * np.where(tt > 1.3, np.exp(-(tt - 1.3) / 0.35), 1)
    play(t, sig * 0.28, 1.0, 0, 0.35, "sfx")


def sfx_whoosh(t, sec=0.7, up=True, gain=1.0):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    seg = n // 12
    for k in range(12):
        fr = k / 11 if up else 1 - k / 11
        a, b = k * seg, min(n, (k + 1) * seg + seg)
        out[a:b] += bandpass(noise[a:b], 300 + 3000 * fr, 1200 + 7000 * fr) * np.hanning(b - a)
    env = np.sin(np.pi * tt / sec) ** 1.5
    play(t, out * env * 0.5 * gain, 1.0, 0, 0.3, "sfx")


def sfx_paper(t):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    sig = bandpass(rng.standard_normal(n), 900, 7000) * (0.4 + 0.6 * np.abs(np.sin(tt * 70))) * np.exp(-tt / 0.12)
    play(t, sig * 0.35, 1.0, 0.2, 0.2, "sfx")


def sfx_flip(t):
    sfx_whoosh(t, 0.35, True, 0.6)
    sfx_thock(t + 0.3, 0.7)


def sfx_riser(t, sec=1.5):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    sig = bandpass(rng.standard_normal(n), 800, 9000) * (tt / sec) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(220 + 660 * (tt / sec) ** 2) / SR) * (tt / sec) ** 3 * 0.25
    play(t, (sig * 0.35 + tone) * 0.6, 1.0, 0, 0.4, "sfx")


def sfx_stamp(t):
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    f = 70 + 90 * np.exp(-tt / 0.02)
    low = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.12)
    crack = bandpass(rng.standard_normal(n), 900, 5000) * np.exp(-tt / 0.02)
    play(t, (low * 0.7 + crack * 0.3), 1.0, 0, 0.3, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "stamp"})


def sfx_thock(t, gain=1.0):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    sig = np.sin(2 * np.pi * 420 * tt) * np.exp(-tt / 0.025) + bandpass(rng.standard_normal(n), 1500, 6000) * np.exp(-tt / 0.006) * 0.4
    play(t, sig * 0.4 * gain, 1.0, 0, 0.2, "sfx")


def sfx_chime(t):
    for k, m in enumerate((84, 88, 91)):
        n = int(2.5 * SR)
        tt = np.arange(n) / SR
        f = mtof(m)
        sig = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.3)) * np.exp(-tt / 0.9)
        play(t + k * 0.07, sig * 0.09, 1.0, (k - 1) * 0.4, 0.6, "sfx")


def sfx_pop(t, dark=False):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    f0 = (620 if dark else 900) * (1 + 0.8 * np.exp(-tt / 0.012))
    sig = np.sin(2 * np.pi * np.cumsum(f0) / SR) * np.exp(-tt / 0.03)
    play(t, sig * 0.3, 1.0, 0.35, 0.25, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "pop"})


def sfx_jump(t):
    n = int(0.25 * SR)
    tt = np.arange(n) / SR
    f = 300 + 900 * (tt / 0.25)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.25)
    play(t, sig * 0.18, 1.0, 0, 0.3, "sfx")


def sfx_impact(t):
    n = int(1.6 * SR)
    tt = np.arange(n) / SR
    f = 38 + 60 * np.exp(-tt / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.45)
    air = bandpass(rng.standard_normal(n), 300, 6000) * np.exp(-tt / 0.25) * 0.35
    play(t, softclip(boom + air, 1.4) * 0.8, 1.0, 0, 0.45, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "impact"})


def sfx_tapestop(t):
    pass  # applied to the music bus in post (see main)


def sfx_thud(t):
    n = int(0.9 * SR)
    tt = np.arange(n) / SR
    f = 34 + 40 * np.exp(-tt / 0.04)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.3)
    play(t, sig * 0.9, 1.0, 0, 0.2, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "impact"})


def sfx_strike(t):
    n = int(0.28 * SR)
    tt = np.arange(n) / SR
    sig = bandpass(rng.standard_normal(n), 2000, 8000) * np.sin(np.pi * tt / tt[-1]) * (0.6 + 0.4 * np.sin(tt * 260))
    play(t, sig * 0.4, 1.0, 0.1, 0.15, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "strike"})


def sfx_swell(t, sec=2.2):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    sig = np.sin(2 * np.pi * 55 * tt) * (tt / sec) ** 2 * np.where(tt > sec - 0.3, np.exp(-(tt - sec + 0.3) / 0.1), 1)
    play(t, sig * 0.35, 1.0, 0, 0.2, "sfx")
    sfx_whoosh(t + sec * 0.4, sec * 0.6, True, 0.5)


def sfx_slam(t):
    sfx_paper(t)
    sfx_thock(t, 1.2)
    beats["accent"].append({"t": round(t, 4), "type": "slam"})


def sfx_ticks(t):
    for k in range(22):
        tk = t + 1.2 * (k / 22) ** 1.6
        n = int(0.02 * SR)
        sig = bandpass(rng.standard_normal(n), 3000, 10000) * np.exp(-np.arange(n) / SR / 0.003)
        play(tk, sig * 0.25, 1.0, 0.3, 0.05, "sfx")


def sfx_shimmer(t, sec=3.0):
    for k, m in enumerate((79, 83, 86, 88, 91, 95)):
        n = int(sec * SR)
        tt = np.arange(n) / SR
        sig = np.sin(2 * np.pi * mtof(m) * tt) * np.sin(np.pi * np.clip(tt / sec, 0, 1)) ** 2
        play(t + k * 0.12, sig * 0.035, 1.0, (k % 3 - 1) * 0.5, 0.8, "sfx")


def sfx_swing(t):
    sfx_whoosh(t, 0.55, True, 0.55)


def sfx_downlifter(t, sec=2.0):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    tone = np.sin(2 * np.pi * np.cumsum(500 * np.exp(-tt / 0.6) + 60) / SR) * np.exp(-tt / 0.8)
    play(t, tone * 0.12, 1.0, 0, 0.6, "sfx")
    sfx_whoosh(t, 1.4, False, 0.45)


def sfx_heartbeat(t):
    heart_fx = []
    for dt, g in ((0, 1.0), (0.22, 0.62)):
        n = int(0.4 * SR)
        tt = np.arange(n) / SR
        f = 42 + 32 * np.exp(-tt / 0.04)
        sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.13)
        play(t + dt, bandpass(sig, None, 260) * 1.0 * g, 1.0, 0, 0.1, "sfx")
    beats["accent"].append({"t": round(t, 4), "type": "heartbeat"})
    beats["kick"].append({"t": round(t, 4), "s": 1.0})


SFX = {
    "blip": sfx_blip, "flatline": sfx_flatline, "whoosh": sfx_whoosh, "paper": sfx_paper, "flip": sfx_flip,
    "riser": sfx_riser, "riser_short": lambda t: sfx_riser(t, 0.62), "stamp": sfx_stamp, "thock": sfx_thock, "chime": sfx_chime,
    "pop": sfx_pop, "popdark": lambda t: sfx_pop(t, True), "jump": sfx_jump, "impact": sfx_impact,
    "tapestop": sfx_tapestop, "thud": sfx_thud, "whoosh_up": lambda t: sfx_whoosh(t, 0.9, True, 0.8),
    "strike": sfx_strike, "swell": sfx_swell, "slam": sfx_slam, "ticks": sfx_ticks, "shimmer": sfx_shimmer,
    "swing": sfx_swing, "downlifter": sfx_downlifter, "heartbeat": sfx_heartbeat,
}


def tapestop(buf, t, sec=0.75):
    """Slow the bus to a halt over [t-sec, t], silence after (until next section writes)."""
    a, z = int((t - sec) * SR), int(t * SR)
    n = z - a
    speed = np.linspace(1, 0, n) ** 1.3
    pos = a + np.cumsum(speed)
    for ch in range(2):
        seg = np.interp(pos, np.arange(buf.shape[1]), buf[ch])
        buf[ch, a:z] = seg * np.linspace(1, 0.2, n)
    return z


def main():
    for sec in TL["sections"]:
        GROOVES[sec["groove"]](float(sec["start"]), float(sec["end"]))
    for cue in TL["sfx"]:
        SFX[cue["type"]](float(cue["t"]))

    music = dry * (0.6 + 0.4 * side) + reverb_buf(send * (0.7 + 0.3 * side), 2.8)
    sfx = fx + reverb_buf(fx_send, 1.8)

    # hard edits on the music bus: tape-stop at the summit, dead air on the flatline / gap
    for cue in TL["sfx"]:
        if cue["type"] == "tapestop":
            z = tapestop(music, float(cue["t"]))
            nxt = next(s["start"] for s in TL["sections"] if s["start"] > cue["t"] + 0.01 and s["groove"] != "gap")
            gap_end = int(nxt * SR) - 1
            keep = music[:, z:gap_end].copy()
            music[:, z:gap_end] = 0
            # keep only the vinyl hiss level (approx) — dead air with crackle
            music[:, z:gap_end] += keep * 0.15
    for s in TL["sections"]:
        if s["groove"] == "flat":
            a, z = int(s["start"] * SR), int(s["end"] * SR)
            r = int(0.03 * SR)
            music[:, a - r : a] *= np.linspace(1, 0, r)
            music[:, a:z] *= 0.0

    total = int(TOTAL * SR)
    for buf in (music, sfx):
        buf[:] = softclip(buf / (np.max(np.abs(buf)) + 1e-9) * 1.1, 1.2)
        fade = int(1.5 * SR)
        buf[:, total - fade : total] *= np.linspace(1, 0, fade) ** 2
        buf[:, total:] = 0

    def write(path, buf, peak_db):
        b = buf[:, :total]
        b = b / (np.max(np.abs(b)) + 1e-9) * (10 ** (peak_db / 20))
        pcm = (np.clip(b.T, -1, 1) * 32767).astype("<i2")
        path.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        print("wrote", path.relative_to(PROJ), f"peak {peak_db} dBFS")

    write(PROJ / "public" / "music.wav", music, -1.5)
    write(PROJ / "public" / "sfx.wav", sfx, -3.0)

    for k in beats:
        beats[k].sort(key=lambda x: x["t"])
    out = {"bpm": BPM, "fps": TL["fps"], **beats}
    gen = PROJ / "lib" / "data.gen.ts"
    gen.parent.mkdir(exist_ok=True)
    gen.write_text(
        "// AUTO-GENERATED by music/synth_music.py from timeline.json — do not edit.\n"
        f"export const TIMELINE = {json.dumps(TL, ensure_ascii=False)} as const;\n"
        f"export const BEATS = {json.dumps(out, ensure_ascii=False)} as const;\n",
        encoding="utf-8",
    )
    print("wrote lib/data.gen.ts:", {k: len(v) for k, v in beats.items()})


if __name__ == "__main__":
    main()
