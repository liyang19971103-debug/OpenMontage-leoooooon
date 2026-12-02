"""Deterministic, beat-locked 国风 score + SFX for 《相遇那一刻，缘分就用完了》.

Everything is synthesized with numpy so the music grid IS the picture grid:
120 BPM, 1 beat = 0.5 s = 15 frames, 1 bar = 2 s. Sections and SFX cues come
from ../timeline.json (the single source of truth).

Instruments (all additive / physical-ish models):
  guzheng  — plucked string, bright, with 按音 bend on long notes
  guqin    — low plucked string with 走手音 glide
  xiao/dizi— breathy flute with delayed vibrato
  taiko, frame drum, woodblock (梆子), claps, cymbal, gong, string pad, bass

Outputs
  public/music.wav  — score stem (ducked under VO inside Remotion)
  public/sfx.wav    — SFX stem (stones, stamps, brush, burn…; never ducked)
  lib/data.gen.ts   — TIMELINE + BEATS (taiko / clap / stone / accent times)

Run:  python projects/yuanfen/music/synth_music.py
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PROJ = HERE.parent
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))

SR = 44100
BPM = TL["bpm"]
BEAT = 60.0 / BPM
BAR = BEAT * 4
S16 = BEAT / 4
DUR = TL["duration_s"] + 2.0
N = int(DUR * SR)
rng = np.random.default_rng(20261201)

music = np.zeros((2, N))
sfx = np.zeros((2, N))
beats: dict[str, list] = {"kick": [], "clap": [], "stone": [], "accent": [], "pluck": []}


# ───────────────────────────────────────────── helpers
def ta(sec):
    return np.arange(int(sec * SR)) / SR


def add(buf, start, sig, gain=1.0, pan=0.0):
    if sig.ndim == 2:
        for ch in range(2):
            _add1(buf[ch], start, sig[ch] * gain)
        return
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    _add1(buf[0], start, sig * gain * l)
    _add1(buf[1], start, sig * gain * r)


def _add1(row, start, sig):
    i = int(round(start * SR))
    if i >= len(row) or i + len(sig) <= 0:
        return
    if i < 0:
        sig, i = sig[-i:], 0
    sig = sig[: len(row) - i]
    row[i : i + len(sig)] += sig


def band(sig, lo=None, hi=None, order=4):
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


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def adsr(n, a=0.01, r=0.1, sustain_until=None):
    t = np.arange(n) / SR
    e = np.clip(t / max(a, 1e-4), 0, 1)
    end = n / SR
    rel_start = end - r if sustain_until is None else sustain_until
    e *= np.clip((end - t) / max(r, 1e-4), 0, 1) if sustain_until is None else np.where(t < rel_start, 1, np.clip(1 - (t - rel_start) / r, 0, 1))
    return e


def noise(sec):
    return rng.standard_normal(int(sec * SR))


_IR = {}


def reverb_stereo(sig2, decay=2.6, mix=0.32, lo=180, hi=6500, pre=0.02):
    """Long hall: decorrelated noise IRs per channel, FFT convolution."""
    key = (decay, lo, hi)
    if key not in _IR:
        n = int(decay * SR)
        irs = []
        for _ in range(2):
            ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (decay / 6.9))
            ir = band(ir, lo, hi)
            ir[: int(pre * SR)] = 0
            ir /= np.sqrt(np.sum(ir**2)) + 1e-9
            irs.append(ir)
        _IR[key] = irs
    out = np.zeros_like(sig2)
    for ch in range(2):
        ir = _IR[key][ch]
        L = 1 << int(np.ceil(np.log2(sig2.shape[1] + len(ir))))
        wet = np.fft.irfft(np.fft.rfft(sig2[ch], L) * np.fft.rfft(ir, L), L)[: sig2.shape[1]]
        out[ch] = sig2[ch] * (1 - mix) + wet * mix * 3.0
    return out


# ───────────────────────────────────────────── instruments
def pluck_string(midi, sec, bright=1.0, pos=0.18, tau=1.6, nh=14, bend=0.0, bend_at=0.25, vib=0.0, glide=0.0):
    """Additive plucked string. bend: semitones (按音) applied after bend_at s.
    glide: semitone slide over the note (走手音)."""
    t = ta(sec)
    f0 = hz(midi)
    semis = np.zeros_like(t)
    if bend:
        semis += bend * np.clip((t - bend_at) / 0.12, 0, 1)
    if glide:
        semis += glide * np.clip(t / sec, 0, 1) ** 0.6
    if vib:
        semis += vib * np.sin(2 * np.pi * 5.2 * t) * np.clip((t - 0.35) / 0.4, 0, 1)
    ratio = 2 ** (semis / 12)
    phase = 2 * np.pi * f0 * np.cumsum(ratio) / SR
    out = np.zeros_like(t)
    for k in range(1, nh + 1):
        if f0 * k > 15000:
            break
        amp = abs(np.sin(np.pi * k * pos)) / k ** (1.25 - 0.25 * bright)
        decay = tau / (1 + 0.45 * (k - 1) ** 1.1)
        inh = 1 + 0.0004 * k * k
        out += amp * np.sin(phase * k * inh) * np.exp(-t / decay)
    # pick transient
    nt = min(len(t), int(0.012 * SR))
    out[:nt] += band(noise(nt / SR), 1800, 9000)[:nt] * np.linspace(0.5, 0, nt) * bright
    att = np.clip(t / 0.002, 0, 1)
    return out * att * 0.5


def guzheng(t0, midi, sec=1.6, gain=1.0, pan=0.0, **kw):
    add(music, t0, pluck_string(midi, sec, bright=1.0, tau=1.3, **kw), gain * 0.55, pan)
    beats["pluck"].append(round(t0, 3))


def guqin(t0, midi, sec=3.0, gain=1.0, pan=0.0, glide=0.0):
    s = pluck_string(midi, sec, bright=0.35, pos=0.12, tau=2.6, nh=9, glide=glide)
    s = band(s, 60, 3000)
    add(music, t0, s, gain * 0.75, pan)


def gliss(t0, midis, step=0.045, gain=0.6, pan=0.0):
    """Guzheng 刮奏 — run through a scale."""
    for i, m in enumerate(midis):
        add(music, t0 + i * step, pluck_string(m, 1.4, bright=0.9, tau=0.9), gain * 0.35 * (0.6 + 0.4 * i / len(midis)), pan + 0.4 * (i / len(midis) - 0.5))


def flute(t0, midi, sec, gain=1.0, pan=0.0, kind="xiao", slide_from=None):
    t = ta(sec)
    f0 = hz(midi)
    semis = 0.28 * np.sin(2 * np.pi * 5.0 * t) * np.clip((t - 0.3) / 0.5, 0, 1)
    if slide_from is not None:
        semis += (slide_from - midi) * np.exp(-t / 0.07)
    ph = 2 * np.pi * f0 * np.cumsum(2 ** (semis / 12)) / SR
    if kind == "xiao":
        tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.05 * np.sin(3 * ph)
        breath = band(noise(sec), f0 * 0.9, f0 * 4) * 0.22
    else:  # dizi: brighter + 笛膜 buzz
        tone = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.3 * np.sin(3 * ph) + 0.18 * np.sin(4 * ph) + 0.1 * np.sin(5 * ph)
        tone = np.tanh(tone * 1.3)
        breath = band(noise(sec), 2500, 9000) * 0.1
    env = adsr(len(t), a=0.09 if kind == "xiao" else 0.03, r=min(0.25, sec * 0.4))
    swell = 0.85 + 0.15 * np.sin(np.pi * np.clip(t / sec, 0, 1))
    add(music, t0, (tone * 0.32 + breath) * env * swell, gain, pan)


def taiko(t0, gain=1.0, big=False):
    sec = 1.2 if big else 0.7
    t = ta(sec)
    f = (52 if big else 64) + (90 if big else 70) * np.exp(-t / 0.03)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (0.42 if big else 0.22))
    skin = band(noise(sec), 80, 1200) * np.exp(-t / 0.05) * 0.5
    s = np.tanh((body + skin) * 1.6) * 0.8
    add(music, t0, s, gain)
    beats["kick"].append({"t": round(t0, 3), "s": round(min(1.0, gain), 2)})


def frame_drum(t0, gain=1.0, pan=0.0):
    t = ta(0.4)
    s = np.sin(2 * np.pi * np.cumsum(140 + 60 * np.exp(-t / 0.02)) / SR) * np.exp(-t / 0.12)
    s += band(noise(0.4), 300, 3000) * np.exp(-t / 0.03) * 0.3
    add(music, t0, s * 0.5, gain, pan)


def woodblock(t0, gain=1.0, pan=0.0, high=True):
    t = ta(0.15)
    f = 1250 if high else 900
    s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.48 * t)) * np.exp(-t / 0.025)
    add(music, t0, s * 0.3, gain, pan)


def clap(t0, gain=1.0):
    s = np.zeros(int(0.3 * SR))
    for k, d in enumerate([0, 0.011, 0.022]):
        i = int(d * SR)
        n = len(s) - i
        seg = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (0.012 if k < 2 else 0.09))
        s[i:] += seg
    s = band(s, 700, 6000)
    add(music, t0, s * 0.22, gain, 0.1)
    beats["clap"].append({"t": round(t0, 3), "s": round(min(1.0, gain), 2)})


def hat(t0, gain=1.0, pan=0.2, open_=False):
    sec = 0.25 if open_ else 0.06
    s = band(noise(sec), 6000, 14000) * np.exp(-ta(sec) / (0.08 if open_ else 0.015))
    add(music, t0, s * 0.12, gain, pan)


def cymbal(t0, gain=1.0, sec=2.5, reverse=False):
    t = ta(sec)
    s = band(noise(sec), 3000, 13000) * np.exp(-t / (sec / 4))
    s += band(noise(sec), 700, 3000) * np.exp(-t / 0.15) * 0.4
    if reverse:
        s = s[::-1]
    add(music, t0 - (sec if reverse else 0), s * 0.22, gain)


def gong(t0, gain=1.0, sec=6.0):
    t = ta(sec)
    s = np.zeros_like(t)
    base = 98.0
    for k, (r, a) in enumerate([(1, 1), (1.47, 0.6), (2.09, 0.5), (2.56, 0.35), (3.3, 0.25), (4.1, 0.18), (5.4, 0.1)]):
        f = base * r * (1 + 0.012 * np.exp(-t / 0.6))  # 锣 pitch sweep
        s += a * np.sin(2 * np.pi * np.cumsum(f) / SR + k) * np.exp(-t / (sec / (1.5 + k * 0.5)))
    s *= np.clip(t / 0.01, 0, 1)
    add(music, t0, s * 0.35, gain)
    beats["accent"].append({"t": round(t0, 3), "type": "gong"})


def pad(t0, midis, sec, gain=1.0, cutoff=2200, a=0.8, r=1.0):
    t = ta(sec)
    s = np.zeros((2, len(t)))
    for m in midis:
        for d, ch in [(-0.006, 0), (0.006, 1), (0.0, 0), (0.0011, 1)]:
            ph = (hz(m) * (1 + d) * t + rng.random()) % 1
            s[ch] += 2 * ph - 1
    s = np.stack([band(s[0], 120, cutoff), band(s[1], 120, cutoff)])
    env = adsr(len(t), a, r)
    add(music, t0, s * env * 0.05 / max(1, len(midis) ** 0.5), gain)


def bass(t0, midi, sec, gain=1.0):
    t = ta(sec)
    ph = 2 * np.pi * hz(midi) * t
    s = np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    add(music, t0, s * adsr(len(t), 0.01, 0.12) * 0.32, gain)


def drone(t0, midi, sec, gain=1.0):
    t = ta(sec)
    s = np.sin(2 * np.pi * hz(midi) * t) + 0.5 * np.sin(2 * np.pi * hz(midi + 12) * t * 1.002)
    s *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.15 * t)
    add(music, t0, s * adsr(len(t), 1.0, 1.5) * 0.12, gain)


def riser(t0, sec, gain=1.0):
    t = ta(sec)
    s = band(noise(sec), 400, 9000) * (t / sec) ** 2.2
    add(music, t0, s * 0.18, gain)


# ───────────────────────────────────────────── harmony (B 羽 / D 宫 pentatonic)
# Pentatonic notes: D E F# A B.  Chord loop (per bar): Bm7 | Gmaj7 | D | A
LOOP = [
    {"root": 47, "pad": [59, 62, 66, 69], "arp": [59, 62, 66, 69, 71, 74]},  # Bm7
    {"root": 43, "pad": [55, 59, 62, 66], "arp": [55, 59, 62, 66, 69, 71]},  # Gmaj7(add)
    {"root": 50, "pad": [57, 62, 66, 69], "arp": [62, 66, 69, 71, 74, 78]},  # D
    {"root": 45, "pad": [57, 61, 64, 69], "arp": [57, 64, 69, 71, 76, 78]},  # A (sus feel)
]
PENTA = [50, 52, 54, 57, 59, 62, 64, 66, 69, 71, 74, 76, 78, 81, 83, 86]


def chord(bar_index):
    return LOOP[bar_index % 4]


def bars(s, e):
    b = s
    while b < e - 1e-6:
        yield b, int(round(b / BAR))
        b += BAR


# ───────────────────────────────────────────── arrangement
def sec_hook():
    drone(0, 35, 6.5, 1.0)
    pad(0, [59, 66, 71], 6.0, 0.8, cutoff=1500, a=0.3)
    guqin(0.0, 47, 3.5, 0.9, glide=-0.0)
    # accelerating heartbeat taiko (1.0 → 3.0)
    for t in [1.0, 1.75, 2.3, 2.65, 2.88]:
        taiko(t, 0.45)
    cymbal(3.0, 1.0, reverse=True, sec=1.2)
    taiko(3.0, 1.15, big=True)
    gong(3.0, 0.9, 5.0)
    beats["accent"].append({"t": 3.0, "type": "burn"})
    gliss(4.6, [83, 81, 78, 76, 74, 71, 69, 66, 64, 62], step=0.05, gain=0.8)
    guqin(5.2, 59, 1.6, 0.6, glide=-2.0)


def sec_meet(s=6, e=18):
    for b, bi in bars(s, e):
        c = chord(bi)
        pad(b, c["pad"], BAR + 0.4, 0.8, cutoff=1800)
        # guzheng 8th-note arpeggio, up then down
        seq = c["arp"] + c["arp"][-2:0:-1]
        for k in range(8):
            m = seq[k % len(seq)]
            guzheng(b + k * BEAT / 2, m, 1.2, 0.55 + (0.15 if k == 0 else 0), pan=-0.3 + 0.6 * (k / 7))
        for k in range(4):
            woodblock(b + k * BEAT, 0.55 if k % 2 == 0 else 0.35, pan=0.35)
        if b >= 8:
            taiko(b, 0.6)
            frame_drum(b + 2 * BEAT, 0.6)
            taiko(b + 3.5 * BEAT, 0.35)
        if b >= 12:
            clap(b + 3 * BEAT, 0.45)
        bass(b, c["root"], BAR * 0.95, 0.6 if b >= 8 else 0.0)
    # punch on the three 同一… labels (9.5 / 10.5 / 11.5) and the ensō (13.0)
    for t in (9.5, 10.5, 11.5):
        frame_drum(t, 0.9)
    taiko(13.0, 0.9, big=True)
    cymbal(18.0, 0.6, reverse=True, sec=1.5)


XIAO_DRIFT = [  # (beat offset from 18 s, midi, beats)
    (0, 71, 3), (3, 69, 1), (4, 66, 4),
    (8, 64, 2), (10, 66, 1), (11, 69, 1), (12, 66, 4),
    (16, 71, 2), (18, 74, 2), (20, 71, 1.5), (21.5, 69, 0.5), (22, 66, 2),
    (24, 64, 1), (25, 62, 1), (26, 64, 2),
]


def sec_drift(s=18, e=28):
    for b, bi in bars(s, e):
        c = chord(bi)
        pad(b, c["pad"], BAR + 0.6, 0.55, cutoff=1200, a=0.6)
        guzheng(b, c["arp"][0], 2.2, 0.6, pan=-0.2, vib=0.3)
        guzheng(b + 1.5 * BEAT, c["arp"][2], 1.6, 0.4, pan=0.2)
        guzheng(b + 3 * BEAT, c["arp"][3], 1.4, 0.35, pan=0.3, bend=1 if bi % 2 else 0, bend_at=0.2)
        taiko(b, 0.4)
        woodblock(b + 2 * BEAT, 0.4, pan=0.3, high=False)
        frame_drum(b + 2 * BEAT, 0.3)
        frame_drum(b + 3.5 * BEAT, 0.2)
        bass(b, c["root"], BAR * 0.9, 0.35)
    for off, m, ln in XIAO_DRIFT:
        if off < 20:
            flute(s + off * BEAT, m, min(ln, 20 - off) * BEAT + 0.15, 0.6, -0.1, "xiao")
    for t in (19.3, 23.8):  # shot cuts
        taiko(t, 0.6)


def sec_turn(s=28, e=36):
    drone(s, 35, e - s + 1, 1.2)
    pad(s, [59, 62, 66], 2.6, 0.9, cutoff=1200)
    guqin(28.2, 47, 2.4, 0.8)
    for b in (28.0, 29.0):
        taiko(b, 0.35)
    pad(30.5, [55, 59, 62, 66], 2.4, 0.9, cutoff=1300)
    taiko(30.5, 1.0, big=True)
    cymbal(30.5, 0.7, sec=2.0)
    beats["accent"].append({"t": 30.5, "type": "slash"})
    guqin(30.7, 43, 2.4, 0.8, glide=-1)
    pad(32.5, [57, 62, 66, 69], 3.6, 1.0, cutoff=1600)
    taiko(33.5, 0.8)
    beats["accent"].append({"t": 33.5, "type": "burn"})
    for k, m in enumerate([66, 69, 71, 74]):
        guzheng(32.5 + k * BEAT, m, 1.6, 0.45, pan=-0.3 + 0.2 * k)
    # 34–36 drum roll riser
    t = 34.0
    while t < 36.0 - 1e-6:
        prog = (t - 34) / 2
        frame_drum(t, 0.25 + 0.6 * prog)
        t += S16 if prog > 0.5 else BEAT / 2
    riser(34.0, 2.0, 1.0)
    cymbal(36.0, 0.8, reverse=True, sec=1.6)


DIZI_LEAD = [  # (beat offset from 44, midi, beats) — 8 bars
    (0, 78, 1), (1, 76, 0.5), (1.5, 74, 0.5), (2, 71, 1), (3, 74, 1),
    (4, 76, 2), (6, 74, 0.5), (6.5, 76, 0.5), (7, 78, 1),
    (8, 81, 1.5), (9.5, 78, 0.5), (10, 76, 1), (11, 74, 1),
    (12, 76, 3), (15, 74, 1),
    (16, 78, 1), (17, 76, 0.5), (17.5, 74, 0.5), (18, 71, 1), (19, 74, 1),
    (20, 76, 1), (21, 78, 1), (22, 81, 2),
    (24, 83, 1.5), (25.5, 81, 0.5), (26, 78, 1), (27, 76, 1),
    (28, 78, 2), (30, 74, 1), (31, 71, 1),
]


def groove_bar(b, bi, intensity=1.0, lead=True):
    c = chord(bi)
    # taiko: 1, (2&), 3, (4a)
    taiko(b, 1.0 * intensity)
    taiko(b + 1.5 * BEAT, 0.55 * intensity)
    taiko(b + 2 * BEAT, 0.85 * intensity)
    taiko(b + 3.75 * BEAT, 0.45 * intensity)
    clap(b + BEAT, 0.9 * intensity)
    clap(b + 3 * BEAT, 1.0 * intensity)
    for k in range(8):
        hat(b + k * BEAT / 2 + BEAT / 4, 0.8 if k % 2 else 0.5)
    for k in range(4):
        woodblock(b + k * BEAT, 0.5, pan=0.4)
    # guzheng 16th ostinato
    pat = [0, 2, 1, 3, 0, 2, 4, 3]
    for k in range(16):
        m = c["arp"][pat[k % 8] % len(c["arp"])] + (12 if k in (6, 14) else 0)
        guzheng(b + k * S16, m, 0.7, 0.32 + (0.12 if k % 4 == 0 else 0), pan=0.35 * np.sin(k))
    bass(b, c["root"], BEAT * 1.4, 1.0)
    bass(b + 1.5 * BEAT, c["root"], BEAT * 0.4, 0.8)
    bass(b + 2 * BEAT, c["root"] + 7 if c["root"] < 47 else c["root"], BEAT * 1.4, 0.9)
    pad(b, c["pad"], BAR + 0.3, 0.9, cutoff=2600, a=0.15)


def sec_moves(s=36, e=56):
    for b, bi in bars(s, e):
        groove_bar(b, bi)
    lead = list(DIZI_LEAD) + [(32 + off, m, ln) for off, m, ln in DIZI_LEAD if off < 8]
    for off, m, ln in lead:
        flute(s + off * BEAT, m, ln * BEAT + 0.05, 0.75, 0.15, "dizi", slide_from=m - 2 if ln >= 1.5 else None)
    # stones: one per beat from 38.0 to 55.5 (visual + SFX)
    t = 38.0
    while t < 56.0 - 1e-6:
        beats["stone"].append(round(t, 3))
        t += BEAT
    gliss(55.4, [62, 64, 66, 69, 71, 74, 76, 78, 81, 83], step=0.04, gain=0.7)


def sec_reverse(s=56, e=62):
    drone(s, 35, 7, 1.3)
    for b, bi in bars(s, e):
        c = chord(bi)
        pad(b, c["pad"], BAR + 0.6, 0.9, cutoff=900, a=0.4)
        taiko(b, 0.5)
        taiko(b + 0.28, 0.32)
        taiko(b + 2 * BEAT, 0.35)
        rev = pluck_string(c["arp"][2], 1.4, bright=0.6, tau=0.8)[::-1]
        add(music, b + 2 * BEAT - 1.4 + 0.5, rev, 0.25, 0.3)
    guqin(59.0, 43, 3.0, 0.8, glide=-2)


def sec_thesis(s=62, e=76):
    pad(62, [59, 62, 66], 1.6, 1.0, cutoff=1300)
    guqin(62.2, 47, 1.6, 0.7)
    taiko(62.0, 0.5)
    for k, m in enumerate([62, 66, 69, 71, 74, 78]):
        guzheng(63.1 + k * BEAT / 2, m, 1.4, 0.5, pan=-0.4 + 0.16 * k)
    pad(63.5, [55, 59, 62, 66], 2.2, 1.0, cutoff=1600)
    for t in (64.0, 65.0):
        taiko(t, 0.45)
        frame_drum(t + BEAT, 0.35)
    flute(63.2, 71, 2.0, 0.8, 0, "xiao")
    flute(65.6, 74, 1.2, 0.8, 0, "xiao")
    # 66–68 build
    pad(66, [57, 61, 64, 69], 2.0, 1.1, cutoff=2400)
    t = 66.0
    while t < 68.0 - 1e-6:
        prog = (t - 66) / 2
        taiko(t, 0.3 + 0.6 * prog)
        t += S16 if prog > 0.5 else BEAT / 2
    riser(66.0, 2.0, 1.2)
    cymbal(68.0, 1.0, reverse=True, sec=1.8)
    # 68 — 事在人为
    taiko(68.0, 1.3, big=True)
    gong(68.0, 1.1, 7.0)
    cymbal(68.0, 1.0, sec=3.0)
    beats["accent"].append({"t": 68.0, "type": "title"})
    gliss(68.02, [86, 83, 81, 78, 76, 74, 71, 69, 66, 64, 62, 59], step=0.035, gain=0.9)
    for b, bi in bars(70, 76):
        groove_bar(b, bi + 2, 0.9)
    for off, m, ln in DIZI_LEAD[:14]:
        flute(70 + off * BEAT, m, ln * BEAT + 0.05, 0.65, 0.15, "dizi")


def sec_outro(s=76, e=90):
    for b, bi in bars(76, 82):
        groove_bar(b, bi + 2, 0.85)
    for off, m, ln in [(0, 86, 2), (2, 83, 1), (3, 81, 1), (4, 78, 3), (7, 76, 1), (8, 78, 2), (10, 81, 2)]:
        flute(76 + off * BEAT, m, ln * BEAT + 0.05, 0.7, 0.15, "dizi")
    # 82 — the meeting; then resolve
    taiko(82.0, 1.0, big=True)
    gong(82.0, 0.95, 6.0)
    beats["accent"].append({"t": 82.0, "type": "meet"})
    gliss(82.02, [83, 81, 78, 76, 74, 71, 69, 66, 64, 62], step=0.04, gain=0.7)
    pad(82, [62, 66, 69, 74], 8.0, 1.1, cutoff=2000, a=0.4, r=3.0)
    for b in (84.0, 86.0):
        taiko(b, 0.45)
        frame_drum(b + 2 * BEAT, 0.35)
    for k, m in enumerate([74, 71, 69, 66, 62]):
        guzheng(83.0 + k * BEAT / 2, m, 2.0, 0.55, pan=0.3 - 0.15 * k)
    flute(84.0, 78, 1.4, 0.8, 0, "xiao")
    flute(84.75, 74, 2.2, 0.8, 0, "xiao")
    guqin(88.0, 38, 3.0, 0.9)
    guzheng(88.0, 74, 2.5, 0.6, vib=0.25)
    bass(88.0, 38, 2.0, 0.8)


# ───────────────────────────────────────────── SFX
def sx_stone(t0, gain=1.0):
    t = ta(0.35)
    click = band(noise(0.35), 2500, 9000) * np.exp(-t / 0.004)
    body = (np.sin(2 * np.pi * 320 * t) * 0.6 + np.sin(2 * np.pi * 780 * t) * 0.4) * np.exp(-t / 0.05)
    s = click * 0.8 + body * 0.5
    s += np.concatenate([np.zeros(int(0.045 * SR)), s * 0.25])[: len(s)]  # tiny rebound
    add(sfx, t0, s * 0.55, gain, float(rng.uniform(-0.3, 0.3)))


def sx_stamp(t0, gain=1.0):
    t = ta(0.5)
    thud = np.sin(2 * np.pi * np.cumsum(110 + 120 * np.exp(-t / 0.01)) / SR) * np.exp(-t / 0.07)
    paper = band(noise(0.5), 1500, 7000) * np.exp(-t / 0.02) * 0.4
    add(sfx, t0, (thud + paper) * 0.6, gain)


def sx_brush(t0, sec=0.55, gain=1.0):
    t = ta(sec)
    env = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 1.5
    s = band(noise(sec), 900, 6000) * env
    s *= 0.7 + 0.3 * np.sin(2 * np.pi * 9 * t)
    add(sfx, t0, s * 0.25, gain, -0.3)
    add(sfx, t0 + 0.02, s * 0.25, gain, 0.3)


def sx_burn(t0, sec=2.0, gain=1.0):
    t = ta(sec)
    fire = band(noise(sec), 300, 4000) * np.exp(-t / (sec / 2.5)) * 0.25
    s = fire.copy()
    for _ in range(int(60 * sec)):
        i = int(rng.uniform(0, 0.8) ** 1.6 * len(t))
        n = int(0.004 * SR)
        if i + n < len(s):
            s[i : i + n] += rng.standard_normal(n) * np.exp(-np.arange(n) / (0.0008 * SR)) * rng.uniform(0.3, 1.0)
    whoosh = band(noise(sec), 200, 2500) * np.exp(-t / 0.25) * 0.5
    add(sfx, t0, (s + whoosh) * 0.6, gain)


def sx_wind(t0, sec, gain=1.0):
    t = ta(sec)
    s = band(noise(sec), 150, 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.3 * t)) * adsr(len(t), 0.5, 1.5)
    add(sfx, t0, s * 0.25, gain, -0.2)


def sx_rain(t0, sec, gain=1.0):
    s = np.zeros(int(sec * SR))
    for _ in range(int(140 * sec)):
        i = int(rng.uniform(0, 1) * (len(s) - 2000))
        n = int(0.006 * SR)
        f = rng.uniform(2000, 6000)
        s[i : i + n] += np.sin(2 * np.pi * f * np.arange(n) / SR) * np.exp(-np.arange(n) / (0.0012 * SR)) * rng.uniform(0.1, 0.6)
    s *= adsr(len(s), 0.3, 1.0)
    add(sfx, t0, s * 0.25, gain, 0.0)


def sx_water(t0, sec, gain=1.0):
    t = ta(sec)
    s = band(noise(sec), 120, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.6 * t + np.sin(2 * np.pi * 1.7 * t))) * adsr(len(t), 0.8, 2.0)
    add(sfx, t0, s * 0.3, gain, 0.1)


def sx_slash(t0, gain=1.0):
    sec = 0.4
    t = ta(sec)
    s = band(noise(sec), 1500, 10000) * np.exp(-((t - 0.08) / 0.06) ** 2)
    add(sfx, t0 - 0.06, s * 0.5, gain)


def sx_scroll(t0, sec=1.6, gain=1.0):
    t = ta(sec)
    rustle = band(noise(sec), 1200, 8000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * t))) * adsr(len(t), 0.05, 0.4) * 0.25
    roll = np.sin(2 * np.pi * 70 * t) * adsr(len(t), 0.05, 0.6) * 0.15
    add(sfx, t0, rustle + roll, gain)


def sx_downer(t0, sec=2.0, gain=1.0):
    t = ta(sec)
    f = 400 * np.exp(-t / 0.8) + 60
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * adsr(len(t), 0.05, 0.8) * 0.3
    add(sfx, t0, s, gain)


SFX = {
    "stone": sx_stone, "stamp": sx_stamp, "brush": sx_brush, "burn": sx_burn,
    "wind": lambda t: sx_wind(t, 6.0), "rain": lambda t: sx_rain(t, 4.5), "water": lambda t: sx_water(t, 14.0),
    "slash": sx_slash, "scroll": sx_scroll, "downer": sx_downer,
}


# ───────────────────────────────────────────── build
def main():
    sec_hook()
    sec_meet()
    sec_drift()
    sec_turn()
    sec_moves()
    sec_reverse()
    sec_thesis()
    sec_outro()

    for cue in TL["sfx"]:
        SFX[cue["type"]](cue["t"])
    for t in beats["stone"]:
        sx_stone(t, 0.85)
    # 反过来: soft reverse clicks as the line un-draws
    for k in range(11):
        sx_stone(56.5 + k * BEAT, 0.25)

    global music, sfx
    music = reverb_stereo(music, decay=2.8, mix=0.28)
    sfx = reverb_stereo(sfx, decay=1.6, mix=0.18)

    end = int(TL["duration_s"] * SR)
    fade = int(1.2 * SR)
    for buf in (music, sfx):
        buf[:, end - fade : end] *= np.linspace(1, 0, fade)
    music_out = music[:, :end]
    sfx_out = sfx[:, :end]
    music_out = np.tanh(music_out / (np.max(np.abs(music_out)) + 1e-9) * 1.4) * 0.89
    sfx_out = sfx_out / (np.max(np.abs(sfx_out)) + 1e-9) * 0.85

    pub = PROJ / "public"
    pub.mkdir(exist_ok=True)
    write_wav(pub / "music.wav", music_out)
    write_wav(pub / "sfx.wav", sfx_out)

    out = {
        "kick": sorted(beats["kick"], key=lambda x: x["t"]),
        "clap": sorted(beats["clap"], key=lambda x: x["t"]),
        "stone": beats["stone"],
        "accent": sorted(beats["accent"], key=lambda x: x["t"]),
    }
    ts = (
        "// AUTO-GENERATED by music/synth_music.py from timeline.json — do not edit.\n"
        f"export const TIMELINE = {json.dumps(TL, ensure_ascii=False)} as const;\n"
        f"export const BEATS: {{kick: {{t:number;s:number}}[]; clap: {{t:number;s:number}}[]; stone: number[]; accent: {{t:number;type:string}}[]}} = {json.dumps(out)};\n"
    )
    (PROJ / "lib").mkdir(exist_ok=True)
    (PROJ / "lib" / "data.gen.ts").write_text(ts, encoding="utf-8")
    print(f"music.wav / sfx.wav ({TL['duration_s']} s) + lib/data.gen.ts  kicks={len(out['kick'])} stones={len(out['stone'])}")


def write_wav(path, x):
    pcm = (np.clip(x.T, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    main()
