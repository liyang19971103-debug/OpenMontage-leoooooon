"""Original score for 《白天不属于你》 — synthesized from timeline.json so every hit is frame-locked.

    python projects/night-is-mine/music/synth_music.py

90 BPM, D minor. Motif: a clock tick (tick/tock) that runs through the whole piece.
Sections follow timeline cues:
  intro   0 → turn      vinyl, pad, clock ticks, heartbeat sub
  ask     turn → simple half-time beat, Rhodes
  tension simple → drop  everything stops, ticks + riser
  ledger  drop → left    808 trap groove (the day that is not yours)
  break   left → night   drums out, music box, the "sliver" chime
  night   night → soft   warm boom-bap lo-fi (the night that is yours)
  soft    soft → cta     pad + Rhodes swell, sparkle arpeggio on "自己"
  cta     cta → end      light groove, final chord, last tick

Writes public/mix.wav (music + sfx + VO, ducked), public/stems/*.wav and lib/beatmap.gen.ts.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, fftconvolve

PROJ = Path(__file__).resolve().parents[1]
TL = json.loads((PROJ / "timeline.json").read_text("utf-8"))
SR = 48000
FPS = TL["fps"]
BPM = TL["bpm"]
BEAT = 60 / BPM
S16 = BEAT / 4
BAR_PHASE = 3 * BEAT          # downbeats sit on beat 3, 7, 11 … so the drop (beat 23) is a downbeat
TOTAL = TL["total"] / FPS
N = int(TOTAL * SR) + SR
C = {k: v / FPS for k, v in TL["cues"].items()}
rng = np.random.default_rng(7)


def buf():
    return np.zeros((N, 2))


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def sos(kind, f, order=2):
    if isinstance(f, (list, tuple)):
        return butter(order, [x / (SR / 2) for x in f], btype=kind, output="sos")
    return butter(order, f / (SR / 2), btype=kind, output="sos")


def filt(x, kind, f, order=2):
    return sosfilt(sos(kind, f, order), x, axis=0)


def add(dst, sig, t, gain=1.0, pan=0.0):
    i = int(round(t * SR))
    if i >= N or i + len(sig) <= 0:
        return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1)
    j0 = max(0, -i)
    i0 = max(i, 0)
    n = min(len(sig) - j0, N - i0)
    dst[i0:i0 + n] += sig[j0:j0 + n] * gain


def tt(d):
    return np.arange(int(d * SR)) / SR


# ---------------------------------------------------------------- instruments
def kick(soft=False):
    t = tt(0.45)
    f = 48 + 110 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * (9 if soft else 6.5))
    click = filt(rng.standard_normal(len(t)), "high", 3000) * np.exp(-t * 300) * 0.25
    return np.tanh((s + click) * 1.6) * (0.6 if soft else 0.9)


def b808(f0, dur=1.0):
    t = tt(dur)
    f = f0 * (1 + 1.0 * np.exp(-t * 30))
    ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.exp(-t * 1.6) * (1 - np.exp(-t * 400))
    s = np.tanh(np.sin(ph) * 2.2) * env      # saturation gives phone-speaker harmonics
    rel = np.minimum(1, (dur - t) / 0.05)
    return s * rel * 0.55


def snare(rim=False):
    t = tt(0.3)
    n = filt(rng.standard_normal(len(t)), "band", [1400, 7000]) * np.exp(-t * (30 if rim else 17))
    tone = np.sin(2 * np.pi * 185 * t) * np.exp(-t * 40)
    return (n * (0.5 if rim else 0.9) + tone * 0.5) * (0.45 if rim else 0.8)


def clap():
    t = tt(0.35)
    out = np.zeros(len(t))
    for d in (0, 0.011, 0.023):
        i = int(d * SR)
        seg = filt(rng.standard_normal(len(t) - i), "band", [900, 4000]) * np.exp(-t[: len(t) - i] * 22)
        out[i:] += seg
    return out * 0.5


def hat(open_=False):
    t = tt(0.25 if open_ else 0.06)
    n = filt(rng.standard_normal(len(t)), "high", 7500) * np.exp(-t * (12 if open_ else 70))
    return n * 0.32


def tick(hi=True):
    t = tt(0.06)
    n = filt(rng.standard_normal(len(t)), "band", [2200, 6000]) * np.exp(-t * 260)
    body = np.sin(2 * np.pi * (2100 if hi else 1500) * t) * np.exp(-t * 160)
    wood = np.sin(2 * np.pi * (820 if hi else 620) * t) * np.exp(-t * 90)
    return (n * 0.6 + body * 0.5 + wood * 0.35) * 0.5


def rhodes(m, dur, vel=1.0):
    f = midi(m)
    t = tt(dur + 1.2)
    I = 1.8 * np.exp(-t * 3.5) + 0.25
    mod = np.sin(2 * np.pi * f * t) * I
    car = np.sin(2 * np.pi * f * t + mod)
    tine = np.sin(2 * np.pi * f * 7.0 * t) * np.exp(-t * 28) * 0.12
    env = np.exp(-t * 0.9) * (1 - np.exp(-t * 300))
    rel = np.clip((dur + 1.2 - t) / 1.2, 0, 1) ** 2
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.2 * t)
    s = (car + tine) * env * rel
    l = s * (1 + 0.12 * np.sin(2 * np.pi * 4.2 * t))
    r = s * (1 - 0.12 * np.sin(2 * np.pi * 4.2 * t))
    del trem
    return np.stack([l, r], 1) * 0.16 * vel


def pad(ms, dur, cutoff=1400, att=0.9):
    t = tt(dur + 1.5)
    out = np.zeros((len(t), 2))
    for m in ms:
        f = midi(m)
        for k, det in enumerate((-0.006, 0.0, 0.0065)):
            ph = (f * (1 + det) * t + rng.random()) % 1.0
            saw = 2 * ph - 1
            out[:, k % 2] += saw
            out[:, (k + 1) % 2] += saw * 0.4
    out = filt(out, "low", cutoff, 2)
    env = np.minimum(1, t / att) * np.clip((dur + 1.5 - t) / 1.5, 0, 1)
    return out * env[:, None] * 0.035


def bell(m, dur=2.5, g=1.0):
    f = midi(m)
    t = tt(dur)
    s = (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.6)
         + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 3.5)
         + 0.2 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 7))
    return s * (1 - np.exp(-t * 500)) * 0.2 * g


def riser(dur):
    t = tt(dur)
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    seg = int(0.05 * SR)
    for i in range(0, len(t), seg):
        fc = 300 * (20 ** (i / len(t)))
        out[i:i + seg] = filt(n[i:i + seg + 0], "band", [fc * 0.7, min(fc * 1.4, 20000)])[: len(out[i:i + seg])]
    env = (t / dur) ** 2.2
    return out * env * 0.5


def rev_cymbal(dur):
    t = tt(dur)
    n = filt(rng.standard_normal(len(t)), "high", 5000)
    return n * np.exp((t - dur) * 4.5) * 0.35


def impact():
    t = tt(2.2)
    f = 30 + 70 * np.exp(-t * 6)
    s = np.tanh(np.sin(2 * np.pi * np.cumsum(f) / SR) * 3) * np.exp(-t * 1.8)
    n = filt(rng.standard_normal(len(t)), "low", 2500) * np.exp(-t * 6) * 0.6
    return (s + n) * 0.8


def whoosh(dur=0.5, up=True):
    t = tt(dur)
    n = rng.standard_normal(len(t))
    out = np.zeros(len(t))
    seg = int(0.02 * SR)
    for i in range(0, len(t), seg):
        x = i / len(t)
        fc = 400 * (10 ** (x if up else 1 - x))
        out[i:i + seg] = filt(n[i:i + seg], "band", [fc * 0.6, min(fc * 1.6, 20000)])
    env = np.sin(np.pi * t / dur) ** 2
    return out * env * 0.4


def stamp():
    t = tt(0.4)
    thud = np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 50)) * t) * np.exp(-t * 18)
    slap = filt(rng.standard_normal(len(t)), "band", [500, 3500]) * np.exp(-t * 45)
    return np.tanh((thud * 1.2 + slap * 0.8) * 1.5) * 0.6


def buzz():  # phone vibrating twice
    t = tt(0.9)
    gate = ((t % 0.45) < 0.28).astype(float)
    s = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.5 + np.sin(2 * np.pi * 300 * t) * 0.3
    return filt(s * gate, "band", [120, 900]) * 0.35


def alarm():
    t = tt(0.9)
    gate = ((t * 16) % 1 < 0.5).astype(float)
    s = np.sin(2 * np.pi * 2300 * t) * 0.5 + np.sin(2 * np.pi * 3450 * t) * 0.25
    return s * gate * np.exp(-t * 2.5) * 0.22


def rumble(dur=1.6):
    t = tt(dur)
    n = filt(rng.standard_normal(len(t)), "low", 220)
    clack = np.zeros(len(t))
    for c in (0.15, 0.32, 0.95, 1.12):
        i = int(c * SR)
        clack[i:i + 2400] += filt(rng.standard_normal(2400), "band", [300, 1500]) * np.exp(-np.arange(2400) / SR * 40)
    return (n * 1.4 + clack * 0.8) * np.sin(np.pi * t / dur) * 0.35


def switch():
    t = tt(0.08)
    return filt(rng.standard_normal(len(t)), "band", [1500, 6000]) * np.exp(-t * 120) * 0.5


def keys_typing(dur=1.0):
    out = np.zeros(int(dur * SR))
    for k in range(int(dur * 11)):
        t0 = k / 11 + rng.random() * 0.03
        i = int(t0 * SR)
        L = 1500
        if i + L < len(out):
            out[i:i + L] += filt(rng.standard_normal(L), "band", [1800, 7000]) * np.exp(-np.arange(L) / SR * 90) * (0.5 + rng.random() * 0.5)
    return out * 0.3


def sigh_thump():
    t = tt(0.6)
    thud = np.sin(2 * np.pi * (55 + 40 * np.exp(-t * 20)) * t) * np.exp(-t * 9)
    cloth = filt(rng.standard_normal(len(t)), "band", [200, 1500]) * np.exp(-t * 12) * 0.4
    return (thud + cloth) * 0.6


def vinyl(dur):
    n = int(dur * SR)
    hiss = filt(rng.standard_normal(n), "band", [800, 6000]) * 0.006
    pops = np.zeros(n)
    idx = rng.integers(0, n, int(dur * 7))
    pops[idx] = rng.standard_normal(len(idx)) * 0.4
    pops = filt(pops, "band", [1000, 8000])
    return np.stack([hiss + pops, hiss * 0.9 + np.roll(pops, 37)], 1)


def reverb(x, secs=2.4, wet=0.25, lp=6000):
    t = tt(secs)
    ir = rng.standard_normal((len(t), 2)) * np.exp(-t * 6.9 / secs)[:, None]
    ir = filt(ir, "low", lp)
    ir[: int(0.012 * SR)] = 0
    y = np.stack([fftconvolve(x[:, c], ir[:, c])[: len(x)] for c in (0, 1)], 1)
    y *= np.sqrt(np.mean(x ** 2) + 1e-12) / (np.sqrt(np.mean(y ** 2)) + 1e-12)
    return x * (1 - wet) + y * wet


# ---------------------------------------------------------------- harmony
LEDGER = [  # (bass midi, chord voicing)
    (38, [50, 53, 57, 60, 64]),    # Dm9
    (34, [50, 53, 57, 60]),        # Bbmaj9
    (31, [53, 57, 58, 62]),        # Gm9
    (33, [55, 57, 61, 64]),        # A7
]
NIGHT = [
    (34, [50, 53, 57, 60, 65]),    # Bbmaj9
    (33, [52, 55, 57, 60]),        # Am7
    (38, [50, 53, 57, 60, 64]),    # Dm9
    (36, [53, 57, 60, 64]),        # Fmaj7/C
]


def bar_index(t):
    return int(np.floor((t - BAR_PHASE) / (4 * BEAT) + 1e-6))


def bar_time(n):
    return BAR_PHASE + n * 4 * BEAT


def bars_between(t0, t1):
    n = bar_index(t0)
    while bar_time(n) < t1 - 1e-6:
        yield n, max(bar_time(n), t0), min(bar_time(n + 1), t1)
        n += 1


def section(t):
    for name, a, b in SECTIONS:
        if a <= t < b:
            return name
    return "end"


SECTIONS = [
    ("intro", 0, C["turn"]), ("ask", C["turn"], C["simple"]), ("tension", C["simple"], C["drop"]),
    ("ledger", C["drop"], C["left"]), ("break", C["left"], C["night"]), ("night", C["night"], C["soft"]),
    ("soft", C["soft"], C["cta"]), ("cta", C["cta"], TOTAL),
]

drums, bass, keys, padb, fx, sfx = buf(), buf(), buf(), buf(), buf(), buf()
EV = {"kick": [], "snare": [], "hat": [], "tick": [], "hit": [], "chord": []}


def ev(k, t, w=1.0):
    EV[k].append((round(t * FPS), w))


# ---- clock ticks: the motif. Every beat in intro/tension/break, offbeats elsewhere, quiet under grooves
b = 0
while b * BEAT < TOTAL - 0.3:
    t = b * BEAT
    sec = section(t)
    g = {"intro": 0.9, "ask": 0.45, "tension": 1.1, "ledger": 0.25, "break": 0.8, "night": 0.3, "soft": 0.55, "cta": 0.3}.get(sec, 0)
    if sec == "tension" and t > C["drop"] - BEAT * 0.75:
        g = 0                                   # one beat of dead air before the drop
    if g:
        add(fx, tick(b % 2 == 0), t, g, pan=0.25 if b % 2 else -0.25)
        ev("tick", t, g)
    b += 1

# ---- heartbeat sub in intro
for n, a, z in bars_between(0, C["turn"]):
    for off, w in ((0, 1.0), (0.28, 0.6)):
        tt0 = bar_time(n) + off
        if 0 <= tt0 < C["turn"]:
            add(drums, kick(True), tt0, 0.55 * w)
            ev("kick", tt0, 0.5 * w)

# ---- pads & keys per section
def play_chords(prog, t0, t1, keys_vel=1.0, pad_cut=1400, pad_gain=1.0, comp=False, offset=0):
    for n, a, z in bars_between(t0, t1):
        bass_m, ch = prog[(n + offset) % len(prog)]
        add(padb, pad(ch, z - a, pad_cut), a, pad_gain)
        ev("chord", a, 1)
        if keys_vel:
            if comp:   # rhythmic comping: hit on 1 and the "and" of 2
                for step, v in ((0, 1.0), (6, 0.7), (11, 0.55)):
                    ts = bar_time(n) + step * S16
                    if a - 1e-6 <= ts < z:
                        for k, m in enumerate(ch):
                            add(keys, rhodes(m, 0.45, keys_vel * v), ts + k * 0.008)
            else:
                for k, m in enumerate(ch):
                    add(keys, rhodes(m, z - a, keys_vel), a + k * 0.03)


play_chords(LEDGER, 0.0, C["turn"], keys_vel=0.0, pad_cut=900, pad_gain=0.9)
play_chords(LEDGER, C["turn"], C["simple"], keys_vel=0.8, pad_cut=1200)
play_chords(LEDGER, C["drop"], C["left"], keys_vel=0.85, pad_cut=1800, comp=True, offset=0)
play_chords(NIGHT, C["left"], C["night"], keys_vel=0.0, pad_cut=1000, pad_gain=1.1)
play_chords(NIGHT, C["night"], C["soft"], keys_vel=1.0, pad_cut=1500)
play_chords(NIGHT, C["soft"], C["cta"], keys_vel=0.8, pad_cut=1100, pad_gain=1.3)
play_chords(NIGHT, C["cta"], TOTAL - 0.4, keys_vel=0.9, pad_cut=1500)

# sparse Rhodes melody in the intro (D A F E …)
for k, (beat_off, m) in enumerate([(1, 69), (2.5, 65), (4, 64), (5.5, 62)]):
    add(keys, rhodes(m, 0.9, 0.55), beat_off * BEAT, pan=0.2)

# ---- bass lines
for n, a, z in bars_between(C["turn"], C["simple"]):
    add(bass, b808(midi(LEDGER[n % 4][0] + 12), z - a), a, 0.7)
for n, a, z in bars_between(C["drop"], C["left"]):
    bm = LEDGER[n % 4][0] + 12
    add(bass, b808(midi(bm), 4 * BEAT * 0.7), a, 1.0)
    ts = bar_time(n) + 10 * S16
    if a <= ts < z:
        add(bass, b808(midi(bm), 0.5), ts, 0.8)
for n, a, z in list(bars_between(C["night"], C["soft"])) + list(bars_between(C["cta"], TOTAL - 0.4)):
    bm = NIGHT[n % 4][0] + 12
    add(bass, b808(midi(bm), z - a - 0.05), a, 0.75)

# ---- drums
def groove(t0, t1, kicks, snares, hats16=False, rim=False, gain=1.0, clapx=False, roll_every=4):
    for n, a, z in bars_between(t0, t1):
        for step in range(16):
            ts = bar_time(n) + step * S16 + (0.11 * S16 if step % 2 else 0)
            if not (a - 1e-6 <= ts < z):
                continue
            if step in kicks:
                add(drums, kick(), ts, gain)
                ev("kick", ts, gain)
            if step in snares:
                add(drums, snare(rim), ts, gain)
                if clapx:
                    add(drums, clap(), ts + 0.004, gain * 0.8)
                ev("snare", ts, gain)
            if hats16 or step % 2 == 0:
                v = 0.55 + 0.45 * (step % 4 == 0)
                add(drums, hat(), ts, gain * v, pan=0.3)
                ev("hat", ts, v)
        # hat roll (triplet 32nds) every `roll_every` bars in the trap groove
        if hats16 and n % roll_every == roll_every - 1:
            for k in range(6):
                ts = bar_time(n) + 12 * S16 + k * (S16 * 4 / 6) / 2
                add(drums, hat(), ts, gain * 0.5, pan=-0.3)


groove(C["turn"] + 0.35, C["simple"], kicks=(0, 10), snares=(8,), gain=0.7)
groove(C["drop"], C["left"], kicks=(0, 7, 10), snares=(8,), hats16=True, clapx=True, gain=1.0)
groove(C["night"] + 4 * BEAT, C["soft"], kicks=(0, 7, 10), snares=(4, 12), rim=True, gain=0.7)
groove(C["cta"], TOTAL - 1.2, kicks=(0, 10), snares=(4, 12), rim=True, gain=0.6)

# ---- transitions / FX
add(fx, rev_cymbal(1.4), C["turn"] - 1.4, 0.9)
t = tt(0.6)
brake = np.sin(2 * np.pi * np.cumsum(420 * np.exp(-t * 6) + 30) / SR) * np.exp(-t * 3) * 0.4
add(fx, brake, C["turn"] - 0.05, 0.8)
add(fx, impact() * 0.6, C["turn"] + 0.05)
ev("hit", C["turn"], 0.8)
add(fx, riser(C["drop"] - C["simple"] - BEAT * 0.75), C["simple"], 0.9)
add(fx, impact(), C["drop"], 1.0)
add(fx, rev_cymbal(1.2), C["drop"] - 1.2 - BEAT * 0.75, 0.6)
ev("hit", C["drop"], 1.0)
add(fx, bell(86, 3.5, 1.2), C["sliver"])          # the sliver chime
add(fx, bell(81, 3.0, 0.8), C["sliver"] + BEAT / 2)
ev("hit", C["sliver"], 0.6)
add(fx, whoosh(0.8, False), C["night"] - 0.6, 0.7)
# music box melody over the break
for k, m in enumerate([74, 77, 81, 79, 77, 74]):
    add(keys, bell(m, 1.6, 0.6), C["left"] + 1.0 + k * BEAT * 0.75, pan=-0.2 + 0.08 * k)
# sparkle arpeggio when the windows light up
for k, m in enumerate([62, 65, 69, 72, 74, 77, 81, 84, 86, 89]):
    add(fx, bell(m, 2.0, 0.7), C["self"] - 0.2 + k * S16, pan=-0.6 + 0.13 * k)
ev("hit", C["self"], 0.7)
add(fx, bell(74, 4, 1.0), TOTAL - 1.9)
add(fx, tick(True), TOTAL - 0.6, 1.2)

# ---- SFX that illustrate the ledger
L = {l["id"]: l for l in TL["lines"]}
CUE_SFX = [
    (C["c7"], alarm, 0.9), (C["c8"], rumble, 0.9), (C["c9"], keys_typing, 0.8),
    (C["c18"], buzz, 1.0), (C["chome"], sigh_thump, 1.0),
]
for tc, fn, g in CUE_SFX:
    add(sfx, fn(), tc - 0.05, g)
    add(sfx, stamp(), tc, 0.9)
    ev("hit", tc, 0.9)
add(sfx, switch(), C["night"], 0.8)
add(sfx, stamp(), C["revenge"], 0.7)
ev("hit", C["revenge"], 0.7)
add(sfx, whoosh(0.45, True), C["ask"] - 0.3, 0.5)
add(sfx, whoosh(0.5, True), C["ledger"] - 0.35, 0.5)
add(sfx, whoosh(0.6, False), C["cta"] - 0.4, 0.5)

# vinyl bed (everywhere except the ledger, where the day is clean and harsh)
vin = vinyl(TOTAL)
vg = np.ones(len(vin))
tv = np.arange(len(vin)) / SR
vg[(tv >= C["drop"]) & (tv < C["left"])] = 0.25
add(fx, vin * vg[:, None], 0, 1.0)

# ---------------------------------------------------------------- mix
music = (drums * 0.9 + bass * 0.85 + reverb(keys, 2.2, 0.3) * 1.0 + reverb(padb, 3.0, 0.4) * 1.0
         + reverb(fx, 2.6, 0.22) * 0.9)
music = filt(music, "high", 28)
# late-night warmth: lowpass the night section more
tm = np.arange(N) / SR

# VO track
vo = buf()
for l in TL["lines"]:
    x, sr = sf.read(PROJ / "public/vo" / f"{l['id']}.wav")
    assert sr == SR
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    add(vo, x, l["start"] / FPS, 1.0)

# duck music under VO (smoothed envelope, -8 dB)
act = np.zeros(N)
for l in TL["lines"]:
    act[int(l["start"] / FPS * SR): int((l["end"] / FPS + 0.08) * SR)] = 1
k = int(0.12 * SR)
act = np.convolve(act, np.ones(k) / k, mode="same")
duck = 1 - act * (1 - 10 ** (-8 / 20))
music *= duck[:, None]


def norm_peak(x, p=0.9):
    return x / (np.max(np.abs(x)) + 1e-9) * p


def lufs_gain(x, target):
    r = np.sqrt(np.mean(x[np.abs(x).max(1) > 1e-4] ** 2) + 1e-12)
    return 10 ** ((target - 20 * np.log10(r)) / 20)


mus_g = lufs_gain(music, -27)       # music bed sits ~11 dB under the voice
vo_g = lufs_gain(vo, -16.5)
sfx_g = lufs_gain(sfx, -26)
master = music * mus_g + vo * vo_g + sfx * sfx_g
master = np.tanh(master * 1.1) / 1.1
master = norm_peak(master, 0.80)   # ≈ -14 LUFS integrated
fade = np.clip((TOTAL - tm) / 0.6, 0, 1)
master *= fade[:, None]
master = master[: int(TOTAL * SR)]

out = PROJ / "public"
(out / "stems").mkdir(parents=True, exist_ok=True)
sf.write(out / "mix.wav", master, SR, subtype="PCM_16")
sf.write(out / "stems/music.wav", norm_peak(music * mus_g, 0.9)[: len(master)], SR, subtype="PCM_16")

# ---------------------------------------------------------------- beatmap for visuals
nF = TL["total"]


def env_from(events, decay):
    e = np.zeros(nF)
    for f, w in events:
        for d in range(0, 24):
            if 0 <= f + d < nF:
                e[f + d] = max(e[f + d], w * np.exp(-d / decay))
    return e


kick_e = env_from(EV["kick"], 3.0)
snare_e = env_from(EV["snare"], 3.5)
tick_e = env_from(EV["tick"], 2.0)
hit_e = env_from(EV["hit"], 6.0)
rms = np.array([np.sqrt(np.mean(music[int(f / FPS * SR): int((f + 1) / FPS * SR)] ** 2) + 1e-12) for f in range(nF)])
energy = np.clip(rms / np.percentile(rms, 98), 0, 1)


def arr(a):
    return "[" + ",".join(f"{v:.3f}".rstrip("0").rstrip(".") if v else "0" for v in a) + "]"


ts = ["// generated by music/synth_music.py — do not edit", f"export const TOTAL = {nF};",
      f"export const KICK = {arr(kick_e)};", f"export const SNARE = {arr(snare_e)};",
      f"export const TICK = {arr(tick_e)};", f"export const HIT = {arr(hit_e)};",
      f"export const ENERGY = {arr(energy)};",
      f"export const KICK_FRAMES = {json.dumps(sorted({f for f, _ in EV['kick']}))};",
      f"export const SNARE_FRAMES = {json.dumps(sorted({f for f, _ in EV['snare']}))};",
      f"export const TICK_FRAMES = {json.dumps(sorted({f for f, _ in EV['tick']}))};",
      f"export const HIT_FRAMES = {json.dumps(sorted({f for f, _ in EV['hit']}))};"]
(PROJ / "lib/beatmap.gen.ts").write_text("\n".join(ts) + "\n")

# section loudness report
for name, a, z in SECTIONS:
    seg = master[int(a * SR): int(z * SR)]
    print(f"{name:8s} {a:6.2f}-{z:6.2f}s  rms {20 * np.log10(np.sqrt(np.mean(seg ** 2)) + 1e-9):6.1f} dB")
print("wrote", out / "mix.wav", f"{len(master) / SR:.2f}s")
