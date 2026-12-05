"""Build ../timeline.json: 120 BPM grid (1 beat = 0.5 s = 15 frames) + measured VO.

Lines are laid back-to-back (tight short-video pacing). The first line of every scene
starts ON a beat, and the scene cut sits on that same beat, so every cut lands on the
music. SFX cues are pinned to spoken words (Doubao timestamps) or to beats.
    python projects/btc-quantum-crash/tools/build_timeline.py
    python projects/btc-quantum-crash/music/synth_music.py
"""
import json, math
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
BPM = 120
B = 60 / BPM
LINES = {l["id"]: l for l in json.loads((PROJ / "audio/lines.json").read_text(encoding="utf-8"))}
DUR = json.loads((PROJ / "audio/durations.json").read_text(encoding="utf-8"))
WORDS = json.loads((PROJ / "audio/words.json").read_text(encoding="utf-8"))

# scene id -> lines, and extra air (s) before specific lines inside a scene
SCENES = [
    ("s01_hook", ["H1", "H2", "H3"], "Frame 0 = the whole claim. 天塌了 rows collapse; Buffett 1930–2026 chip; particle ₿ falls; price line smashes through 50,000; −25% counter."),
    ("s02_carnage", ["H4"], "$3.6B liquidation counter + liquidation rain; fear gauge needle drops to 6."),
    ("s03_quantum", ["Q0"], "Blackout → 发生了什么？ → 量子 slams in cyan with RGB split over a quantum-chip clip."),
    ("s04_lock", ["Q1", "Q2", "Q3"], "Particle ₿ inside a line-drawn padlock; 私钥→公钥 one-way arrow (1秒) vs reverse (∞年); quantum computer reverses the arrow, shackle pops."),
    ("s05_nsa", ["Q4", "Q5"], "NSA bulletin card, 尽快 stamp; 市场炸了 screen shatter; 比特币还值多少钱？ with scrambling digits."),
    ("s06_satoshi", ["Q6"], "2009 block chain recedes into depth; ≈1,700,000 BTC counter; exposed public keys glow red."),
    ("s07_fuse", ["M1", "M2"], "Match (量子) vs powder keg (杠杆+出逃资金); ETF outflow bar −$6.2B; liquidation dominoes; 四年来最狠的两天 stamp."),
    ("s08_reality", ["R1", "R2", "R3", "R4"], "现在：不能. Qubit gauge: needed 1000+ logical vs today; 2027.01 roadmap; 崩的不是密码 struck → 是信心."),
    ("s09_you", ["P0", "P1", "P2", "P3"], "Three numbered cards slam on beats: 远离杠杆 / 只用闲钱 / 盯紧抗量子升级."),
    ("s10_buffett", ["B1"], "Seedream tribute still (glasses, newspaper, candle); 看不懂的，永远别碰。— 沃伦·巴菲特 1930–2026."),
    ("s11_cta", ["C1"], "Poll: 抄底 vs 跑路 → 评论区; like / follow pop on beats; end lockup."),
]
AIR = {"H2": 0.06, "H3": 0.08, "Q2": 0.1, "Q3": 0.15, "Q5": 0.1, "M2": 0.15, "R2": 0.1, "R3": 0.12, "R4": 0.25,
       "P1": 0.1, "P2": 0.1, "P3": 0.1}
GAP = 0.08
FIRST = 0.12  # H1 starts almost immediately: the hook must talk at once
TAIL = 1.6    # end lockup after the last word


def word_t(lid, needle, nth=0):
    """seconds (relative to the line) at which `needle` starts being spoken."""
    acc, starts = "", []
    for w in WORDS[lid]:
        for _ in w["w"]:
            starts.append(w["s"])
        acc += w["w"]
    idx = acc.find(needle)
    for _ in range(nth):
        idx = acc.find(needle, idx + 1)
    if idx < 0:
        raise KeyError(f"{needle!r} not in {lid}: {acc}")
    return starts[idx]


def main():
    t = 0.0
    starts, scenes = {}, []
    prev_end = 0.0
    for si, (sid, ids, sub) in enumerate(SCENES):
        for k, lid in enumerate(ids):
            if si == 0 and k == 0:
                st = FIRST
            elif k == 0:  # scene head: snap up to the next beat
                st = math.ceil((prev_end + 0.12) / B - 0.12) * B  # allow ≤0.06 s early-snap tolerance
                st = max(st, prev_end + 0.04)
                st = math.ceil(st / B - 1e-6) * B
            else:
                st = prev_end + GAP + AIR.get(lid, 0)
            starts[lid] = round(st, 3)
            prev_end = st + DUR[lid]
        cut = 0.0 if si == 0 else starts[ids[0]]
        scenes.append({"id": sid, "start": round(cut, 3), "lines": ids, "subject": sub})
    end = math.ceil((prev_end + TAIL) / B) * B
    for i, s in enumerate(scenes):
        s["end"] = scenes[i + 1]["start"] if i + 1 < len(scenes) else round(end, 3)
        s["beat"] = round(s["start"] / B, 3)

    def W(lid, needle, nth=0):
        return round(starts[lid] + word_t(lid, needle, nth), 3)

    # ── word-locked hits: these drive SFX AND the visual slams (lib/core.tsx hit()) ──
    HITS = {
        "tiantale": W("H1", "天塌"), "touzike": W("H1", "投资"),
        "buffett": W("H2", "巴菲特"), "liangtian": W("H2", "两天"), "btc": W("H2", "比特币"), "tianji": W("H2", "天际"),
        "zachuan": W("H3", "砸穿"), "wuwan": W("H3", "五万"), "zuishen": W("H3", "最深"), "pct25": W("H3", "二十五"),
        "liq": W("H4", "三十六亿"), "qiangping": W("H4", "强平"), "fear": W("H4", "恐慌"), "six": W("H4", "六", 1),
        "what": W("Q0", "发生"), "liangzi": W("Q0", "量子"),
        "lock": W("Q1", "数学锁"), "siyao": W("Q2", "私钥"), "gongyao": W("Q2", "公钥"), "daoguolai": W("Q2", "倒过来"),
        "yuzhou": W("Q2", "宇宙毁灭"), "jiebukai": W("Q2", "解不开"), "qc": W("Q3", "量子计算机"), "daozhejie": W("Q3", "倒着解"),
        "nsa": W("Q4", "国安局"), "jinkuai": W("Q4", "尽快"), "kangliangzi": W("Q4", "抗量子"),
        "zhale": W("Q5", "炸了"), "qiaokai": W("Q5", "撬开"), "zhiduoshao": W("Q5", "值多少"),
        "satoshi": W("Q6", "中本聪"), "n170": W("Q6", "一百七十万"), "gongyao2": W("Q6", "公钥"),
        "huochai": W("M1", "火柴"), "huoyao": W("M1", "火药"), "gangganzijin": W("M1", "杠杆"), "chutao": W("M1", "出逃"),
        "etf": W("M2", "ETF"), "n62": W("M2", "六十二亿"), "yidie": W("M2", "价格一跌"), "baocang": W("M2", "爆仓"), "zuihen": W("M2", "最狠"),
        "touzou": W("R1", "偷走"), "buneng": W("R1", "不能"), "qianlge": W("R2", "上千个"), "chadeyuan": W("R2", "差得远"),
        "dev": W("R3", "开发者"), "yiyue": W("R3", "一月底"), "fangan": W("R3", "方案"),
        "mima": W("R4", "密码"), "xinxin": W("R4", "信心"),
        "three": W("P0", "三件事"), "p1": W("P1", "远离"), "p2": W("P2", "只用闲钱"), "geru": W("P2", "割肉"), "suoha": W("P2", "梭哈"),
        "p3": W("P3", "盯紧"), "kaiguan": W("P3", "开关"),
        "bft": W("B1", "巴菲特"), "kanbudong": W("B1", "看不懂"), "biepeng": W("B1", "永远别碰"),
        "chaodi": W("C1", "抄底"), "paolu": W("C1", "跑路"), "pinglun": W("C1", "评论区"), "dianzan": W("C1", "点赞"), "guanzhu": W("C1", "关注"),
    }

    # music sections (names implemented in music/synth_music.py); edges snap to beats
    sc = {s["id"]: s for s in scenes}
    q = lambda x: round(round(x / B) * B, 3)
    sections = [
        ("drop", 0, sc["s03_quantum"]["start"]),
        ("void", sc["s03_quantum"]["start"], sc["s04_lock"]["start"]),
        ("tick", sc["s04_lock"]["start"], sc["s05_nsa"]["start"]),
        ("alarm", sc["s05_nsa"]["start"], sc["s06_satoshi"]["start"]),
        ("tension", sc["s06_satoshi"]["start"], sc["s07_fuse"]["start"]),
        ("fuse", sc["s07_fuse"]["start"], q(HITS["etf"])),
        ("drop", q(HITS["etf"]), sc["s08_reality"]["start"]),
        ("filter", sc["s08_reality"]["start"], q(HITS["mima"])),
        ("break", q(HITS["mima"]), sc["s09_you"]["start"]),
        ("groove", sc["s09_you"]["start"], sc["s10_buffett"]["start"]),
        ("pad", sc["s10_buffett"]["start"], sc["s11_cta"]["start"]),
        ("outro", sc["s11_cta"]["start"], round(end, 3)),
    ]
    sfx = [
        (0.0, "impact"), (HITS["tiantale"], "boom"), (HITS["buffett"], "bell"), (HITS["tianji"], "fall"),
        (HITS["zachuan"], "glass"), (HITS["pct25"], "slam"),
        (HITS["liq"], "ticks"), (HITS["qiangping"], "slam"), (HITS["six"], "needle"),
        (sc["s03_quantum"]["start"] - 0.25, "suck"), (HITS["liangzi"], "glitchhit"),
        (HITS["lock"], "lockclick"), (HITS["siyao"], "blip"), (HITS["gongyao"], "blip"), (HITS["yuzhou"], "boomsoft"),
        (HITS["qc"], "riser"), (HITS["daozhejie"], "unlock"),
        (HITS["nsa"], "stamp"), (HITS["jinkuai"], "stamp"), (HITS["zhale"], "glass"), (HITS["zhiduoshao"], "glitchhit"),
        (HITS["satoshi"], "whoosh"), (HITS["n170"], "ticks"), (HITS["gongyao2"], "alarm"),
        (HITS["huochai"], "match"), (HITS["huoyao"], "boomsoft"), (HITS["etf"] - 1.0, "riser"), (HITS["baocang"], "boom"), (HITS["zuihen"], "slam"),
        (HITS["buneng"], "slam"), (HITS["qianlge"], "blip"), (HITS["chadeyuan"], "whoosh"), (HITS["yiyue"], "pop"),
        (HITS["mima"], "strike"), (HITS["xinxin"], "boom"),
        (HITS["p1"], "slam"), (HITS["p2"], "slam"), (HITS["p3"], "slam"),
        (sc["s10_buffett"]["start"], "downlift"), (HITS["kanbudong"], "bell"),
        (HITS["chaodi"], "pop"), (HITS["paolu"], "pop"), (HITS["dianzan"], "pop"), (HITS["guanzhu"], "pop"), (round(end, 3) - 1.2, "impact"),
    ]
    tl = {
        "_doc": "GENERATED by tools/build_timeline.py — edit that file. 120 BPM, 30 fps: 1 beat = 0.5 s = 15 frames.",
        "bpm": BPM, "fps": 30, "width": 1080, "height": 1920,
        "duration_s": round(end, 3),
        "scenes": scenes,
        "hits": HITS,
        "lines": [],
        "sections": [{"groove": g, "start": round(a, 3), "end": round(z, 3)} for g, a, z in sections if z > a],
        "sfx": sorted([{"t": round(max(0, x), 3), "type": y} for x, y in sfx], key=lambda c: c["t"]),
    }
    for lid in starts:
        L = LINES[lid]
        tl["lines"].append({"id": lid, "start": starts[lid], "duration": DUR[lid], "text": L["text"],
                           "words": [{"w": w["w"], "t": round(starts[lid] + w["s"], 3), "e": round(starts[lid] + w["e"], 3)} for w in WORDS.get(lid, [])]})
    (PROJ / "timeline.json").write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding="utf-8")
    print("timeline:", tl["duration_s"], "s,", len(tl["lines"]), "lines,", len(tl["sfx"]), "sfx")
    for s in scenes:
        print(f'  {s["id"]:12s} {s["start"]:6.2f}–{s["end"]:6.2f}')
    for l in tl["lines"]:
        print(f'    {l["id"]:3s} {l["start"]:6.2f}–{l["start"]+l["duration"]:6.2f}  {l["text"]}')


if __name__ == "__main__":
    main()
