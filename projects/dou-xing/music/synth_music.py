"""Deterministic, beat-locked score + SFX for 《都行》.

Everything is synthesized from code (numpy only), so the music grid IS the visual grid:
100 BPM, 1 beat = 0.6 s = 18 frames @ 30 fps. Arrangement, captions, door cues and SFX
times all come from ../timeline.json (the single source of truth).

Outputs (all under ../assets/)
  music.wav        score stem
  sfx.wav          SFX stem
  mix.wav          final stereo mix (score ducked by kicks + SFX), 48 kHz, peak -1 dBFS
  timeline.gen.js  window.DX_TL = timeline + derived accent lists (the page reads every cue from it)

Run:  python3 projects/dou-xing/music/synth_music.py
"""
from __future__ import annotations

import json
import wave
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
PROJ = HERE.parent
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
OUT = PROJ / "assets"
OUT.mkdir(parents=True, exist_ok=True)

SR = 48000
BPM = TL["bpm"]
BEAT = 60.0 / BPM
DUR_B = TL["duration_beats"]
N = int((DUR_B * BEAT + 1.0) * SR)
rng = np.random.default_rng(20261201)

music = np.zeros((2, N))
sfx = np.zeros((2, N))
kick_times: list[float] = []


def T(b: float) -> float:
    return b * BEAT


# ------------------------------------------------------------------ dsp helpers
def tax(sec):
    return np.arange(max(1, int(sec * SR))) / SR


def add(buf, start, sig, gain=1.0, pan=0.0):
    i = int(round(start * SR))
    if i >= buf.shape[1] or i + len(sig) <= 0:
        return
    if i < 0:
        sig = sig[-i:]
        i = 0
    sig = sig[: buf.shape[1] - i]
    l = np.cos((pan + 1) * np.pi / 4) * np.sqrt(2)
    r = np.sin((pan + 1) * np.pi / 4) * np.sqrt(2)
    buf[0, i : i + len(sig)] += sig * gain * l
    buf[1, i : i + len(sig)] += sig * gain * r


def filt(sig, lo=None, hi=None, order=4):
    n = len(sig)
    if n < 4:
        return sig
    S = np.fft.rfft(sig)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = np.ones_like(f)
    if lo:
        g *= 1 / (1 + (lo / np.maximum(f, 1e-3)) ** order)
    if hi:
        g *= 1 / (1 + (f / hi) ** order)
    return np.fft.irfft(S * g, n)


def bandpass(sig, fc, q=4.0):
    n = len(sig)
    S = np.fft.rfft(sig)
    f = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (q * (f / fc - fc / np.maximum(f, 1e-3))) ** 2)
    return np.fft.irfft(S * g, n)


def dec(n, tau):
    return np.exp(-np.arange(n) / SR / tau)


def att(n, a):
    e = np.ones(n)
    k = min(n, int(a * SR))
    if k > 0:
        e[:k] = np.linspace(0, 1, k)
    return e


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def noise(sec):
    return rng.standard_normal(int(sec * SR))


_IR = {}


def reverb(sig, decay=2.2, mix=0.25, hi=6000):
    key = (decay, hi)
    if key not in _IR:
        n = int(decay * SR)
        ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (decay / 6.9))
        ir = filt(ir, 180, hi)
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        _IR[key] = ir
    ir = _IR[key]
    L = 1 << int(np.ceil(np.log2(len(sig) + len(ir))))
    wet = np.fft.irfft(np.fft.rfft(sig, L) * np.fft.rfft(ir, L), L)[: len(sig)]
    return sig * (1 - mix) + wet * mix * 3.0


# ------------------------------------------------------------------ instruments
def musicbox(m, sec=1.6):
    t = tax(sec)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) * dec(len(t), 0.55)
    s += 0.35 * np.sin(2 * np.pi * f * 4.02 * t) * dec(len(t), 0.12)
    s += 0.18 * np.sin(2 * np.pi * f * 6.9 * t) * dec(len(t), 0.06)
    s *= att(len(t), 0.002)
    return s


def piano(m, sec=2.4, bright=1.0):
    t = tax(sec)
    f = hz(m)
    s = np.zeros_like(t)
    for k, a in [(1, 1.0), (2, 0.45 * bright), (3, 0.22 * bright), (4, 0.12 * bright), (5, 0.06)]:
        s += a * np.sin(2 * np.pi * f * k * (1 + 0.0004 * k * k) * t) * dec(len(t), 1.1 / k ** 0.6)
    return s * att(len(t), 0.004)


def pluck_bass(m, sec=0.55):
    t = tax(sec)
    f = hz(m)
    ph = (f * t) % 1.0
    s = 0.6 * np.sin(2 * np.pi * f * t) + 0.4 * (2 * ph - 1)
    s = filt(s, None, 700)
    return np.tanh(1.6 * s) * dec(len(t), sec * 0.45) * att(len(t), 0.004)


def pad(ms, sec, cutoff=1400):
    t = tax(sec)
    s = np.zeros_like(t)
    for m in ms:
        for d in (-0.004, 0.0, 0.0045):
            ph = (hz(m) * (1 + d) * t + rng.random()) % 1.0
            s += 2 * ph - 1
    s = filt(s / (len(ms) * 3), 120, cutoff)
    e = np.minimum(1, t / 0.5) * np.minimum(1, (sec - t) / 0.6)
    return s * np.clip(e, 0, 1)


def kick(level=1.0):
    t = tax(0.42)
    f = 46 + 95 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * dec(len(t), 0.16)
    s += 0.25 * filt(noise(0.42), 1500, 6000) * dec(len(t), 0.006)
    return np.tanh(1.4 * s) * level


def clap():
    s = np.zeros(int(0.3 * SR))
    for k, d in enumerate((0, 0.009, 0.018)):
        n = filt(noise(0.3), 900, 5200)
        e = dec(len(n), 0.012 if k < 2 else 0.11)
        i = int(d * SR)
        s[i:] += (n * e)[: len(s) - i]
    return s * 0.55


def hat(open_=False):
    sec = 0.22 if open_ else 0.06
    n = filt(noise(sec), 7000, None)
    return n * dec(len(n), 0.06 if open_ else 0.014) * 0.3


def shaker():
    n = filt(noise(0.09), 4500, 11000)
    return n * np.sin(np.linspace(0, np.pi, len(n))) ** 2 * 0.16


def tamb():
    n = filt(noise(0.16), 6000, None)
    jing = sum(np.sin(2 * np.pi * f * tax(0.16)) for f in (6700, 8100, 9300)) * 0.2
    return (n + jing) * dec(len(n), 0.05) * 0.22


def stab(ms, sec=0.28):
    t = tax(sec)
    s = sum(np.sign(np.sin(2 * np.pi * hz(m) * t)) * 0.5 + np.sin(2 * np.pi * hz(m) * 2 * t) * 0.3 for m in ms)
    return filt(s / len(ms), 200, 2200) * dec(len(t), 0.09) * att(len(t), 0.003)


# chords per bar (A minor: Am F C G), as midi
PROG = [
    ([57, 60, 64], 45),  # Am  (bass A2)
    ([53, 57, 60], 41),  # F
    ([55, 60, 64], 48),  # C
    ([55, 59, 62], 43),  # G
]
# childhood motif (2 bars × 2): (beat offset within 4 bars, midi, length beats)
MOTIF = [
    (0, 69, 1), (1, 72, 0.5), (1.5, 76, 0.5), (2, 74, 1), (3, 72, 1),
    (4, 72, 1), (5, 69, 1), (6, 67, 0.5), (6.5, 69, 1.5),
    (8, 76, 1), (9, 79, 0.5), (9.5, 76, 0.5), (10, 74, 1), (11, 72, 1),
    (12, 74, 1), (13, 71, 1), (14, 74, 2),
]
MOTIF_END = [  # the last phrase resolves home to A
    (0, 76, 1), (1, 74, 0.5), (1.5, 72, 0.5), (2, 71, 1), (3, 72, 1),
    (4, 69, 4),
]


def chord_at(b):
    return PROG[int(b // 4) % 4]


# ------------------------------------------------------------------ arrangement
def layers_at(b):
    for s in TL["sections"]:
        if s["from"] <= b < s["to"]:
            ls = set(s["layers"])
            for m in TL["mutes"]:
                if m["from"] <= b < m["to"]:
                    ls -= set(m["layers"])
            return ls, s
    return set(), None


def render_music():
    total = int(DUR_B)
    # --- per-beat grid
    for bi in range(total * 4):  # 16ths
        b = bi / 4.0
        ls, sec = layers_at(b)
        if not ls:
            continue
        t = T(b)
        beat_in_bar = b % 4
        is_beat = bi % 4 == 0
        if "kick" in ls and is_beat and beat_in_bar in (0, 2):
            add(music, t, kick(0.9)); kick_times.append(t)
        if "kick4" in ls and is_beat:
            add(music, t, kick(0.95)); kick_times.append(t)
        if "halftime" in ls and is_beat and beat_in_bar == 0:
            add(music, t, kick(0.8)); kick_times.append(t)
        if "halftime" in ls and is_beat and beat_in_bar == 2:
            add(music, t, reverb(clap(), 1.6, 0.4), 0.8)
        if "clap" in ls and is_beat and beat_in_bar in (1, 3):
            add(music, t, clap(), 0.75)
        if "shaker" in ls:
            add(music, t, shaker(), 0.8 if bi % 2 else 0.45, pan=0.3)
        if "hat8" in ls and bi % 2 == 0:
            add(music, t, hat(open_=(bi % 4 == 2)), 0.8, pan=-0.25)
        if "hat16" in ls:
            add(music, t, hat(open_=(bi % 8 == 6)), 0.9 if bi % 2 == 0 else 0.5, pan=-0.25)
        if "tamb" in ls and is_beat and beat_in_bar in (1, 3):
            add(music, t, tamb(), 1.0, pan=0.35)
        ch, bass = chord_at(b)
        if "bass" in ls and is_beat and beat_in_bar in (0, 2.0):
            add(music, t, pluck_bass(bass, 0.9), 0.55)
        if "bass" in ls and bi % 4 == 3 and beat_in_bar == 3.75:
            add(music, t, pluck_bass(bass + 12, 0.2), 0.3)
        if "bass8" in ls and bi % 2 == 0:
            add(music, t, pluck_bass(bass + (12 if bi % 8 == 6 else 0), 0.3), 0.5)
        if "bass_long" in ls and is_beat and beat_in_bar == 0:
            add(music, t, pluck_bass(bass, 2.2), 0.5)
        if "stab" in ls and bi % 4 == 2:
            add(music, t, stab([m + 12 for m in ch]), 0.32, pan=0.15)
        if "tick" in ls and is_beat:
            tk = filt(noise(0.02), 3000, 9000) * dec(int(0.02 * SR), 0.003)
            add(music, t, tk, 0.25)
    # --- bar-level: pads, drones, piano
    for bar in range(total // 4 + 1):
        b = bar * 4.0
        ls, sec = layers_at(b)
        ch, bass = chord_at(b)
        t = T(b)
        if "drone" in ls:
            add(music, t, pad([45, 52, 57], 4 * BEAT + 0.6, 700), 0.5)
        if "drone_fade" in ls:
            g = max(0.0, 1 - (b - sec["from"]) / 8)
            add(music, t, pad([45, 52], 4 * BEAT + 0.6, 500), 0.4 * g)
        if "pad" in ls:
            cut = 1600
            add(music, t, reverb(pad(ch, 4 * BEAT + 0.6, cut), 2.5, 0.3), 0.32)
        if "padswell" in ls:
            add(music, t, reverb(pad(ch + [ch[0] + 12], 4 * BEAT + 0.6, 2400), 3.0, 0.45), 0.42)
        if "piano" in ls:
            for k, m in enumerate(ch):
                add(music, t + k * 0.06, reverb(piano(m, 2.6, 0.7), 2.8, 0.4), 0.22, pan=-0.2 + 0.2 * k)
            add(music, t + 2 * BEAT, reverb(piano(ch[-1] + 12, 1.6, 0.6), 2.8, 0.4), 0.12)
    # --- music box motif: plays its 4-bar phrase wherever 'musicbox' is active
    for s in TL["sections"]:
        lay = s["layers"]
        if "musicbox" in lay or "musicbox_slow" in lay:
            slow = "musicbox_slow" in lay
            start = s["from"]
            phrase = MOTIF_END if s["name"] == "outro" else MOTIF
            span = 16
            b0 = start - (start % 16) if s["name"] not in ("own", "outro") else start
            if s["name"] == "own":
                b0 = TL["beats"]["own_arrive"] - 1
            pb = b0
            while pb < s["to"]:
                for off, m, ln in phrase:
                    nb = pb + (off * (2 if slow else 1))
                    if s["from"] <= nb < s["to"]:
                        ls, _ = layers_at(nb)
                        if "musicbox" in ls or "musicbox_slow" in ls:
                            add(music, T(nb), reverb(musicbox(m, 2.0), 2.4, 0.35), 0.3 if slow else 0.26, pan=0.2)
                pb += span * (2 if slow else 1)
    # --- end chord + last bell
    eb = TL["beats"]["end_title"]
    for k, m in enumerate([45, 57, 60, 64, 71]):
        add(music, T(eb) + k * 0.05, reverb(piano(m, 5.0, 0.6), 3.5, 0.5), 0.2)
    add(music, T(eb + 2.5), reverb(musicbox(81, 3.0), 3.0, 0.5), 0.22)
    # --- title hit
    add(music, T(TL["beats"]["title_hit"]), kick(1.2), 1.0); kick_times.append(T(TL["beats"]["title_hit"]))
    boom = filt(noise(2.0), 60, 900) * dec(int(2.0 * SR), 0.5)
    add(music, T(TL["beats"]["title_hit"]), reverb(boom, 3.0, 0.5), 0.35)
    for k, m in enumerate([57, 64, 69, 72]):
        add(music, T(TL["beats"]["title_hit"]), reverb(piano(m, 3.0), 3.0, 0.45), 0.2)

    # --- filter close (help section, from filter_close_from to end of section)
    for s in TL["sections"]:
        if "filter_close_from" in s:
            a, z = int(T(s["filter_close_from"]) * SR), int(T(s["to"]) * SR)
            seg = music[:, a:z].copy()
            n = z - a
            blocks = 24
            out = np.zeros_like(seg)
            for k in range(blocks):
                i0, i1 = k * n // blocks, (k + 1) * n // blocks
                cut = 9000 * (1 - k / blocks) ** 2 + 350
                pad_ = 2048
                lo, hi = max(0, i0 - pad_), min(n, i1 + pad_)
                for c in range(2):
                    y = filt(seg[c, lo:hi], None, cut)
                    out[c, i0:i1] = y[i0 - lo : i0 - lo + (i1 - i0)]
            gain = np.linspace(1, 0.55, n)
            music[:, a:z] = out * gain
    # sidechain duck from kicks
    env = np.ones(N)
    for kt in kick_times:
        i = int(kt * SR)
        n = int(0.32 * SR)
        e = 1 - 0.45 * np.exp(-np.arange(n) / SR / 0.09)
        j = min(N, i + n)
        env[i:j] = np.minimum(env[i:j], e[: j - i])
    return env


# ------------------------------------------------------------------ SFX
def s_whoosh(sec=0.6, rise=True):
    n = noise(sec)
    t = tax(sec)
    out = np.zeros_like(n)
    for k in range(12):
        i0, i1 = k * len(n) // 12, (k + 1) * len(n) // 12
        fc = (500 + 3800 * (k / 11)) if rise else (4200 - 3600 * k / 11)
        seg = bandpass(n[max(0, i0 - 800) : i1 + 800], fc, 1.4)
        out[i0:i1] = seg[(i0 - max(0, i0 - 800)) :][: i1 - i0]
    e = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 1.5 * (t / sec) ** 0.6
    return out * e * 0.5


def s_thud(level=1.0):
    t = tax(0.5)
    f = 70 + 80 * np.exp(-t / 0.02)
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(len(t), 0.12)
    wood = bandpass(noise(0.5), 210, 6) * dec(len(t), 0.07) * 2.2
    knock = bandpass(noise(0.5), 900, 8) * dec(len(t), 0.02) * 1.2
    return np.tanh((body + wood + knock) * 1.3) * level * 0.85


def s_slap():
    t = tax(0.9)
    crack = filt(noise(0.9), 600, 7000) * dec(len(t), 0.03)
    low = np.sin(2 * np.pi * (55 + 60 * np.exp(-t / 0.03)) * t) * dec(len(t), 0.18)
    dust = filt(noise(0.9), 1500, 6000) * dec(len(t), 0.25) * 0.15
    return np.tanh((crack * 1.4 + low + dust) * 1.2) * 0.9


def s_creak(sec=0.42, base=None):
    t = tax(sec)
    base = base or (260 + rng.random() * 80)
    f = base * (1 + 0.25 * np.sin(2 * np.pi * 7 * t) * t / sec) * (1 + 0.5 * t / sec)
    ph = np.cumsum(f) / SR
    saw = 2 * (ph % 1) - 1
    # stick-slip: amplitude flutter
    flutter = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * 31 * t + 3 * np.sin(2 * np.pi * 5 * t)))
    s = bandpass(saw * flutter, 1200, 2.2) + 0.4 * bandpass(saw, 2600, 4)
    e = np.sin(np.pi * np.clip(t / sec, 0, 1)) ** 0.7
    return s * e * 0.55


def s_click():
    t = tax(0.12)
    s = np.sin(2 * np.pi * 2400 * t) * dec(len(t), 0.008) + bandpass(noise(0.12), 3500, 6) * dec(len(t), 0.006)
    t2 = tax(0.12)
    s2 = np.sin(2 * np.pi * 1600 * t2) * dec(len(t2), 0.01)
    out = np.zeros(int(0.2 * SR))
    out[: len(s)] += s
    i = int(0.045 * SR)
    out[i : i + len(s2)] += s2 * 0.8
    return out * 0.55


def s_pop():
    t = tax(0.16)
    f = 380 + 900 * (t / 0.16)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * dec(len(t), 0.04) * 0.35


def s_step():
    t = tax(0.12)
    return bandpass(noise(0.12), 400, 3) * dec(len(t), 0.025) * 0.5


def s_pencil(sec):
    n = noise(sec)
    t = tax(sec)
    strokes = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 5.3 * t + 2 * np.sin(2 * np.pi * 1.7 * t)))
    return filt(n, 2500, 9000) * strokes * 0.09


def s_chime():
    s = np.zeros(int(2.4 * SR))
    for k, m in enumerate([81, 88, 93]):
        c = musicbox(m, 2.2)
        i = int(k * 0.07 * SR)
        s[i : i + len(c)] += c * (0.5 - 0.1 * k)
    return reverb(s, 2.8, 0.5) * 0.6


def s_tremble(sec):
    t = tax(sec)
    r = np.sin(2 * np.pi * 23 * t) * bandpass(noise(sec), 180, 3) * 0.8
    return r * np.minimum(1, t / 0.2) * np.minimum(1, (sec - t) / 0.1)


def s_soft_tock():
    t = tax(0.4)
    return (bandpass(noise(0.4), 600, 7) * dec(len(t), 0.05) * 1.3 + np.sin(2 * np.pi * 440 * t) * dec(len(t), 0.15) * 0.2) * 0.6


def s_rewind(a, z):
    """Reverse + speed-up the score that just played (tape rewind), with a pitch-down tape-stop at the end."""
    sec = T(z) - T(a)
    src0, src1 = int(max(0.0, T(a) - 3.2) * SR), int(T(a) * SR)
    src = (music[0, src0:src1] + music[1, src0:src1]) / 2 + (sfx[0, src0:src1] + sfx[1, src0:src1]) / 2
    src = src[::-1]
    n = int(sec * SR)
    idx = np.cumsum(np.linspace(1.0, 3.6, n))
    idx = np.clip(idx, 0, len(src) - 1).astype(int)
    y = src[idx]
    y = filt(y, 300, 5000)
    y += s_pencil(sec)[:n] * 2.5
    e = np.minimum(1, np.arange(n) / SR / 0.15)
    return np.tanh(y * 1.5) * e * 0.8


def render_sfx():
    B = TL["beats"]
    # hook
    add(sfx, 0.0, s_tremble(T(1)), 0.55)
    for b in B["hook_bumps"]:
        add(sfx, T(b) - 0.25, s_whoosh(0.25), 0.4)
        add(sfx, T(b), s_thud(1.0))
    add(sfx, T(B["hook_slump"]), s_creak(0.5, 180), 0.4)
    # title wipe + pencil draw-in
    add(sfx, T(B["title_wipe"]), s_pencil(0.6), 1.4)
    add(sfx, T(B["child_draw"]), s_pencil(T(2.4)), 1.2)
    for b in B["star_apex"]:
        add(sfx, T(b) + 0.33, s_step(), 0.8)
    add(sfx, T(B["star_freeze"][0]), s_chime(), 0.9)
    add(sfx, T(19.6), s_step(), 0.9)
    # doors
    for d in TL["doors"]:
        add(sfx, T(d["arrive"]) - 0.62, s_whoosh(0.62), 0.55, pan=0.4)
        if d.get("soft_arrive"):
            add(sfx, T(d["arrive"]), s_soft_tock(), 0.9)
        else:
            add(sfx, T(d["arrive"]), s_thud(1.0), 1.0, pan=0.2)
        add(sfx, T(d["plaque"]), s_creak(0.3, 520), 0.25, pan=0.2)
        add(sfx, T(d["reply_at"]), s_pop(), 0.9)
        for c in d["creaks"]:
            add(sfx, T(c), s_creak(0.45 if d["id"] != "d5" else 0.6), 0.75)
        add(sfx, T(d["capture"]) - 0.3, s_whoosh(0.3), 0.3)
        add(sfx, T(d["capture"]), s_click(), 1.0)
        add(sfx, T(d["step"]), s_step(), 0.9)
        add(sfx, T(d["fall"]) - 0.35, s_whoosh(0.35, rise=False), 0.35)
        add(sfx, T(d["fall"]), s_slap(), 0.95)
        if "walk" in d:
            w0, w1 = d["walk"]
            b = w0
            while b < w1:
                add(sfx, T(b), s_step(), 0.35)
                b += 0.5
    # own door
    add(sfx, T(B["own_arrive"]) - 0.6, s_whoosh(0.6), 0.35, pan=0.4)
    add(sfx, T(B["own_arrive"]), s_chime(), 0.7)
    s0, s1 = B["own_strain"]
    add(sfx, T(s0), s_tremble(T(s1) - T(s0)), 0.6)
    for b in B["own_bumps"]:
        add(sfx, T(b) - 0.25, s_whoosh(0.25), 0.35)
        add(sfx, T(b), s_thud(0.95))
    add(sfx, T(B["sit"][0]) + 0.6, s_step(), 0.6)
    # help door
    add(sfx, T(B["help_whoosh"]), s_whoosh(T(B["help_arrive"]) - T(B["help_whoosh"])), 0.7, pan=-0.5)
    add(sfx, T(B["help_arrive"]), s_thud(1.1), 1.0, pan=-0.3)
    add(sfx, T(B["help_twist"]), s_creak(0.22, 340), 0.6)
    add(sfx, T(B["help_capture"]), s_click(), 1.0)
    add(sfx, T(B["help_step"]), s_step(), 0.9)
    add(sfx, T(B["help_fall"]) - 0.35, s_whoosh(0.35, rise=False), 0.35)
    add(sfx, T(B["help_fall"]), s_slap(), 0.95)
    b = B["own_walk"][0] + 0.5
    while b < B["own_walk"][1] - 0.3:
        add(sfx, T(b), s_step(), 0.35)
        b += 0.5
    b = B["exit_walk"][0]
    while b < B["exit_walk"][1]:
        add(sfx, T(b), s_step(), 0.4)
        b += 0.5
    # rewind last (it samples what was rendered before it)
    a, z = B["rewind"]
    add(sfx, T(a), s_rewind(a, z), 0.9)


def write_wav(path, buf):
    y = np.clip(buf, -1, 1)
    pcm = (y.T * 32767).astype("<i2")
    with wave.open(str(path), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    env = render_music()
    render_sfx()
    # only the music before the rewind is mirrored into the rewind; fine.
    m = music * env
    total_len = int(DUR_B * BEAT * SR)
    m = m[:, :total_len]
    s = sfx[:, :total_len]
    # fades
    fz0, fz1 = TL["beats"]["fade_out"]
    a, z = int(T(fz0) * SR), total_len
    fade = np.ones(total_len)
    fade[a:z] = np.linspace(1, 0, z - a) ** 1.5
    m *= fade
    s *= fade
    mix = 0.78 * m + 0.62 * s
    pk = np.max(np.abs(mix)) + 1e-9
    g = 0.89 / pk
    write_wav(OUT / "music.wav", m * g)
    write_wav(OUT / "sfx.wav", s * g)
    write_wav(OUT / "mix.wav", mix * g)
    # loudness-ish report
    rms = np.sqrt(np.mean((mix * g) ** 2))
    print(f"wrote mix.wav  {total_len / SR:.2f}s  rms {20 * np.log10(rms):.1f} dBFS  peak -1 dBFS")
    gen = dict(TL)
    gen["beat_s"] = BEAT
    gen["kick_times"] = [round(x, 4) for x in sorted(set(kick_times))]
    (OUT / "timeline.gen.js").write_text("window.DX_TL=" + json.dumps(gen, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("wrote timeline.gen.js")


if __name__ == "__main__":
    main()
