"""Build artifacts/timeline.json from Doubao word timestamps.

Segment start times are the edit: change OFFSETS to retime, rerun, and every cue follows.
"""
import json, re, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VO = ROOT / "assets/audio/vo"
FPS = 30
OFFSETS = {"hook": 0.10, "b1": 5.90, "b2": 13.85, "b3": 16.15, "b4": 32.60, "b5": 37.10, "b6": 44.10}
TOTAL = 52.0

# (display text, spoken key). {xx} = accent colour.
CUES = {
    "hook": [("美日采的小行星几百米，", "美日采的小行星几百米"), ("天问二号这块才{三十米左右}——", "天问二号这块才三十米左右"),
             ("没重力、狂转、遥控不了，", "没重力狂转遥控不了"), ("它怎么{抠下的土}？", "它怎么抠下的土")],
    "b1": [("先说重力，", "先说重力"), ("它的引力小到什么程度？", "它的引力小到什么程度"), ("你走一步，就能飘进太空。", "你走一步就能飘进太空"),
           ("所以它没法降落，", "所以它没法降落"), ("只能贴上去——", "只能贴上去"), ("碰一下，就得走。", "碰一下就得走")],
    "b2": [("这石头来头可不小，最后说。", "这石头来头可不小最后说")],
    "b3": [("再说转：不到半小时一圈，", "再说转不到半小时一圈"), ("你要落的那块地，", "你要落的那块地"), ("一直在脚底下跑。", "一直在脚底下跑"),
           ("地面遥控？", "地面遥控"), ("信号一来一回就要好几分钟，", "信号一来一回就要好几分钟"), ("等指令到了，地早转走了。", "等指令到了地早转走了"),
           ("所以最后三十米，", "所以最后三十米"), ("全靠它自己：", "全靠它自己"), ("边看、边算、边跟着转，", "边看边算边跟着转"),
           ("转得跟它一模一样，", "转得跟它一模一样"), ("才敢往下贴。", "才敢往下贴")],
    "b4": [("12月5号 11点59分，", "十二月五号十一点五十九分"), ("{触地}——", "触地"), ("抠到土，复飞。", "抠到土复飞")],
    "b5": [("费这么大劲，", "费这么大劲"), ("为什么偏挑这块？", "为什么偏挑这块"), ("因为科学家怀疑，", "因为科学家怀疑"),
           ("它是{月亮}被撞飞的一块，", "它是月亮被撞飞的一块"), ("到现在还跟着地球跑。", "到现在还跟着地球跑")],
    "b6": [("明年4月，", "明年四月"), ("它就带着这把土启程回家。", "它就带着这把土启程回家"), ("到时候就知道——", "到时候就知道"),
           ("它到底是不是{月亮的碎片}。", "它到底是不是月亮的碎片"), ("你觉得是不是？", "你觉得是不是"), ("评论区说。", "评论区说")],
}
PUNCT = re.compile(r"[，。、？！：；——…\-\s,.?!:;]")

def words(seg):
    d = json.loads((VO / f"{seg}.mp3.json").read_text())["data"]
    out = []
    for s in d["sentences"]:
        for w in s["words"]:
            ch = PUNCT.sub("", w["word"])
            for c in ch:
                out.append((c, w["startTime"], w["endTime"]))
    return out, d["audio_duration_seconds"]

cues, segs, marks = [], [], {}
for seg, lst in CUES.items():
    ws, dur = words(seg)
    off = OFFSETS[seg]
    segs.append({"id": seg, "file": f"vo/{seg}.mp3", "start": off, "dur": dur})
    i = 0
    for disp, key in lst:
        k = PUNCT.sub("", key)
        seq = "".join(c for c, _, _ in ws)
        j = seq.find(k, i)
        if j < 0:
            raise SystemExit(f"cue not found: {seg} {key}\n{seq}")
        start, end = ws[j][1], ws[j + len(k) - 1][2]
        cues.append({"seg": seg, "text": disp, "start": round(off + start, 3), "end": round(off + end, 3)})
        # word-level marks for animation triggers
        for n in range(len(k)):
            marks.setdefault(f"{seg}:{k}", round(off + ws[j][1], 3))
        i = j + len(k)

# merge too-short cues into a two-line cue (keep 触地 as a single slam beat)
merged = []
for c in cues:
    if merged and merged[-1].get("_short") and "|" not in merged[-1]["text"] and merged[-1]["seg"] == c["seg"]:
        merged[-1]["text"] += "|" + c["text"]
        merged[-1]["end"] = c["end"]
        merged[-1].pop("_short")
        continue
    if c["end"] - c["start"] < 0.9 and "触地" not in c["text"]:
        c["_short"] = True
    merged.append(c)
for c in merged: c.pop("_short", None)
cues = merged

# hold each cue until the next one starts (min 1.2 s on screen where possible)
for a, b in zip(cues, cues[1:]):
    a["hold"] = round(max(a["end"] + 0.25, min(b["start"], a["start"] + 1.2)), 3) if b["start"] - a["end"] < 1.0 else round(a["end"] + 0.35, 3)
    a["hold"] = min(a["hold"], b["start"])
cues[-1]["hold"] = TOTAL - 0.4

def mark(seg, key):
    ws, _ = words(seg)
    seq = "".join(c for c, _, _ in ws)
    j = seq.find(PUNCT.sub("", key))
    assert j >= 0, key
    return round(OFFSETS[seg] + ws[j][1], 3)

M = {
    "ho3Lock": mark("hook", "天问二号"), "r1": mark("hook", "没重力"), "r2": mark("hook", "狂转"), "r3": mark("hook", "遥控不了"),
    "step": mark("b1", "你走一步"), "land": mark("b1", "所以它没法降落"), "touch1": mark("b1", "碰一下"),
    "moonTease": OFFSETS["b2"], "spin": OFFSETS["b3"], "remote": mark("b3", "地面遥控"), "turnedAway": mark("b3", "地早转走了"),
    "last30": mark("b3", "所以最后三十米"), "descend": mark("b3", "才敢往下贴"),
    "touchdown": mark("b4", "触地"), "liftoff": mark("b4", "复飞"),
    "why": OFFSETS["b5"], "moon": mark("b5", "它是月亮"), "follow": mark("b5", "到现在还跟着地球跑"),
    "home": OFFSETS["b6"], "final": mark("b6", "到时候就知道"), "ask": mark("b6", "你觉得是不是"),
}
out = {"fps": FPS, "total": TOTAL, "segments": segs, "cues": cues, "marks": M}
(ROOT / "artifacts").mkdir(exist_ok=True)
(ROOT / "artifacts/timeline.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
(ROOT / "src/timeline.json").write_text(json.dumps(out, ensure_ascii=False))
for c in cues: print(f'{c["start"]:6.2f} {c["hold"]:6.2f}  {c["text"]}')
print(json.dumps(M, ensure_ascii=False))
