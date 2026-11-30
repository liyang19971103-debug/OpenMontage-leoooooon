"""Deterministic, beat-locked score + SFX for 《失眠的人都太想睡了》.

Everything is synthesized from code (numpy only) so the music grid is EXACTLY the
visual grid: 120 BPM, bar = 2 s = 60 frames @ 30 fps. Arrangement, sections and
SFX cue times come from ../timeline.json (the single source of truth).

Outputs
  public/music.wav   — score stem (ducked under VO inside Remotion)
  public/sfx.wav     — SFX stem (never ducked)
  lib/data.gen.ts    — timeline + kick / snare / accent times the visuals pulse to

Run:  python projects/insomnia-paradox/music/synth_music.py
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
STEP = BEAT / 4  # 16th note
DUR = TL["duration_s"] + 1.5  # tail, trimmed later
N = int(DUR * SR)
rng = np.random.default_rng(20261129)

music = np.zeros((2, N))
sfx = np.zeros((2, N))
duck_env = np.ones(N)  # sidechain envelope driven by kicks
beats = {"kick": [], "snare": [], "accent": [], "heart": []}


# ----------------------------------------------------------------- helpers
def t_axis(sec):
    return np.arange(int(sec * SR)) / SR


def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(round(start * SR))
    if i >= buf.shape[1] or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: buf.shape[1] - i]
    l = np.cos((pan + 1) * np.pi / 4)
    r = np.sin((pan + 1) * np.pi / 4)
    buf[0, i : i + len(sig)] += sig * gain * l * np.sqrt(2)
    buf[1, i : i + len(sig)] += sig * gain * r * np.sqrt(2)


def fft_filter(sig, lo=None, hi=None):
    """Brick-ish band filter with soft edges, in frequency domain."""
    n = len(sig)
    if n == 0:
        return sig
    S = np.fft.rfft(sig)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** 4)
    if hi:
        g *= 1 / (1 + (f / hi) ** 4)
    return np.fft.irfft(S * g, n)


def env_ad(n, a, d, curve=6.0):
    t = np.arange(n) / SR
    e = np.where(t < a, t / max(a, 1e-6), np.exp(-(t - a) / max(d, 1e-6) * curve / 6 * 6 / 6))
    return e


def expdecay(n, tau):
    return np.exp(-np.arange(n) / SR / tau)


def note(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def saw(freq, sec, detune=0.0, phase=0.0):
    t = t_axis(sec)
    ph = (freq * (1 + detune) * t + phase) % 1.0
    return 2 * ph - 1


def square(freq, sec, duty=0.5):
    t = t_axis(sec)
    return np.where((freq * t) % 1.0 < duty, 1.0, -1.0)


def sine(freq, sec, phase=0.0):
    return np.sin(2 * np.pi * freq * t_axis(sec) + phase)


def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


IR_CACHE = {}


def reverb(sig, decay=1.8, mix=0.3, lo=200, hi=7000):
    key = (decay, lo, hi)
    if key not in IR_CACHE:
        n = int(decay * SR)
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (decay / 6.9))
        ir = fft_filter(ir, lo, hi)
        ir /= np.sqrt(np.sum(ir**2)) + 1e-9
        IR_CACHE[key] = ir
    ir = IR_CACHE[key]
    out = np.zeros(len(sig) + len(ir) - 1)
    L = 1 << int(np.ceil(np.log2(len(out))))
    out = np.fft.irfft(np.fft.rfft(sig, L) * np.fft.rfft(ir, L), L)[: len(sig) + len(ir) - 1]
    dry = np.concatenate([sig, np.zeros(len(ir) - 1)])
    return dry * (1 - mix) + out * mix


# ----------------------------------------------------------------- voices
def kick(t, gain=1.0, punch=1.0):
    n = int(0.45 * SR)
    tt = np.arange(n) / SR
    f = 45 + 110 * punch * np.exp(-tt / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-tt / 0.22)
    click = rng.standard_normal(n) * np.exp(-tt / 0.003) * 0.25
    sig = softclip(body + click, 1.6)
    add(music, t, sig, 0.9 * gain)
    # sidechain dip
    i = int(t * SR)
    m = min(N - i, int(0.32 * SR))
    if m > 0:
        dip = 1 - 0.75 * gain * np.exp(-np.arange(m) / SR / 0.09)
        duck_env[i : i + m] = np.minimum(duck_env[i : i + m], dip)
    beats["kick"].append({"t": round(t, 4), "s": round(float(gain), 2)})


def heartbeat(t, gain=1.0):
    """Lub-dub: two soft round kicks."""
    for dt, g, p in ((0.0, 1.0, 0.6), (0.24, 0.62, 0.45)):
        n = int(0.35 * SR)
        tt = np.arange(n) / SR
        f = 40 + 60 * p * np.exp(-tt / 0.03)
        sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.16)
        add(music, t + dt, fft_filter(sig, None, 900), 0.85 * gain * g)
    beats["heart"].append({"t": round(t, 4), "s": round(float(gain), 2)})


def snare(t, gain=1.0, pan=0.0):
    n = int(0.3 * SR)
    tt = np.arange(n) / SR
    noise = fft_filter(rng.standard_normal(n), 1200, 9000) * np.exp(-tt / 0.07)
    tone = np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / 0.04) * 0.6
    sig = reverb(noise * 0.7 + tone, 0.9, 0.22)
    add(music, t, sig, 0.42 * gain, pan)
    beats["snare"].append({"t": round(t, 4), "s": round(float(gain), 2)})


def clap(t, gain=1.0):
    n = int(0.35 * SR)
    tt = np.arange(n) / SR
    base = fft_filter(rng.standard_normal(n), 900, 6000)
    e = np.zeros(n)
    for off in (0.0, 0.011, 0.022):
        k = int(off * SR)
        e[k:] += np.exp(-(tt[: n - k]) / (0.012 if off < 0.02 else 0.09))
    sig = reverb(base * e, 1.2, 0.3)
    add(music, t, sig, 0.38 * gain)
    beats["snare"].append({"t": round(t, 4), "s": round(float(gain), 2)})


def hat(t, gain=1.0, open_=False, pan=0.0):
    n = int((0.22 if open_ else 0.05) * SR)
    tt = np.arange(n) / SR
    sig = fft_filter(rng.standard_normal(n), 7000, 16000) * np.exp(-tt / (0.07 if open_ else 0.012))
    add(music, t, sig, 0.22 * gain, pan)


def sub(t, midi, sec, gain=1.0):
    n = int(sec * SR)
    s = sine(note(midi), sec) + 0.25 * sine(note(midi) * 2, sec)
    e = np.minimum(1, np.arange(n) / (0.005 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.02 * SR))
    add(music, t, s * e, 0.5 * gain)


def sawbass(t, midi, sec, gain=1.0, cutoff=900, drive=2.0):
    n = int(sec * SR)
    f = note(midi)
    s = saw(f, sec) + saw(f, sec, 0.007, 0.3) + 0.6 * square(f / 2, sec)
    s = fft_filter(s, 30, cutoff)
    e = np.minimum(1, np.arange(n) / (0.004 * SR)) * np.exp(-np.arange(n) / SR / (sec * 0.9))
    add(music, t, softclip(s * e * 0.5, drive), 0.32 * gain)


def pluck(t, midi, gain=1.0, pan=0.0, bright=5000):
    sec = 0.35
    n = int(sec * SR)
    f = note(midi)
    s = saw(f, sec) * 0.6 + square(f, sec, 0.3) * 0.4
    s = fft_filter(s, 150, bright) * expdecay(n, 0.09)
    add(music, t, s, 0.16 * gain, pan)


def pad(t, midis, sec, gain=1.0, cutoff=1800, attack=0.6, release=0.8):
    n = int(sec * SR)
    acc = np.zeros(n)
    for m in midis:
        for d in (-0.006, 0.0, 0.0065):
            acc += saw(note(m), sec, d, rng.random())
    acc = fft_filter(acc / (len(midis) * 3), 80, cutoff)
    k = np.arange(n) / SR
    e = np.minimum(1, k / attack) * np.minimum(1, (sec - k) / release)
    add(music, t, acc * np.clip(e, 0, 1), 0.35 * gain, -0.3)
    add(music, t + 0.013, acc * np.clip(e, 0, 1), 0.35 * gain, 0.3)


def tension_tone(t, sec, f0, f1, gain=1.0):
    n = int(sec * SR)
    f = np.linspace(f0, f1, n)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR)
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 6 * np.arange(n) / SR)
    e = np.minimum(1, np.arange(n) / (0.3 * SR)) * np.minimum(1, (n - np.arange(n)) / (0.1 * SR))
    add(music, t, s * trem * e, 0.06 * gain)


# --------------------------------------------------------------- sfx voices
def sfx_impact(t, soft=False):
    n = int(2.5 * SR)
    tt = np.arange(n) / SR
    boom = np.sin(2 * np.pi * np.cumsum(35 + 70 * np.exp(-tt / 0.08)) / SR) * np.exp(-tt / (0.9 if soft else 0.6))
    crack = fft_filter(rng.standard_normal(n), 300 if soft else 150, 6000 if soft else 11000) * np.exp(-tt / (0.25 if soft else 0.12))
    sig = reverb(boom * 0.9 + crack * (0.25 if soft else 0.55), 2.6, 0.35)
    add(sfx, t, softclip(sig, 1.3), 0.55 if soft else 0.85)
    beats["accent"].append({"t": t, "type": "impact_soft" if soft else "impact"})


def sfx_whoosh(t, sec=0.6, up=True):
    n = int(sec * SR)
    noise = rng.standard_normal(n)
    out = np.zeros(n)
    blocks = 24
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        p = b / blocks if up else 1 - b / blocks
        c = 400 + 7000 * p**2
        out[a:z] = fft_filter(noise[a:z], c * 0.5, c * 1.6)
    e = np.sin(np.pi * np.arange(n) / n) ** 2
    add(sfx, t - (sec * 0.7 if up else 0), out * e, 0.35)


def sfx_blip(t, f=1900, gain=1.0):
    sec = 0.07
    s = sine(f, sec) * expdecay(int(sec * SR), 0.02)
    add(sfx, t, s, 0.18 * gain, 0.2)


def sfx_decode(t, sec=1.6):
    k = 0
    tt = t
    while tt < t + sec:
        sfx_blip(tt, 1200 + 1800 * rng.random(), 0.55)
        tt += 0.045 + 0.03 * rng.random()
        k += 1


def sfx_stamp(t):
    n = int(0.5 * SR)
    tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * np.cumsum(60 + 120 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.1)
    click = fft_filter(rng.standard_normal(n), 2000, 12000) * np.exp(-tt / 0.006)
    add(sfx, t, reverb(thud + click * 0.6, 0.8, 0.2), 0.6)
    beats["accent"].append({"t": t, "type": "stamp"})


def sfx_glitch(t, sec=0.5):
    n = int(sec * SR)
    src = rng.standard_normal(int(0.03 * SR))
    src = np.round(src * 3) / 3  # crush
    out = np.zeros(n)
    i = 0
    while i < n:
        seg = int(SR * (0.012 + 0.03 * rng.random()))
        chunk = np.resize(src * (0.4 + rng.random()), seg)
        if rng.random() < 0.5:
            chunk = np.sign(np.sin(2 * np.pi * (200 + 2000 * rng.random()) * np.arange(seg) / SR)) * 0.5
        out[i : i + seg] = chunk[: max(0, min(seg, n - i))]
        i += seg + int(SR * 0.008 * rng.random())
    add(sfx, t, fft_filter(out, 150, 9000), 0.22, rng.uniform(-0.5, 0.5))
    beats["accent"].append({"t": t, "type": "glitch"})


def sfx_alarm(t):
    for k in range(2):
        add(sfx, t + k * 0.25, square(880 if k == 0 else 660, 0.18) * expdecay(int(0.18 * SR), 0.12) * 0.5, 0.12)


def sfx_lock(t):
    for dt in (0.0, 0.09):
        n = int(0.12 * SR)
        s = (sine(3200, 0.12) + sine(5100, 0.12) * 0.5) * expdecay(n, 0.01)
        add(sfx, t + dt, s, 0.22)
    beats["accent"].append({"t": t, "type": "lock"})


def sfx_riser(t, sec=2.0):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    f = 200 * (8 ** (tt / sec))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    noise = np.zeros(n)
    raw = rng.standard_normal(n)
    blocks = 32
    for b in range(blocks):
        a, z = b * n // blocks, (b + 1) * n // blocks
        c = 500 + 9000 * (b / blocks) ** 2
        noise[a:z] = fft_filter(raw[a:z], c * 0.6, c * 1.5)
    e = (tt / sec) ** 2
    add(sfx, t, (tone + noise) * e, 0.4)


def sfx_strike(t):
    sfx_whoosh(t + 0.25, 0.35)
    n = int(0.25 * SR)
    s = fft_filter(rng.standard_normal(n), 1500, 7000) * expdecay(n, 0.05)
    add(sfx, t, s, 0.35, 0.3)


def sfx_delete(t):
    n = int(0.45 * SR)
    tt = np.arange(n) / SR
    f = 1800 * np.exp(-tt / 0.15) + 200
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * expdecay(n, 0.15) * 0.4
    add(sfx, t, fft_filter(s, 200, 6000), 0.25)
    sfx_whoosh(t + 0.4, 0.5)
    beats["accent"].append({"t": t, "type": "delete"})


def sfx_downlifter(t, sec=1.8):
    sfx_whoosh(t, sec, up=False)
    n = int(sec * SR)
    tt = np.arange(n) / SR
    f = 900 * (0.12 ** (tt / sec))
    add(sfx, t, np.sin(2 * np.pi * np.cumsum(f) / SR) * (1 - tt / sec) * 0.25, 0.4)


def sfx_shimmer(t, sec=3.5):
    n = int(sec * SR)
    acc = np.zeros(n)
    for m in (86, 90, 93, 98):  # D major high
        acc += sine(note(m), sec, rng.random() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (0.7 + rng.random()) * np.arange(n) / SR))
    e = np.minimum(1, np.arange(n) / (0.4 * SR)) * np.exp(-np.arange(n) / SR / 1.6)
    add(sfx, t, reverb(acc * e / 4, 3.0, 0.5), 0.22)


def sfx_press(t):
    n = int(0.12 * SR)
    tt = np.arange(n) / SR
    click = fft_filter(rng.standard_normal(n), 2500, 9000) * np.exp(-tt / 0.004)
    thump = np.sin(2 * np.pi * np.cumsum(90 + 140 * np.exp(-tt / 0.01)) / SR) * np.exp(-tt / 0.035)
    add(sfx, t, click * 0.5 + thump * 0.8, 0.5, 0.15)
    beats["accent"].append({"t": t, "type": "press"})


def sfx_scribble(t, sec=0.45):
    n = int(sec * SR)
    tt = np.arange(n) / SR
    raw = fft_filter(rng.standard_normal(n), 1800, 7000)
    jitter = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 13 * tt + 3 * np.sin(2 * np.pi * 3.1 * tt)))
    e = np.sin(np.pi * tt / sec) ** 0.6
    add(sfx, t, raw * jitter * e, 0.16, -0.2)


def sfx_clunk(t, soft=False):
    n = int(1.2 * SR)
    tt = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(55 + 90 * np.exp(-tt / 0.02)) / SR) * np.exp(-tt / 0.18)
    metal = (np.sin(2 * np.pi * 1850 * tt) + 0.6 * np.sin(2 * np.pi * 2730 * tt)) * np.exp(-tt / 0.05)
    click = fft_filter(rng.standard_normal(n), 3000, 12000) * np.exp(-tt / 0.003)
    sig = reverb(body + metal * 0.25 + click * 0.5, 0.9, 0.18)
    add(sfx, t, softclip(sig, 1.4), 0.4 if soft else 0.85)
    beats["accent"].append({"t": t, "type": "clunk_soft" if soft else "clunk"})


def sfx_scratch(t, sec=0.42):
    """Vinyl record scratch: a buzzy saw whose pitch is dragged back and forth, plus noise."""
    n = int(sec * SR)
    tt = np.arange(n) / SR
    drag = np.where(tt < sec * 0.45, 1 - tt / (sec * 0.45), (tt - sec * 0.45) / (sec * 0.55))
    f = 180 + 1400 * drag ** 1.5
    ph = np.cumsum(f) / SR
    saw_ = 2 * (ph % 1.0) - 1
    noise = fft_filter(rng.standard_normal(n), 800, 6000) * 0.5
    e = np.minimum(1, tt / 0.01) * np.exp(-tt / 0.25)
    add(sfx, t, softclip((saw_ * 0.6 + noise) * e, 2.0), 0.5)
    beats["accent"].append({"t": t, "type": "scratch"})


def sfx_switch(t):
    """Light switch: a crisp double click."""
    for dt, g in ((0.0, 1.0), (0.018, 0.6)):
        n = int(0.05 * SR)
        sig = fft_filter(rng.standard_normal(n), 2500, 12000) * np.exp(-np.arange(n) / SR / 0.003)
        add(sfx, t + dt, sig, 0.55 * g, 0.2)
    beats["accent"].append({"t": t, "type": "switch"})


def sfx_flop(t):
    """Body dropping onto a soft bed: a padded low thud + fabric rustle."""
    n = int(0.6 * SR)
    tt = np.arange(n) / SR
    thud = np.sin(2 * np.pi * np.cumsum(70 + 50 * np.exp(-tt / 0.03)) / SR) * np.exp(-tt / 0.09)
    rustle = fft_filter(rng.standard_normal(n), 900, 5000) * np.exp(-tt / 0.18) * 0.25
    add(sfx, t, fft_filter(thud, None, 600) + rustle, 0.7)
    beats["accent"].append({"t": t, "type": "flop"})


SFX = {
    "switch": sfx_switch,
    "flop": sfx_flop,
    "scratch": lambda t: sfx_scratch(t),
    "press": sfx_press,
    "scribble": lambda t: sfx_scribble(t),
    "clunk": lambda t: sfx_clunk(t),
    "clunk_soft": lambda t: sfx_clunk(t, True),
    "impact": lambda t: sfx_impact(t),
    "impact_soft": lambda t: sfx_impact(t, True),
    "whoosh": lambda t: sfx_whoosh(t),
    "blip": lambda t: sfx_blip(t),
    "decode": lambda t: sfx_decode(t),
    "stamp": sfx_stamp,
    "glitch": lambda t: sfx_glitch(t),
    "alarm": sfx_alarm,
    "lock": sfx_lock,
    "riser": lambda t: sfx_riser(t, 1.5),
    "cut": lambda t: None,
    "strike": sfx_strike,
    "delete": sfx_delete,
    "reverse": lambda t: sfx_downlifter(t),
    "shimmer": lambda t: sfx_shimmer(t),
}

# ----------------------------------------------------------------- harmony
# D minor: Dm  Bb  F  C   (i VI III VII), one chord per bar
PROG = [
    (50, [62, 65, 69]),  # D2 bass, Dm
    (46, [58, 62, 65]),  # Bb
    (53, [57, 60, 65]),  # F
    (48, [55, 60, 64]),  # C
]
ARP = [0, 1, 2, 1, 2, 0, 1, 2]


def chord_at(t):
    return PROG[int(t // (4 * BEAT)) % 4]


def bars(start, end):
    b = start
    while b < end - 1e-6:
        yield b
        b += 4 * BEAT


# ----------------------------------------------------------------- grooves
def tick(t, gain=1.0):
    n = int(0.03 * SR)
    sig = fft_filter(rng.standard_normal(n), 3500, 14000) * np.exp(-np.arange(n) / SR / 0.004)
    sig += sine(2600, 0.03)[:n] * np.exp(-np.arange(n) / SR / 0.006) * 0.4
    add(music, t, sig, 0.3 * gain, 0.25)


def g_lullaby(s, e):
    """Hook: a soft, sinking lullaby while the sleeper lies down (0–3 s), dead silence
    3.0–3.5, then the hit at 3.5 when the eyes snap open, and a racing heart to the end."""
    pad(s, [62, 65, 69], 3.0, 0.75, cutoff=1100, attack=0.15, release=0.6)
    for k, m in enumerate([81, 77, 74, 69, 65]):
        pluck(s + 0.25 + k * 0.5, m, 0.45 - 0.05 * k, pan=(-0.3 + 0.15 * k), bright=2200)
    hit = s + 3.5
    kick(hit, 1.2)
    sub(hit, 38, e - hit - 0.02, 0.9)
    for k in range(int((e - hit - 0.4) / 0.5)):
        heartbeat(hit + 0.4 + k * 0.5, 0.8)
    tension_tone(hit, e - hit, note(81), note(86), 1.3)


def g_tick(s, e):
    """Hook: a clock that speeds up (quarters -> 8ths -> 16ths) until the first hit at +3.0 s."""
    hit = s + 3.0
    t = s
    while t < hit - 1e-6:
        step = BEAT if t < s + 1.0 else (BEAT / 2 if t < s + 2.0 else STEP)
        tick(t, 0.5 + 0.5 * (t - s) / 3.0)
        t += step
    kick(hit, 1.1)
    sub(hit, 38, e - hit - 0.02, 0.9)
    b = hit + BEAT
    while b < e - 1e-6:
        kick(b, 0.75)
        for k in range(4):
            hat(b + k * STEP, 0.35)
        b += BEAT
    tension_tone(hit, e - hit, note(81), note(85), 1.2)


def g_night(s, e):
    """Behaviour montage: one 4 s segment per behaviour; each segment a little busier
    (a night that keeps getting more restless)."""
    seg = 4 * BEAT * 2  # 4 s
    i = 0
    t0 = s
    while t0 < e - 1e-6:
        for b in bars(t0, min(t0 + seg, e)):
            root, ch = chord_at(b)
            pad(b, ch, 4 * BEAT, 0.55 + 0.05 * i, cutoff=900 + 250 * i, attack=0.3, release=0.3)
            sub(b, root - 12, 4 * BEAT - 0.02, 0.45 + 0.05 * i)
            for q in range(4):
                tick(b + q * BEAT, 0.35 + 0.08 * i)
                if i >= 2:
                    hat(b + q * BEAT + 2 * STEP, 0.4 + 0.1 * i)
                if i >= 3:
                    kick(b + q * BEAT, 0.5 + 0.1 * (i - 3))
            dens = 4 if i < 2 else (8 if i < 4 else 16)
            for k in range(dens):
                st = k * (16 // dens)
                pluck(b + st * STEP, ch[ARP[k % 8]] + 12, 0.35 + 0.08 * i, pan=(-0.4 if k % 2 else 0.4), bright=2000 + 700 * i)
        t0 += seg
        i += 1


def g_void(s, e):
    """Reveal: everything drops out — just a low drone, then a soft swell on the punchline."""
    n = int((e - s) * SR)
    k = np.arange(n) / SR
    drone = sine(note(38), e - s) * 0.6 + sine(note(45), e - s) * 0.25
    env = np.minimum(1, k / 0.8) * np.minimum(1, (e - s - k) / 0.6)
    add(music, s, drone * env, 0.25)
    pad(s + 3.4, [62, 65, 69], e - s - 3.4, 0.6, cutoff=1200, attack=0.4, release=0.8)


def g_still(s, e):
    """Live breath test: near silence so the viewer can actually try. Soft pad + slow heartbeat."""
    for b in bars(s, e):
        root, ch = chord_at(b)
        pad(b, ch, 4 * BEAT + 0.05, 0.4, cutoff=650, attack=1.0, release=1.0)
        heartbeat(b, 0.3)
    sub(s, 38, e - s, 0.18)


def g_freeze(s, e):
    """Meme freeze-frame: the music just stops (the scratch SFX carries the moment)."""
    return


def g_tense(s, e):
    for b in bars(s, e):
        kick(b, 0.9)
        kick(b + 2 * BEAT, 0.7)
        for k in range(16):
            hat(b + k * STEP, 0.35 + 0.25 * (k % 4 == 0))
        sub(b, 38, 4 * BEAT - 0.02, 0.8)
    tension_tone(s, e - s, note(81), note(84), 1.0)


def g_drive(s, e, cutoff=2600, snares=False, arp_density=2):
    for b in bars(s, e):
        root, ch = chord_at(b)
        for q in range(4):
            kick(b + q * BEAT, 1.0 if q == 0 else 0.85)
            hat(b + q * BEAT + 2 * STEP, 0.8, open_=True, pan=0.2)
            if snares and q in (1, 3):
                snare(b + q * BEAT, 0.9)
        for k in range(8):
            sub(b + k * 2 * STEP, root - 12, 2 * STEP - 0.01, 0.75)
        for k in range(16 if arp_density == 2 else 8):
            step = k if arp_density == 2 else 2 * k
            m = ch[ARP[k % 8]] + (12 if k % 4 == 3 else 0)
            pluck(b + step * STEP, m, 0.9 if step % 4 == 0 else 0.6, pan=(-0.4 if k % 2 else 0.4), bright=cutoff)
        pad(b, ch, 4 * BEAT, 0.5, cutoff=900, attack=0.3, release=0.3)


def g_climb(s, e):
    g_drive(s, e, cutoff=4200, snares=True)
    tension_tone(s, e - s, note(76), note(88), 1.6)


def g_heartbeat(s, e):
    for b in bars(s, e):
        root, ch = chord_at(b)
        heartbeat(b, 1.0)
        heartbeat(b + 2 * BEAT, 0.8)
        pad(b, ch, 4 * BEAT + 0.05, 0.9, cutoff=1400, attack=0.5, release=0.5)
        for k in range(4):
            pluck(b + k * BEAT + STEP * 2, ch[k % 3] + 12, 0.5, pan=(-0.5 + k * 0.33), bright=2200)
        hat(b + BEAT, 0.3)
        hat(b + 3 * BEAT, 0.3)
        sub(b, root - 12, 4 * BEAT - 0.02, 0.5)


def g_build(s, e):
    last_bar = e - 4 * BEAT
    g_drive(s, last_bar, cutoff=3800, snares=True)
    # final bar: snare roll accelerating + kicks 8ths
    b = last_bar
    root, ch = chord_at(b)
    for k in range(8):
        kick(b + k * 2 * STEP, 0.7)
    for k in range(16):
        snare(b + k * STEP, 0.35 + 0.6 * k / 16)
    for k in range(16):
        pluck(b + k * STEP, ch[k % 3] + 12 + (k // 4), 0.7, bright=6000)
    pad(b, ch, 4 * BEAT, 0.6, cutoff=3000, attack=1.5, release=0.1)


def g_distort(s, e):
    for b in bars(s, e):
        root, ch = chord_at(b)
        for q in range(4):
            kick(b + q * BEAT, 1.0)
            hat(b + q * BEAT + 2 * STEP, 0.7, open_=True)
        for k in range(8):
            sawbass(b + k * 2 * STEP, root - 12 + (1 if k == 7 else 0), 2 * STEP, 0.9, cutoff=1400, drive=4.0)
        snare(b + BEAT, 0.8)
        snare(b + 3 * BEAT, 0.8)
    tension_tone(s, e - s, note(84), note(79), 1.4)


def g_riser(s, e):
    # riser bar: kicks in 8ths then 16ths + snare roll; the hard cut comes from the "cut" cue
    for k in range(4):  # 34.0–35.0: 8th kicks
        kick(s + k * 2 * STEP, 0.6 + 0.08 * k)
    for k in range(4):  # 35.0–35.5: 16th kicks
        kick(s + 2 * BEAT + k * STEP, 0.9)
    for k in range(12):  # 34.0–35.5: rising snare roll
        snare(s + k * STEP, 0.25 + 0.06 * k)
    tension_tone(s, 1.5, note(79), note(91), 1.8)


def g_drop(s, e):
    for b in bars(s, e):
        root, ch = chord_at(b)
        for q in range(4):
            kick(b + q * BEAT, 1.1)
            if q in (1, 3):
                clap(b + q * BEAT, 1.0)
        for k in range(16):
            hat(b + k * STEP, 0.55 if k % 2 else 0.35, open_=(k % 4 == 2), pan=0.25 * np.sin(k))
        for k in range(4):
            sawbass(b + k * BEAT + 2 * STEP, root - 12, 2 * STEP, 1.1, cutoff=2200, drive=3.0)
            sub(b + k * BEAT, root - 24 + 12, BEAT - 0.01, 0.8)
        for k in range(16):
            m = ch[ARP[k % 8]] + 12
            pluck(b + k * STEP, m, 0.8, pan=(-0.5 if k % 2 else 0.5), bright=7000)
        pad(b, ch, 4 * BEAT, 0.7, cutoff=2500, attack=0.05, release=0.2)


def g_breakdown(s, e):
    # drums vanish; heart slows to one lub-dub per bar; pad opens slowly
    for i, b in enumerate(bars(s, e)):
        root, ch = chord_at(b)
        heartbeat(b, 0.55)
        pad(b, ch, 4 * BEAT + 0.4, 0.95, cutoff=700 + 300 * i, attack=1.0, release=1.0)
        sub(b, root - 12, 4 * BEAT - 0.02, 0.35)
        pluck(b + 2 * BEAT, ch[2] + 12, 0.35, bright=1600)


def g_light(s, e):
    for b in bars(s, e):
        root, ch = chord_at(b)
        kick(b, 0.65)
        kick(b + 2 * BEAT, 0.55)
        for q in range(4):
            hat(b + q * BEAT + 2 * STEP, 0.45)
        for k in range(8):
            pluck(b + k * 2 * STEP, ch[ARP[k]] + 12, 0.55, pan=(-0.3 if k % 2 else 0.3), bright=3500)
        pad(b, ch, 4 * BEAT, 0.6, cutoff=1500, attack=0.2, release=0.3)
        sub(b, root - 12, 4 * BEAT - 0.02, 0.5)


def g_resolve(s, e):
    # Picardy resolution: D major — "letting go" lands bright, not sad
    dmaj = [62, 66, 69, 74]
    pad(s, dmaj, e - s + 1.4, 1.2, cutoff=2400, attack=0.05, release=3.2)
    sub(s, 38, 3.0, 0.6)
    for k, m in enumerate([74, 78, 81, 86, 81, 78]):
        pluck(s + 0.5 + k * BEAT, m, 0.5 - 0.06 * k, pan=(-0.4 + 0.16 * k), bright=4000)
    beats["heart"].append({"t": s, "s": 0.4})


GROOVES = {
    "lullaby": g_lullaby,
    "tick": g_tick,
    "freeze": g_freeze,
    "night": g_night,
    "void": g_void,
    "still": g_still,
    "tense": g_tense,
    "drive": g_drive,
    "climb": g_climb,
    "heartbeat": g_heartbeat,
    "build": g_build,
    "distort": g_distort,
    "riser": g_riser,
    "drop": g_drop,
    "breakdown": g_breakdown,
    "light": g_light,
    "resolve": g_resolve,
}


def main():
    for sec in TL["sections"]:
        GROOVES[sec["groove"]](float(sec["start"]), float(sec["end"]))
    for cue in TL["sfx"]:
        SFX[cue["type"]](float(cue["t"]))

    # sidechain the whole music bed lightly (kicks themselves are already in it;
    # the dip mostly shapes pads/bass for the pumping feel)
    global music
    music *= 0.55 + 0.45 * duck_env

    # hard gate on every "cut" cue: [t, t+0.5) silent (10 ms ramp in) — the blackout before the drop
    for cue in [c for c in TL["sfx"] if c["type"] == "cut"]:
        a, z = int(cue["t"] * SR), int((cue["t"] + 0.5) * SR)
        ramp = int(0.01 * SR)
        music[:, a - ramp : a] *= np.linspace(1, 0, ramp)
        music[:, a:z] = 0

    # master: gentle bus glue + fade
    total = int(TL["duration_s"] * SR)
    for buf in (music, sfx):
        buf[:] = softclip(buf, 1.15)
        fade = int(1.2 * SR)
        buf[:, total - fade : total] *= np.linspace(1, 0, fade) ** 2
        buf[:, total:] = 0

    def write(path, buf, peak_db):
        b = buf[:, :total]
        pk = np.max(np.abs(b)) + 1e-9
        b = b / pk * (10 ** (peak_db / 20))
        pcm = (np.clip(b.T, -1, 1) * 32767).astype("<i2")
        path.parent.mkdir(parents=True, exist_ok=True)
        with wave.open(str(path), "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
        print("wrote", path, f"peak {peak_db} dBFS")

    write(PROJ / "public" / "music.wav", music, -1.5)
    write(PROJ / "public" / "sfx.wav", sfx, -3.0)

    for k in beats:
        beats[k].sort(key=lambda x: x["t"])
    out = {"bpm": BPM, "fps": TL["fps"], **beats}
    # The atelier stager only copies .ts/.tsx, so timing data ships as a TS module.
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
