"""Deterministic, beat-locked score + SFX for 《巴菲特刚走两天，比特币跌穿天际》.

numpy only. 120 BPM dark trap / electronic in F minor: 808 kick + gliding sub,
tight clap, 16th hats with 32nd rolls, detuned saw "alarm" stabs, cold square
arps for the quantum sections, a full drop when the leverage blows up.
Arrangement and SFX cue times come from ../timeline.json (built from the
narration word timestamps), so music, words and picture share one clock.

Outputs
  public/music.wav   score stem (ducked under VO inside Remotion)
  public/sfx.wav     SFX stem (never ducked)
  lib/data.gen.ts    timeline + kick / snare / accent times the visuals pulse to

Run:  python projects/btc-quantum-crash/music/synth_music.py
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
TOTAL = TL["duration_s"]
N = int((TOTAL + 3.0) * SR)
rng = np.random.default_rng(20261204)

dry = np.zeros((2, N))
send = np.zeros((2, N))
fx = np.zeros((2, N))
fx_send = np.zeros((2, N))
side = np.ones(N)
lp_mask = np.ones(N)  # 1 = open, <1 = low-passed (the "filter" section)
beats = {"kick": [], "snare": [], "accent": []}


# ───────────────────────────────────────────────────────────── helpers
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


def play(start, sig, gain=1.0, pan=0.0, wet=0.2, bus="music"):
    d, s_ = (dry, send) if bus == "music" else (fx, fx_send)
    add(d, start, sig, gain * (1 - wet * 0.5), pan)
    if wet > 0:
        add(s_, start, sig, gain * wet, pan)


def sfx(start, sig, gain=1.0, pan=0.0, wet=0.15):
    play(start, sig, gain, pan, wet, bus="fx")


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


def tt_(sec):
    return np.arange(int(sec * SR)) / SR


def env_exp(n, tau, a=0.002):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / tau)


def softclip(x, drive=1.0):
    return np.tanh(x * drive) / np.tanh(drive)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


def saw(f, t, det=(-0.11, 0.0, 0.12), cents=True):
    out = np.zeros_like(t)
    for d in det:
        ff = f * (2 ** (d / 12)) if cents else f + d
        ph = (ff * t + rng.random()) % 1
        out += 2 * ph - 1
    return out / len(det)


def reverb_buf(buf, decay=2.2, lo=200, hi=7000):
    n = int(decay * SR)
    out = np.zeros_like(buf)
    for ch in range(2):
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (decay / 6.9))
        ir = bandpass(ir, lo, hi)
        ir[: int(0.015 * SR)] = 0
        ir /= np.sqrt(np.sum(ir**2)) + 1e-9
        L = 1 << int(np.ceil(np.log2(buf.shape[1] + n)))
        out[ch] = np.fft.irfft(np.fft.rfft(buf[ch], L) * np.fft.rfft(ir, L), L)[: buf.shape[1]]
    return out


# ───────────────────────────────────────────────────────────── harmony
# F minor. One chord per bar: Fm – Db – Bbm – C (the C major keeps it tense).
PROG = [(53, [65, 68, 72]), (49, [61, 65, 68]), (46, [58, 61, 65]), (48, [60, 64, 67])]


def chord_at(t):
    return PROG[int(t // BAR) % len(PROG)]


def beat_times(s, e, step=1.0):
    k0 = int(np.ceil(s / (BEAT * step) - 1e-6))
    out = []
    k = k0
    while k * BEAT * step < e - 1e-6:
        out.append(k * BEAT * step)
        k += 1
    return out


# ───────────────────────────────────────────────────────────── instruments
def kick(t, gain=1.0, mark=True):
    n = int(0.45 * SR)
    t_ = np.arange(n) / SR
    f = 44 + 140 * np.exp(-t_ / 0.022)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ / 0.2)
    click = bandpass(noise(0.005), 2000, 8000) * 0.35
    sig[: len(click)] += click
    play(t, softclip(sig, 2.2) * 0.8 * gain, 1.0, 0.0, 0.0)
    i, w = int(t * SR), int(0.2 * SR)
    if 0 <= i < N - w:
        side[i : i + w] = np.minimum(side[i : i + w], 1 - 0.55 * gain * np.exp(-np.arange(w) / SR / 0.08))
    if mark:
        beats["kick"].append({"t": round(t, 4), "s": round(min(1.0, gain), 2)})


def clap(t, gain=1.0, mark=True):
    n = int(0.3 * SR)
    t_ = np.arange(n) / SR
    body = bandpass(noise(0.3), 900, 5200)
    env = np.zeros(n)
    for k, o in enumerate((0.0, 0.009, 0.018, 0.027)):
        i = int(o * SR)
        env[i:] += np.exp(-(t_[: n - i]) / (0.011 if k < 3 else 0.13)) * (0.7 if k < 3 else 1.0)
    tone = np.sin(2 * np.pi * 190 * t_) * np.exp(-t_ / 0.04) * 0.4
    play(t, (body * env + tone) * 0.33 * gain, 1.0, 0.0, 0.22)
    if mark:
        beats["snare"].append({"t": round(t, 4), "s": round(min(1.0, gain), 2)})


def hat(t, gain=1.0, open_=False, pan=0.2):
    sec = 0.22 if open_ else 0.045
    sig = bandpass(noise(sec), 7000, None) * env_exp(int(sec * SR), sec / 3)
    play(t, sig * 0.12 * gain, 1.0, pan, 0.05)


def sub(t, midi, sec, gain=1.0, glide_from=None):
    n = int((sec + 0.05) * SR)
    t_ = np.arange(n) / SR
    f0 = mtof(midi)
    if glide_from is not None:
        f = mtof(glide_from) + (f0 - mtof(glide_from)) * np.minimum(1, t_ / 0.09)
    else:
        f = np.full(n, f0)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR)
    env = np.minimum(1, t_ / 0.004) * np.where(t_ > sec - 0.04, np.exp(-(t_ - sec + 0.04) / 0.02), 1) * (0.75 + 0.25 * np.exp(-t_ / 0.4))
    play(t, softclip(sig * env * 1.4, 1.8) * 0.42 * gain, 1.0, 0.0, 0.0)


def stab(t, notes, sec=0.32, gain=1.0, cutoff=3800, wet=0.3):
    t_ = tt_(sec + 0.2)
    sig = sum(saw(mtof(m), t_) for m in notes) / len(notes)
    sig = bandpass(sig, 150, cutoff, 2)
    env = np.minimum(1, t_ / 0.004) * np.exp(-t_ / (sec * 0.5))
    play(t, sig * env * 0.22 * gain, 1.0, 0.0, wet)


def pluck(t, m, gain=1.0, pan=0.0, sec=0.25, wet=0.35):
    t_ = tt_(sec + 0.3)
    f = mtof(m)
    sq = np.sign(np.sin(2 * np.pi * f * t_)) * 0.6 + np.sin(2 * np.pi * 2 * f * t_) * 0.3
    sig = bandpass(sq, 300, 2600 + 3000 * np.exp(-0), 2) * np.exp(-t_ / (sec * 0.45))
    play(t, sig * 0.08 * gain, 1.0, pan, wet)


def pad(t, notes, sec, gain=1.0, cutoff=1500, attack=0.6):
    t_ = tt_(sec + 1.0)
    sig = sum(saw(mtof(m), t_, det=(-0.08, 0.0, 0.09)) for m in notes)
    sig = bandpass(sig, 120, cutoff, 2)
    env = np.minimum(1, t_ / attack) * np.where(t_ > sec, np.exp(-(t_ - sec) / 0.5), 1)
    play(t, sig * env * 0.03 * gain, 1.0, 0.0, 0.6)


def drone(s, e, midi=29, gain=1.0):
    t_ = tt_(e - s + 0.5)
    f = mtof(midi)
    sig = np.sin(2 * np.pi * f * t_) + 0.4 * saw(f * 2, t_)
    sig = bandpass(sig, None, 300, 2)
    env = np.minimum(1, t_ / 0.3) * np.where(t_ > e - s, np.exp(-(t_ - (e - s)) / 0.2), 1)
    play(s, sig * env * 0.18 * gain, 1.0, 0.0, 0.2)


# ───────────────────────────────────────────────────────────── grooves
def drums(s, e, kick_pat=(0, 1.5, 2.75), clap_pat=(1, 3), hats=16, kg=1.0, cg=1.0, hg=1.0, roll=True):
    for bt in beat_times(s, e, 4):
        for k in kick_pat:
            if s <= bt + k * BEAT < e - 0.01:
                kick(bt + k * BEAT, kg * (1.0 if k == 0 else 0.85))
        for c in clap_pat:
            if s <= bt + c * BEAT < e - 0.01:
                clap(bt + c * BEAT, cg)
        if hats:
            step = 4 / hats
            for i in range(hats):
                x = bt + i * step * BEAT
                if s <= x < e - 0.01:
                    hat(x, hg * (1.0 if i % 2 == 0 else 0.6), pan=0.25 if i % 2 else -0.15)
            if roll:  # 32nd roll leading into the next bar
                for i in range(6):
                    x = bt + (3.25 + i * 0.125) * BEAT
                    if s <= x < e - 0.01:
                        hat(x, hg * (0.45 + 0.1 * i), pan=0.3)


def bassline(s, e, gain=1.0, pat=((0, 1.4), (1.5, 0.9), (2.75, 1.2))):
    prev = None
    for bt in beat_times(s, e, 4):
        root = chord_at(bt + 0.01)[0] - 12
        for o, d in pat:
            x = bt + o * BEAT
            if s <= x < e - 0.05:
                sub(x, root, min(d * BEAT, e - x - 0.02), gain, glide_from=prev)
                prev = root


def alarm_line(s, e, gain=1.0):
    for bt in beat_times(s, e, 2):
        _, notes = chord_at(bt + 0.01)
        stab(bt, [n + 12 for n in notes], 0.28, gain)
        if bt + BEAT * 0.75 < e:
            stab(bt + BEAT * 0.75, [n + 12 for n in notes], 0.18, gain * 0.6)


def arp(s, e, gain=1.0, step=0.25):
    i = 0
    for x in beat_times(s, e, step):
        _, notes = chord_at(x + 0.01)
        seq = [notes[0] + 12, notes[1] + 12, notes[2] + 12, notes[1] + 24]
        pluck(x, seq[i % 4], gain * (1.0 if i % 4 == 0 else 0.7), pan=0.35 * np.sin(i * 0.8))
        i += 1


def g_drop(s, e):
    drums(s, e)
    bassline(s, e)
    alarm_line(s, e, 0.8)
    beats["accent"].append({"t": round(s, 3), "type": "drop"})


def g_void(s, e):
    drone(s, e, 29, 1.0)
    for x in beat_times(s, e, 0.5):
        if rng.random() < 0.35:
            pluck(x, 84 + int(rng.integers(0, 5)) * 3, 0.5, pan=float(rng.uniform(-0.6, 0.6)), sec=0.08, wet=0.6)


def g_tick(s, e):
    drums(s, e, kick_pat=(0, 2.5), clap_pat=(2,), hats=8, kg=0.8, cg=0.7, hg=0.7, roll=False)
    bassline(s, e, 0.7, pat=((0, 2.4), (2.5, 1.4)))
    arp(s, e, 0.9)


def g_alarm(s, e):
    drums(s, e, hats=16, kg=0.95)
    bassline(s, e, 0.9)
    alarm_line(s, e, 1.0)
    # two-tone siren under it
    t_ = tt_(e - s)
    f = 740 + 180 * np.sign(np.sin(2 * np.pi * 1.0 * t_))
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.05 * np.minimum(1, t_ / 0.3)
    play(s, bandpass(sig, 400, 3000), 1.0, 0.0, 0.3)


def g_tension(s, e):
    drone(s, e, 29, 0.9)
    for x in beat_times(s, e, 0.5):
        hat(x, 0.5)
    for x in beat_times(s, e, 1):
        kick(x, 0.5, mark=True)
    pad(s, [65, 68, 72, 77], e - s, 0.8, 1200, 1.2)


def g_fuse(s, e):
    # build: kicks double up, snare roll accelerates, rising filtered noise
    dur = e - s
    for x in beat_times(s, e, 1):
        kick(x, 0.75)
    k = 0.0
    x = s
    while x < e - 0.02:
        p = (x - s) / max(dur, 1e-6)
        clap(x, 0.35 + 0.6 * p, mark=p > 0.5)
        step = BEAT * (1.0 if p < 0.4 else 0.5 if p < 0.75 else 0.25)
        x += step
    t_ = tt_(dur)
    nz = noise(dur) * (t_ / dur) ** 2
    play(s, bandpass(nz, 800, 9000) * 0.12, 1.0, 0.0, 0.3)
    pad(s, [65, 68, 72], dur, 0.9, 2200, 0.5)
    bassline(s, e, 0.6, pat=((0, 3.8),))


def g_filter(s, e):
    drums(s, e, kick_pat=(0, 2.5), clap_pat=(1, 3), hats=8, kg=0.75, cg=0.6, hg=0.5, roll=False)
    bassline(s, e, 0.75, pat=((0, 1.4), (2.5, 1.4)))
    for bt in beat_times(s, e, 4):
        _, notes = chord_at(bt + 0.01)
        pad(bt, notes + [notes[0] + 12], BAR, 0.9, 1300, 0.3)
    a, z = int(s * SR), int(e * SR)
    lp_mask[a:z] = 0.0


def g_break(s, e):
    _, notes = chord_at(s + 0.01)
    pad(s, notes, e - s, 1.0, 1800, 0.05)
    drone(s, e, 29, 0.8)


def g_groove(s, e):
    drums(s, e, hats=16, kg=1.0, cg=0.9)
    bassline(s, e, 0.9)
    arp(s, e, 0.55, step=0.5)


def g_pad(s, e):
    for bt in beat_times(s, e, 4):
        _, notes = chord_at(bt + 0.01)
        pad(bt, notes + [notes[0] + 12], BAR, 1.1, 1600, 0.4)
    for x in beat_times(s, e, 1):
        hat(x, 0.35)


def g_outro(s, e):
    end = e - 1.2
    drums(s, end, kick_pat=(0, 2.5), clap_pat=(1, 3), hats=8, kg=0.85, cg=0.7, hg=0.6, roll=False)
    bassline(s, end, 0.75, pat=((0, 1.4), (2.5, 1.4)))
    arp(s, end, 0.7, step=0.5)


GROOVES = {"drop": g_drop, "void": g_void, "tick": g_tick, "alarm": g_alarm, "tension": g_tension, "fuse": g_fuse,
           "filter": g_filter, "break": g_break, "groove": g_groove, "pad": g_pad, "outro": g_outro}


# ───────────────────────────────────────────────────────────── SFX
def s_impact(t, g=1.0):
    t_ = tt_(1.6)
    f = 32 + 60 * np.exp(-t_ / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ / 0.5)
    crack = bandpass(noise(1.6), 200, 6000) * np.exp(-t_ / 0.12) * 0.6
    sfx(t, softclip((boom + crack) * 1.2, 1.5) * 0.8 * g, wet=0.35)
    beats["accent"].append({"t": round(t, 3), "type": "impact"})


def s_boom(t):
    s_impact(t, 1.0)


def s_boomsoft(t):
    s_impact(t, 0.55)


def s_slam(t):
    t_ = tt_(0.5)
    body = np.sin(2 * np.pi * np.cumsum(60 + 120 * np.exp(-t_ / 0.02)) / SR) * np.exp(-t_ / 0.15)
    hit = bandpass(noise(0.5), 600, 7000) * np.exp(-t_ / 0.05)
    sfx(t, softclip(body + hit * 0.8, 1.6) * 0.6, wet=0.2)
    beats["accent"].append({"t": round(t, 3), "type": "slam"})


def s_glass(t):
    t_ = tt_(1.2)
    crash = bandpass(noise(1.2), 2500, None) * np.exp(-t_ / 0.25) * 0.6
    for k in range(14):
        o = float(rng.uniform(0.0, 0.6))
        f = float(rng.uniform(2500, 7000))
        tk = tt_(0.25)
        sfx(t + o, np.sin(2 * np.pi * f * tk) * np.exp(-tk / 0.04) * 0.08, pan=float(rng.uniform(-0.8, 0.8)), wet=0.4)
    s_slam(t)
    sfx(t, crash, wet=0.3)


def s_bell(t):
    t_ = tt_(3.0)
    sig = sum(np.sin(2 * np.pi * 220 * r * t_) * a * np.exp(-t_ / d) for r, a, d in ((1, 1, 1.6), (2.76, 0.5, 0.8), (5.4, 0.25, 0.4), (8.9, 0.12, 0.2)))
    sfx(t, sig * 0.18, wet=0.6)


def s_fall(t):
    t_ = tt_(1.1)
    f = 1800 * np.exp(-t_ / 0.35) + 60
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t_ / 0.02) * np.exp(-t_ / 0.6)
    sfx(t, sig * 0.18 + bandpass(noise(1.1), 300, 3000) * np.exp(-t_ / 0.4) * 0.12, wet=0.3)


def s_ticks(t, n=14, span=1.1):
    for k in range(n):
        x = t + span * (k / n) ** 1.3
        tk = tt_(0.02)
        sfx(x, bandpass(noise(0.02), 3000, 9000) * np.exp(-tk / 0.004) * 0.35, pan=0.3 * (-1) ** k)


def s_needle(t):
    t_ = tt_(0.9)
    f = 900 * np.exp(-t_ / 0.25) + 120
    sfx(t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ / 0.5) * 0.15, wet=0.3)
    s_slam(t + 0.6)


def s_suck(t):
    t_ = tt_(0.5)
    sig = bandpass(noise(0.5), 500, 8000) * (t_ / 0.5) ** 2
    sfx(t - 0.5 + 0.25, sig * 0.3, wet=0.2)


def s_glitchhit(t):
    t_ = tt_(0.6)
    sig = np.zeros_like(t_)
    for k in range(8):
        a = int(k * 0.06 * SR)
        z = a + int(0.03 * SR)
        f = float(rng.choice([110, 220, 880, 1760, 55]))
        sig[a:z] += np.sign(np.sin(2 * np.pi * f * t_[: z - a]))
    sig = np.round(sig * 4) / 4  # bitcrush
    s_slam(t)
    sfx(t, sig * 0.12 + bandpass(noise(0.6), 100, 1200) * np.exp(-t_ / 0.2) * 0.3, wet=0.25)


def s_lockclick(t):
    for o, f in ((0, 2600), (0.05, 1800)):
        tk = tt_(0.05)
        sfx(t + o, bandpass(noise(0.05), f, f * 2) * np.exp(-tk / 0.006) * 0.5)


def s_blip(t):
    t_ = tt_(0.15)
    sfx(t, np.sin(2 * np.pi * 1320 * t_) * np.exp(-t_ / 0.035) * 0.18, wet=0.3)


def s_riser(t, sec=1.0):
    t_ = tt_(sec)
    f = 200 * 2 ** (3 * t_ / sec)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.1 + bandpass(noise(sec), 1000, 9000) * 0.12
    sfx(t, sig * (t_ / sec) ** 2, wet=0.3)


def s_unlock(t):
    s_lockclick(t)
    t_ = tt_(0.6)
    sfx(t + 0.08, np.sin(2 * np.pi * np.cumsum(400 + 1200 * t_) / SR) * np.exp(-t_ / 0.2) * 0.12, wet=0.4)
    s_slam(t + 0.08)


def s_stamp(t):
    t_ = tt_(0.4)
    thud = np.sin(2 * np.pi * np.cumsum(90 + 80 * np.exp(-t_ / 0.01)) / SR) * np.exp(-t_ / 0.08)
    sfx(t, (thud + bandpass(noise(0.4), 200, 2500) * np.exp(-t_ / 0.03) * 0.6) * 0.6, wet=0.15)
    beats["accent"].append({"t": round(t, 3), "type": "stamp"})


def s_whoosh(t, sec=0.6):
    t_ = tt_(sec)
    env = np.sin(np.pi * t_ / sec) ** 2
    sig = bandpass(noise(sec), 400, 5000) * env
    sfx(t - sec * 0.6, sig * 0.3, pan=0.0, wet=0.3)


def s_alarm(t):
    t_ = tt_(0.9)
    f = np.where((t_ * 4).astype(int) % 2 == 0, 880, 660)
    sig = saw(1, t_) * 0  # placeholder for shape
    sig = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t_ / 0.6)
    sfx(t, bandpass(sig, 300, 3000) * 0.07, wet=0.4)


def s_match(t):
    t_ = tt_(0.6)
    scratch = bandpass(noise(0.12), 2000, 9000) * np.exp(-tt_(0.12) / 0.04) * 0.4
    flare = bandpass(noise(0.6), 200, 2500) * np.minimum(1, t_ / 0.05) * np.exp(-t_ / 0.3) * 0.35
    sfx(t - 0.1, scratch, wet=0.1)
    sfx(t, flare, wet=0.3)


def s_strike(t):
    t_ = tt_(0.35)
    sig = bandpass(noise(0.35), 1500, 7000) * np.sin(np.pi * t_ / 0.35) * (1 + 0.5 * np.sin(2 * np.pi * 40 * t_))
    sfx(t, sig * 0.3, wet=0.1)


def s_pop(t):
    t_ = tt_(0.12)
    f = 300 + 900 * np.exp(-t_ / 0.01)
    sfx(t, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t_ / 0.03) * 0.35, wet=0.2)
    beats["accent"].append({"t": round(t, 3), "type": "pop"})


def s_downlift(t, sec=1.4):
    t_ = tt_(sec)
    f = 1200 * 2 ** (-4 * t_ / sec)
    sfx(t, (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.08 + bandpass(noise(sec), 300, 4000) * 0.1) * (1 - t_ / sec), wet=0.5)


SFX = {"impact": s_impact, "boom": s_boom, "boomsoft": s_boomsoft, "slam": s_slam, "glass": s_glass, "bell": s_bell,
       "fall": s_fall, "ticks": s_ticks, "needle": s_needle, "suck": s_suck, "glitchhit": s_glitchhit,
       "lockclick": s_lockclick, "blip": s_blip, "riser": s_riser, "unlock": s_unlock, "stamp": s_stamp,
       "whoosh": s_whoosh, "alarm": s_alarm, "match": s_match, "strike": s_strike, "pop": s_pop, "downlift": s_downlift}


def lowpass_sections(buf):
    """crossfade the bus with a low-passed copy where lp_mask == 0 (the 'filter' section)."""
    if lp_mask.min() >= 1:
        return buf
    m = lp_mask.copy()
    k = int(0.05 * SR)
    m = np.convolve(m, np.ones(k) / k, mode="same")
    lp = np.stack([bandpass(buf[c], None, 900, 2) for c in range(2)])
    return buf * m + lp * (1 - m)


def main():
    for sec in TL["sections"]:
        GROOVES[sec["groove"]](float(sec["start"]), float(sec["end"]))
    for cue in TL["sfx"]:
        SFX[cue["type"]](float(cue["t"]))

    music = dry * (0.55 + 0.45 * side) + reverb_buf(send * (0.7 + 0.3 * side), 2.0)
    music = lowpass_sections(music)
    fxbus = fx + reverb_buf(fx_send, 1.6)

    total = int(TOTAL * SR)
    for buf in (music, fxbus):
        buf[:] = softclip(buf / (np.max(np.abs(buf)) + 1e-9) * 1.15, 1.25)
        fade = int(0.8 * SR)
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

    write(PROJ / "public" / "music.wav", music, -1.0)
    write(PROJ / "public" / "sfx.wav", fxbus, -2.0)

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
