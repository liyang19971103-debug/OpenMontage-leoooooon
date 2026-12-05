"""Pack the VO lines onto the 90 BPM grid so each line's anchor character lands on a beat.

Writes timeline.json (single source of truth for music, visuals and captions).
Re-run after make_vo.py / post_vo.py.
"""
import json
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
FPS, BPM, TEMPO = 30, 90, 1.07
BEAT = FPS * 60 / BPM            # 20 frames
cfg = json.loads((PROJ / "audio/lines.json").read_text("utf-8"))
durs = json.loads((PROJ / "audio/vo_durations.json").read_text())

# anchor char (first occurrence index of substring) + min gap before the line, in beats
PLAN = {
 "L01": ("熬", 0.0), "L02": ("空", 0.5), "L03": ("问", 0.75), "L04": ("白", 0.5), "L05": ("熬", 0.25),
 "L06": ("简", 0.75), "L07": ("不属", 0.75), "L08": ("算", 0.75), "L09": ("闹", 0.5), "L10": ("地", 0.5),
 "L11": ("老", 0.5), "L12": ("消", 0.5), "L13": ("累", 0.5), "L14": ("这", 0.75), "L15": ("舍", 1.5),
 "L16": ("明", 0.75), "L17": ("报", 0.75), "L18": ("刷", 0.75), "L19": ("没", 0.5), "L20": ("别", 1.5),
 "L21": ("自", 0.75), "L22": ("报", 1.0),
}
FIRST_START = 4  # frame of first VO

def words(lid):
    d = json.loads((PROJ / f"public/vo/raw/{lid}.json").read_text("utf-8"))["data"]
    ws = [w for s in d["sentences"] for w in s["words"]]
    t0 = ws[0]["startTime"]
    return [{"w": w["word"], "s": (w["startTime"] - t0) / TEMPO, "e": (w["endTime"] - t0) / TEMPO} for w in ws]

lines, cursor = [], FIRST_START
for ln in cfg["lines"]:
    lid = ln["id"]; anchor, gap = PLAN[lid]
    ws = words(lid)
    # anchor offset (seconds) = start of first word of anchor substring in the joined text
    joined = "".join(w["w"] for w in ws)
    idx = joined.find(anchor)
    acc, a_off = 0, 0.0
    for w in ws:
        if acc >= idx: a_off = w["s"]; break
        acc += len(w["w"])
    earliest = cursor + gap * BEAT
    # first beat (half-beat allowed? no: whole beats) where start >= earliest
    k = 0
    while True:
        beat_f = k * BEAT / 2
        start = beat_f - a_off * FPS
        if start >= earliest - 0.5: break
        k += 1
    if lid == "L01": start = FIRST_START
    start = round(start); dur = round(durs[lid] * FPS)
    lines.append({"id": lid, "text": ln["text"], "start": start, "end": start + dur, "anchor": anchor,
                  "anchor_frame": round(start + a_off * FPS), "anchor_beat": k / 2,
                  "words": [{"w": w["w"], "s": round(start + w["s"] * FPS), "e": round(start + w["e"] * FPS)} for w in ws]})
    cursor = start + dur

L = {l["id"]: l for l in lines}
B = lambda lid: L[lid]["anchor_beat"]
total = L["L22"]["end"] + int(2.2 * FPS)
total = int(-(-total // BEAT) * BEAT)
tl = {"_doc": "Single source of truth. 90 BPM @30fps: beat = 20 frames, bar = 80 frames. Built by audio/build_timeline.py.",
      "fps": FPS, "bpm": BPM, "beat": BEAT, "width": 1080, "height": 1920, "total": total, "lines": lines,
      "cues": {
        "hook": 0, "turn": L["L03"]["start"] - 2, "ask": L["L04"]["start"], "simple": L["L06"]["start"],
        "drop": L["L07"]["anchor_frame"], "ledger": L["L08"]["start"],
        "c7": L["L09"]["anchor_frame"], "c8": L["L10"]["anchor_frame"], "c9": L["L11"]["anchor_frame"],
        "c18": L["L12"]["anchor_frame"], "chome": L["L13"]["anchor_frame"],
        "left": L["L14"]["start"], "sliver": L["L14"]["anchor_frame"],
        "night": L["L15"]["start"] - 10, "tomorrow": L["L16"]["anchor_frame"], "revenge": L["L17"]["anchor_frame"],
        "mine": L["L18"]["start"], "nobody": L["L19"]["anchor_frame"],
        "soft": L["L20"]["start"] - 10, "self": L["L21"]["anchor_frame"], "cta": L["L22"]["start"], "end": total}}
(PROJ / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1))
for l in lines: print(l["id"], l["start"], l["end"], "anchor@", l["anchor_frame"], "beat", l["anchor_beat"], l["text"])
print("total", total, total / FPS, tl["cues"])
