"""《一个点 ONE DOT》— deterministic soundtrack synthesizer.

120 BPM, 30 fps  ->  1 beat = 0.5 s = 15 frames, 1 bar = 2 s = 60 frames.
Every musical event sits on this grid, and the Remotion composition derives
all motion from the very same grid (see ../timeline.ts). That shared grid is
what makes the picture "breathe" with the music.

Arrangement (bars, 2 s each)
  0-2   HOOK      heartbeat (lub-dub) + paper noise + FM ping on the dot
  3-8   POINT     FM-bell arpeggio (each note = a new dot), kick enters, hats from bar 7
  9-14  LINE      4-on-floor, 16th hats, sub bass line (lines ride the bass)
  15-20 PLANE     + clap on 2 & 4, chord stabs (planes slam on stabs)
  21-23 VOLUME    build: snare roll 4ths->8ths->16ths, riser, last beat silent
  24-31 DROP      impact, full groove, sidechained bass, tape-stop at the end
  32-36 OUTRO     heartbeat + pad, final ping at bar 36 (72 s) -> ring out to 75 s

Run:  python make_music.py  [out_dir]
Writes  music_master.wav  +  beatmap.json
Deps:   numpy, scipy, soundfile
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

SR = 48000
BPM = 120
BEAT = 60.0 / BPM          # 0.5 s
BAR = 4 * BEAT             # 2 s
TOTAL = 75.0
N = int(TOTAL * SR)
rng = np.random.default_rng(20261130)

# ---------------------------------------------------------------- helpers

def t_of(bar: float, beat: float = 0.0) -> float:
    return bar * BAR + beat * BEAT


def midi(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def env_exp(n: int, decay_s: float, attack_s: float = 0.002) -> np.ndarray:
    t = np.arange(n) / SR
    a = np.clip(t / max(attack_s, 1e-6), 0, 1)
    return a * np.exp(-t / decay_s)


def place(buf: np.ndarray, sig: np.ndarray, t0: float, gain: float = 1.0) -> None:
    i = int(round(t0 * SR))
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def bandpass(x, lo, hi, order=2):
    sos = signal.butter(order, [lo, hi], btype="band", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def highpass(x, f, order=2):
    sos = signal.butter(order, f, btype="high", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def lowpass(x, f, order=2):
    sos = signal.butter(order, f, btype="low", fs=SR, output="sos")
    return signal.sosfilt(sos, x)


def swept(x, cutoffs, kind="band", width=1.8):
    """Time-varying filter: filter per segment, crossfade between neighbours (click-free)."""
    n = len(x)
    segs = len(cutoffs)
    outs = []
    for c in cutoffs:
        if kind == "band":
            outs.append(bandpass(x, c, min(c * width, SR / 2 - 100)))
        else:
            outs.append(lowpass(x, c))
    pos = np.linspace(0, segs - 1, n)
    i0 = np.floor(pos).astype(int)
    i1 = np.minimum(i0 + 1, segs - 1)
    w = pos - i0
    stack = np.stack(outs)
    idx = np.arange(n)
    return stack[i0, idx] * (1 - w) + stack[i1, idx] * w


def saw(phase):
    return 2.0 * (phase - np.floor(phase + 0.5))


def reverb_ir(seconds=2.4, damp=3.2, seed=7):
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir_l = r.standard_normal(n) * np.exp(-damp * t)
    ir_r = r.standard_normal(n) * np.exp(-damp * t)
    # darken the tail
    ir_l = lowpass(ir_l, 6500)
    ir_r = lowpass(ir_r, 6500)
    ir_l[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    ir_r[: int(0.012 * SR)] *= np.linspace(0, 1, int(0.012 * SR))
    return ir_l / np.abs(ir_l).sum() * 40, ir_r / np.abs(ir_r).sum() * 40


IR_L, IR_R = reverb_ir()


def reverb(mono: np.ndarray, wet: float) -> np.ndarray:
    l = signal.fftconvolve(mono, IR_L)[: len(mono)]
    r = signal.fftconvolve(mono, IR_R)[: len(mono)]
    return np.stack([mono + wet * l, mono + wet * r], axis=1)


# ---------------------------------------------------------------- voices

def kick(punch=1.0):
    n = int(0.55 * SR)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.035) * punch
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.32)
    click = highpass(rng.standard_normal(n), 2500) * np.exp(-t / 0.004) * 0.35
    k = body + click
    return np.tanh(k * 1.6) * 0.9


def heartbeat():
    """lub-dub: two soft low thumps 0.22 s apart."""
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for off, amp, f0 in ((0.0, 1.0, 62), (0.22, 0.62, 70)):
        i = int(off * SR)
        tt = t[: n - i]
        f = f0 + 40 * np.exp(-tt / 0.03)
        ph = 2 * np.pi * np.cumsum(f) / SR
        out[i:] += np.sin(ph) * np.exp(-tt / 0.16) * amp
    return lowpass(out, 220) * 1.3


def clap():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    e = np.zeros(n)
    for k, off in enumerate((0.0, 0.011, 0.022)):
        i = int(off * SR)
        e[i:] += np.exp(-(t[: n - i]) / (0.006 if k < 2 else 0.16))
    x = bandpass(noise, 900, 4200) * e
    return x * 0.55


def snare(amp=1.0):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.05) * 0.4
    nz = bandpass(rng.standard_normal(n), 1500, 7000) * np.exp(-t / 0.07)
    return (tone + nz) * 0.45 * amp


def hat(open_=False):
    n = int((0.32 if open_ else 0.06) * SR)
    t = np.arange(n) / SR
    x = highpass(rng.standard_normal(n), 7500, 4)
    return x * np.exp(-t / (0.11 if open_ else 0.018)) * (0.20 if open_ else 0.16)


def fm_bell(freq, dur=1.2, index=2.4, ratio=3.5, amp=0.25):
    n = int(dur * SR)
    t = np.arange(n) / SR
    I = index * np.exp(-t / 0.18)
    x = np.sin(2 * np.pi * freq * t + I * np.sin(2 * np.pi * freq * ratio * t))
    return x * env_exp(n, dur * 0.28, 0.001) * amp


def pluck(freq, dur=0.32, cutoff=3200, amp=0.22):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = 0.5 * saw(freq * t) + 0.5 * saw(freq * 1.006 * t)
    # time-varying lowpass approximated by blending
    bright = lowpass(x, cutoff)
    dark = lowpass(x, 600)
    k = np.exp(-t / 0.05)
    y = bright * k + dark * (1 - k)
    return y * env_exp(n, dur * 0.4, 0.002) * amp


def stab(midis, dur=0.42, amp=0.26):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in midis:
        f = midi(m)
        for d in (-0.08, 0.0, 0.07):
            x += saw(f * 2 ** (d / 12) * t + rng.random())
    x /= 3 * len(midis)
    y = swept(x, [5200, 2600, 1500, 1000, 800], kind="low")
    return y * env_exp(n, dur * 0.35, 0.003) * amp * 2.2


def pad(midis, dur, amp=0.10):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for m in midis:
        f = midi(m)
        for d in (-0.12, -0.04, 0.05, 0.11):
            x += saw(f * 2 ** (d / 12) * t + rng.random())
    x = lowpass(x / (4 * len(midis)), 1400)
    a = np.clip(t / 0.6, 0, 1) * np.clip((dur - t) / 0.8, 0, 1)
    return x * a * amp * 2.5


def sub_note(freq, dur, amp=0.42):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * saw(freq * t)
    x = lowpass(x, 260)
    a = np.clip(t / 0.005, 0, 1) * np.clip((dur - t) / 0.02, 0, 1)
    return x * a * amp


def riser(dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    p = t / dur
    nz = rng.standard_normal(n)
    out = swept(nz, [300 * (40 ** (k / 15)) for k in range(16)])
    f = 110 * 2 ** (p * 3)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
    return (out * 0.5 + tone) * (p ** 2) * 0.55


def impact():
    n = int(2.6 * SR)
    t = np.arange(n) / SR
    f = 32 + 90 * np.exp(-t / 0.08)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.9)
    nz = lowpass(rng.standard_normal(n), 2500) * np.exp(-t / 0.35) * 0.35
    return np.tanh((boom + nz) * 1.4) * 0.9


def whoosh(dur=0.5, up=True):
    n = int(dur * SR)
    t = np.arange(n) / SR
    p = t / dur
    nz = rng.standard_normal(n)
    qs = [k / 9 for k in range(10)]
    out = swept(nz, [400 * (14 ** (q if up else 1 - q)) for q in qs], width=2.2)
    shape = np.sin(np.pi * p) ** 2
    return out * shape * 0.28


def tick():
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.004) * 0.18


# ---------------------------------------------------------------- harmony
# D minor:  Dm(add9) | Bbmaj7 | F(add9) | C(sus2)   — one chord per bar
CHORDS = [
    [50, 57, 62, 64, 65],   # D2 A2 D3 E3 F3
    [46, 53, 57, 62, 65],   # Bb1 F2 A2 D3 F3
    [41, 53, 57, 60, 67],   # F1 F2 A2 C3 G3
    [48, 55, 60, 62, 67],   # C2 G2 C3 D3 G3
]
ROOTS = [38, 34, 41, 36]          # D1.. as MIDI for sub (D2=38)
ARP = [  # 8 eighth-notes per bar, upper register
    [74, 77, 81, 76, 74, 81, 77, 76],
    [74, 77, 81, 82, 77, 81, 74, 77],
    [72, 77, 79, 81, 77, 72, 79, 77],
    [72, 74, 79, 76, 74, 79, 72, 81],
]

# ---------------------------------------------------------------- arrange

def build():
    drums = np.zeros(N)
    bass = np.zeros(N)
    music = np.zeros(N)       # tonal, to be reverbed
    fx = np.zeros(N)          # risers / impacts / whooshes
    side = np.ones(N)         # sidechain gain from kicks
    events: dict[str, list[float]] = {k: [] for k in (
        "heart", "kick", "clap", "snare", "hat", "ping", "stab", "impact", "whoosh", "tick")}

    def add_kick(t0, punch=1.0, gain=1.0):
        place(drums, kick(punch), t0, gain)
        events["kick"].append(t0)
        i = int(t0 * SR)
        L = int(0.32 * SR)
        j = min(N, i + L)
        curve = 1 - 0.78 * np.exp(-np.arange(j - i) / (0.09 * SR))
        side[i:j] = np.minimum(side[i:j], curve)

    # ---- HOOK bars 0-2 : heartbeat every 2 beats, ping on bar starts
    for bar in range(0, 3):
        for b in (0, 2):
            t0 = t_of(bar, b)
            place(drums, heartbeat(), t0, 0.95)
            events["heart"].append(t0)
    for t0, m in ((t_of(0, 0), 86), (t_of(1, 0), 81), (t_of(2, 0), 86), (t_of(2, 2), 89)):
        place(music, fm_bell(midi(m), 2.0, amp=0.20), t0)
        events["ping"].append(t0)
    place(music, pad(CHORDS[0][1:], 6.0, 0.06), 0.0)

    # ---- POINT bars 3-8 : arpeggio pings, kick enters
    for bar in range(3, 9):
        c = (bar - 3) % 4
        density = 2 if bar == 3 else 4 if bar == 4 else 8
        for k in range(8):
            if k % (8 // density):
                continue
            t0 = t_of(bar, k * 0.5)
            place(music, fm_bell(midi(ARP[c][k]), 0.9, index=1.8, amp=0.16), t0)
            events["ping"].append(t0)
        place(music, pad(CHORDS[c][1:], BAR, 0.05), t_of(bar))
        kicks = (0, 2) if bar < 5 else (0, 1, 2, 3)
        for b in kicks:
            add_kick(t_of(bar, b), gain=0.85 if bar < 5 else 1.0)
        if bar >= 7:
            for k in range(4):
                place(drums, hat(), t_of(bar, k + 0.5))
                events["hat"].append(t_of(bar, k + 0.5))
    place(fx, whoosh(0.5, True), t_of(9) - 0.5)
    events["whoosh"].append(t_of(9) - 0.5)

    # ---- LINE bars 9-14 : 16th hats, bass line
    for bar in range(9, 15):
        c = (bar - 9) % 4
        for b in range(4):
            add_kick(t_of(bar, b))
        for s in range(16):
            t0 = t_of(bar, s * 0.25)
            g = 1.0 if s % 2 else 0.55
            if s % 4 == 2:
                place(drums, hat(True), t0, 0.8)
            else:
                place(drums, hat(), t0, g)
            events["hat"].append(t0)
        # bass: offbeat 8ths (classic pumping line)
        for k in range(8):
            if k % 2 == 1 or k in (0,):
                f = midi(ROOTS[c] + (12 if k == 5 else 0))
                place(bass, sub_note(f, 0.24), t_of(bar, k * 0.5))
        for k in (0, 3, 6):
            place(music, pluck(midi(ARP[c][k] - 12), 0.3), t_of(bar, k * 0.5))
        place(music, pad(CHORDS[c][1:], BAR, 0.055), t_of(bar))
    place(fx, whoosh(0.5, True), t_of(15) - 0.5)
    events["whoosh"].append(t_of(15) - 0.5)

    # ---- PLANE bars 15-20 : clap 2&4, stabs
    STAB_POS = (0, 1.5, 3.0)
    for bar in range(15, 21):
        c = (bar - 15) % 4
        for b in range(4):
            add_kick(t_of(bar, b))
        for b in (1, 3):
            place(drums, clap(), t_of(bar, b))
            events["clap"].append(t_of(bar, b))
        for s in range(8):
            place(drums, hat(s % 2 == 1), t_of(bar, s * 0.5), 0.8)
            events["hat"].append(t_of(bar, s * 0.5))
        for sp in STAB_POS:
            place(music, stab([m + 12 for m in CHORDS[c][2:]]), t_of(bar, sp))
            events["stab"].append(t_of(bar, sp))
        for k in range(8):
            if k % 2 == 1:
                place(bass, sub_note(midi(ROOTS[c]), 0.24), t_of(bar, k * 0.5))
        place(music, pad(CHORDS[c][1:], BAR, 0.045), t_of(bar))

    # ---- VOLUME bars 21-23 : build
    rolls = {21: 1.0, 22: 0.5, 23: 0.25}
    for bar, step in rolls.items():
        n_hits = int(4 / step)
        for i in range(n_hits):
            b = i * step
            if bar == 23 and b >= 3.0:
                break                      # last beat silent: the gap
            amp = 0.45 + 0.55 * ((bar - 21) * 4 + b) / 12
            place(drums, snare(amp), t_of(bar, b))
            events["snare"].append(t_of(bar, b))
        if bar < 23:
            for b in (0, 2):
                add_kick(t_of(bar, b), gain=0.9)
        place(music, pad(CHORDS[3][1:], BAR, 0.07), t_of(bar))
        for b in range(4):
            place(bass, sub_note(midi(ROOTS[3]), 0.45, 0.32), t_of(bar, b))
    r = riser(t_of(23, 3) - t_of(21))
    place(fx, r, t_of(21))
    # silence the last beat of bar 23 except a single tick
    events["tick"].append(t_of(23, 3))
    place(fx, tick(), t_of(23, 3), 1.6)

    # ---- DROP bars 24-31
    place(fx, impact(), t_of(24))
    events["impact"].append(t_of(24))
    for bar in range(24, 32):
        c = (bar - 24) % 4
        for b in range(4):
            add_kick(t_of(bar, b), punch=1.15)
        for b in (1, 3):
            place(drums, clap(), t_of(bar, b), 1.1)
            events["clap"].append(t_of(bar, b))
        for s in range(16):
            t0 = t_of(bar, s * 0.25)
            if s % 4 == 2:
                place(drums, hat(True), t0, 0.9)
            else:
                place(drums, hat(), t0, 0.5 + 0.5 * (s % 2))
            events["hat"].append(t0)
        for k in range(8):
            if k % 2 == 1:
                f = midi(ROOTS[c] + (12 if k in (3, 7) and bar % 2 else 0))
                place(bass, sub_note(f, 0.24, 0.5), t_of(bar, k * 0.5))
        for sp in (0, 0.75, 1.5, 2.5, 3.25):
            place(music, stab([m + 12 for m in CHORDS[c][2:]], amp=0.22), t_of(bar, sp))
            events["stab"].append(t_of(bar, sp))
        for k in range(8):
            place(music, fm_bell(midi(ARP[c][k] + 12), 0.5, index=1.4, amp=0.07), t_of(bar, k * 0.5))
        place(music, pad(CHORDS[c][1:], BAR, 0.06), t_of(bar))
        if bar in (27, 29):
            place(fx, whoosh(0.5, True), t_of(bar + 1) - 0.5)
            events["whoosh"].append(t_of(bar + 1) - 0.5)

    # ---- OUTRO bars 32-36
    for bar in range(32, 36):
        for b in (0, 2):
            place(drums, heartbeat(), t_of(bar, b), 0.9 - 0.1 * (bar - 32))
            events["heart"].append(t_of(bar, b))
    place(music, pad(CHORDS[0][1:], 8.0, 0.07), t_of(32))
    for t0, m in ((t_of(32), 86), (t_of(33), 81), (t_of(34), 77), (t_of(35), 81)):
        place(music, fm_bell(midi(m), 1.8, amp=0.14), t0)
        events["ping"].append(t0)
    # final dot
    place(music, fm_bell(midi(86), 3.5, index=3.0, amp=0.26), t_of(36))
    place(music, fm_bell(midi(74), 3.5, index=1.0, amp=0.18), t_of(36))
    place(drums, heartbeat(), t_of(36), 1.0)
    events["ping"].append(t_of(36))
    events["heart"].append(t_of(36))

    # paper/room noise bed for HOOK & OUTRO (tactile, analog)
    bed = lowpass(rng.standard_normal(N), 1800) * 0.012
    gate = np.zeros(N)
    t = np.arange(N) / SR
    gate += np.clip(1 - (t - t_of(3)) / 1.0, 0, 1) * (t < t_of(3) + 1)
    gate += np.clip((t - t_of(32)) / 1.0, 0, 1) * (t >= t_of(32))
    fx += bed * gate

    return drums, bass, music, fx, side, events


def tape_stop(x: np.ndarray, t0: float, t1: float) -> np.ndarray:
    """Pitch/speed ramps to zero between t0..t1 (end of the drop)."""
    i0, i1 = int(t0 * SR), int(t1 * SR)
    seg_len = i1 - i0
    p = np.arange(seg_len) / seg_len
    speed = (1 - p) ** 1.6
    pos = i0 + np.cumsum(speed)
    out = x.copy()
    for ch in range(x.shape[1]):
        out[i0:i1, ch] = np.interp(pos, np.arange(len(x)), x[:, ch]) * (1 - p ** 3)
    return out


def main(out_dir: Path):
    drums, bass, music, fx, side, events = build()
    bass = bass * side
    music_sc = music * (0.55 + 0.45 * side)
    tonal = reverb(music_sc, 0.55)
    drums_st = reverb(drums, 0.12)
    fx_st = reverb(fx, 0.35)
    bass_st = np.stack([bass, bass], axis=1)
    mix = tonal * 0.9 + drums_st * 0.95 + bass_st * 1.0 + fx_st * 0.9

    # tape stop on the last 2 beats of the drop (bar 31 beats 2-4)
    mix = tape_stop(mix, t_of(31, 2), t_of(32))
    # hard-silence any leftover tail right at outro downbeat, except reverb of fx
    # (outro elements are added after this point in the timeline already)

    # gentle bus glue + limiter
    mix = highpass(mix.T, 28).T
    peak = np.max(np.abs(mix))
    mix = mix / peak * 1.12
    mix = np.tanh(mix) / np.tanh(1.12) * 0.93

    # fade the very end
    fade = int(1.2 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)[:, None]

    out_dir.mkdir(parents=True, exist_ok=True)
    sf.write(out_dir / "music_master.wav", mix.astype(np.float32), SR, subtype="PCM_24")
    bm = {
        "bpm": BPM, "fps": 30, "frames_per_beat": 15, "duration_s": TOTAL,
        "sections_bars": {"hook": [0, 3], "point": [3, 9], "line": [9, 15], "plane": [15, 21],
                           "volume": [21, 24], "drop": [24, 32], "outro": [32, 37.5]},
        "events_frames": {k: sorted(round(v * 30) for v in vs) for k, vs in events.items()},
    }
    (out_dir / "beatmap.json").write_text(json.dumps(bm, indent=1))
    # TS twin next to the composition (the atelier stager copies .ts, not .json)
    ts = Path(__file__).resolve().parent.parent / "beatmap.ts"
    ts.write_text("// GENERATED by audio_src/make_music.py — do not edit.\nconst beatmap = " + json.dumps(bm) + " as const;\nexport default beatmap;\n")
    print("wrote", out_dir / "music_master.wav", "peak", float(np.max(np.abs(mix))))


if __name__ == "__main__":
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / "assets" / "music")
