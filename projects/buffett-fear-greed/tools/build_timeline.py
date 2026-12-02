"""Build ../timeline.json from beat positions (95 BPM grid) + measured VO durations.

Everything is authored in BEATS here, converted to seconds for the timeline.
Edit this file, then run:
    python projects/buffett-fear-greed/tools/build_timeline.py
    python projects/buffett-fear-greed/music/synth_music.py
"""
import json
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
BPM = 95
B = 60 / BPM  # one beat in seconds (0.6316 s ≈ 18.95 frames)
s = lambda beat: round(beat * B, 4)

LINES = {l["id"]: l for l in json.loads((PROJ / "audio/lines.json").read_text(encoding="utf-8"))}
DUR = json.loads((PROJ / "audio/durations.json").read_text(encoding="utf-8"))
WORDS = json.loads((PROJ / "audio/words.json").read_text(encoding="utf-8"))


def word_beat(lid, needle):
    """beat at which `needle` (first char match) is spoken inside line `lid`."""
    acc = ""
    for w in WORDS[lid]:
        acc += w["w"]
        if needle in acc:
            # start of the word containing the needle's first char
            start = len(acc) - len(w["w"])
            idx = acc.find(needle)
            k = 0
            for w2 in WORDS[lid]:
                if k + len(w2["w"]) > idx:
                    return VO[lid] + w2["s"] / B
                k += len(w2["w"])
    raise KeyError(f"{needle} not in {lid}")

# ─── time warp ─────────────────────────────────────────────────────────────
# The opening (real beats 0 → REAL0) is authored directly in real beats.
# Everything after it was choreographed in "design beats" (DESIGN0 → 144) and is
# played SPEED× faster: real = REAL0 + (design − DESIGN0) / SPEED. The music stays at
# 95 BPM in real time; the scenes convert frames with lib/core.tsx designF().
DESIGN0, REAL0, SPEED = 24, 15, 1.15
END_DESIGN = 144


def real(d):
    return d if d < DESIGN0 else REAL0 + (d - DESIGN0) / SPEED


END_BEAT = round(real(END_DESIGN), 4)

# (scene id, start, end, subject) — the first two in real beats, the rest in design beats
SCENES = [
    ("s01_news", 0, 6, "Gold market line beating like an ECG on every beat → flatlines on 走了; 突发 chyron; 1930—2026; 他留下一句话："),
    ("s02_quote", 6, 15, "The quote slams in word by word on the spoken frame (贪婪 red / 恐惧 green), seesaw tips; 可大多数人，正好做反了 — 我恐惧/我贪婪 flip upside down"),
    ("s03_market", 24, 50, "One continuous chart: friends' gains pop in, red line climbs, 你 jumps in at the top (山顶), then it falls green, 你 bails at the bottom (最低), line rebounds"),
    ("s04_mirror", 50, 58, "The quote again, edited live: 我恐惧 struck → 你更贪婪, 我贪婪 struck → 你更恐惧"),
    ("s05_crowd", 58, 70, "A flock of dots drifting together with 你 inside (安全感); greed (red) then fear (green) ripples through it like contagion"),
    ("s06_buffett", 70, 94, "One gold dot walks against the crowd; 2008 crash + headlines; newspaper column 我在买入 (Buy American. I am.); 3000亿+ cash counter, 一动不动"),
    ("s07_life", 94, 121, "Chart dissolves to a road: crowd squeezes onto one lane, gold dot pauses; empty lane lights up (机会); temperature dial 热→冷静 / 冷→勇敢"),
    ("s08_tribute", 121, END_DESIGN, "Lights down; the flat line returns; crowd runs one way faintly; final quote card + 致敬 沃伦·巴菲特 1930—2026; one last heartbeat"),
]
REAL_SCENES = {"s01_news", "s02_quote"}

# VO line -> start beat (opening: real beats; the rest: design beats)
VO_REAL = {"H1": 0.5, "H2": 4.5, "Q": 6, "A0": 10.75}
VO_DESIGN = {
    "A2": 26.4, "A3": 31, "A4": 34.5, "A5": 38, "A6": 43, "A7": 46, "A8": 50,
    "B1": 58.5, "B2": 60.5, "B3": 65,
    "C0": 70, "C1": 75, "C2": 81, "C3": 86,
    "D1": 94.5, "D2": 100, "D3": 105, "D4": 110, "D5": 115,
    "E1": 121, "E2": 124, "E3": 130,
}
GAP = 0.12  # seconds of air kept between lines when a faster line would collide


def place_lines():
    """real start beat per line; pushes a line later only if the previous one would overlap it."""
    out = dict(VO_REAL)
    for lid, d in VO_DESIGN.items():
        out[lid] = real(d)
    ids = list(out)
    for k in range(1, len(ids)):
        prev, cur = ids[k - 1], ids[k]
        need = out[prev] + (DUR[prev] + GAP) / B
        if out[cur] < need:
            print(f"  push {cur} by {(need - out[cur]) * B:.2f}s")
            out[cur] = need
    return out


VO = place_lines()

# music sections (groove names are implemented in music/synth_music.py)
SECTIONS_REAL = [("pulse", 0, 3), ("flat", 3, 5), ("intro", 5, 6), ("groove", 6, 15)]
SECTIONS_DESIGN = [
    ("climb", 24, 34), ("summit", 34, 36), ("gap", 36, 38),
    ("fall", 38, 50),
    ("groove_full", 50, 58),
    ("halftime", 58, 70),
    ("groove", 70, 75), ("crash", 75, 83), ("groove_warm", 83, 94),
    ("lift", 94, 121),
    ("piano", 121, END_DESIGN),
]

# SFX cues: real beats for the opening, design beats ("d", x) afterwards, or (line, word)
SFX = [
    *[(b, "blip") for b in (0, 1, 2)], (3, "flatline"), (1, "whoosh"), (4.5, "paper"),
    (5, "riser_short"), (6, "stamp"), (("Q", "恐惧"), "thock"), (("Q", "我贪婪"), "thock"), (("Q", "贪婪。"), "chime"),
    (("A0", "反"), "flip"),
    *[(("d", x), t) for x, t in [
        (26.5, "pop"), (27.5, "pop"), (28.5, "pop"), (29.5, "pop"), (34, "impact"), (36, "tapestop"),
        (38.6, "popdark"), (39.6, "popdark"), (40.6, "popdark"), (41.6, "popdark"), (45.4, "jump"), (46, "thud"), (47.2, "whoosh_up"),
        (50, "stamp"), (65.5, "swell"),
        (70, "whoosh"), (75, "impact"), (76.5, "slam"), (77.5, "slam"), (78.5, "slam"), (81, "paper"), (93, "chime"),
        (95, "whoosh"), (104, "shimmer"), (110, "swing"), (115, "swing"),
        (121, "downlifter"), (130, "chime"), (139, "heartbeat"),
    ]],
    (("A3", "冲"), "jump"), (("A8", "你更贪婪"), "strike"), (("A8", "你更恐惧"), "strike"),
    (("C2", "我在买入"), "stamp"), (("C3", "三千"), "ticks"), (("D4", "冷静"), "swing"), (("D5", "勇敢"), "swing"),
]


def cue_beat(x):
    if isinstance(x, (int, float)):
        return x
    if x[0] == "d":
        return real(x[1])
    return word_beat(*x)


def main():
    scenes = []
    for i, a, z, sub in SCENES:
        ra, rz = (a, z) if i in REAL_SCENES else (real(a), real(z))
        scenes.append({"id": i, "start": s(ra), "end": s(rz), "beat": round(ra, 4), "end_beat": round(rz, 4), "subject": sub})
    sections = [{"groove": g, "start": s(a), "end": s(z)} for g, a, z in SECTIONS_REAL]
    for g, a, z in SECTIONS_DESIGN:  # snap section edges to the real beat grid
        sections.append({"groove": g, "start": s(round(real(a))), "end": s(round(real(z)) if z != END_DESIGN else END_BEAT)})
    tl = {
        "_doc": "GENERATED by tools/build_timeline.py — edit that file. 95 BPM, 30 fps: 1 beat = 0.6316 s ≈ 18.95 frames. "
                "Scenes after the opening are authored in design beats and warped (see warp).",
        "bpm": BPM, "fps": 30, "width": 1920, "height": 1080,
        "duration_s": s(END_BEAT),
        "warp": {"design0": DESIGN0, "real0": REAL0, "speed": SPEED},
        "scenes": scenes,
        "lines": [],
        "sections": sections,
        "sfx": sorted([{"t": s(cue_beat(x)), "beat": round(cue_beat(x), 3), "type": t} for x, t in SFX], key=lambda c: c["t"]),
    }
    ids = list(VO)
    for k, lid in enumerate(ids):
        st = s(VO[lid])
        nxt = s(VO[ids[k + 1]]) if k + 1 < len(ids) else tl["duration_s"]
        L = LINES[lid]
        tl["lines"].append({"id": lid, "start": st, "beat": round(VO[lid], 4), "duration": DUR[lid], "slot_end": round(nxt, 4), "text": L["text"], "delivery": L["delivery"],
                           "words": [{"w": w["w"], "t": round(st + w["s"], 3)} for w in WORDS.get(lid, [])]})
    (PROJ / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    print("timeline:", tl["duration_s"], "s,", len(tl["lines"]), "lines,", len(tl["sfx"]), "sfx")
    for l in tl["lines"]:
        print(f'  {l["id"]:3s} {l["start"]:6.2f}–{l["start"]+l["duration"]:6.2f}  (slot→{l["slot_end"]:6.2f})  {l["text"]}')


if __name__ == "__main__":
    main()
