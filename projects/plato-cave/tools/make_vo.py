"""Narration (旁白) for 《洞穴》 — Doubao Seed-TTS 3.0, male voice 儒雅逸辰.

    python projects/plato-cave/tools/make_vo.py           # synthesize missing lines
    python projects/plato-cave/tools/make_vo.py --force   # re-synthesize all

Each line is anchored to a score cue (+ beats) in SCORE time. Writes
assets/audio/vo/<id>.mp3 (+ timing json) and tools/vo_plan.json, which
tools/make_music.py reads to stretch the timeline around the voice and to
write src/vo.ts (subtitle track = what is said).
"""
from __future__ import annotations

import json
import os
import subprocess
import sys
from pathlib import Path

P = Path(__file__).resolve().parents[1]
REPO = P.parents[1]
sys.path.insert(0, str(REPO))
os.environ.setdefault("DOUBAO_SPEECH_3_API_KEY", "proxy-injected")  # the network proxy injects the real key
from tools.audio.doubao_tts import DoubaoTTS  # noqa: E402

VOICE = "multi_male_ruyayichen_v3_uranus_bigtts"
SPEED = 1.12
STYLE = "低沉、平静、有磁性，像深夜纪录片旁白，娓娓道来，句尾略带悬念，不要播音腔"

# id, anchor cue, +beats, spoken text, subtitle ("" = the big text on screen already says it), keyword, tone
LINES = [
    ("h0", "hook", 0, "你看到的世界，是真的吗？", "", "", "plain"),
    ("h1", "reveal", 0, "你怕的，可能只是一张纸片。", "你怕的，可能只是一张纸片——", "纸片", "fire"),
    ("h2", "plato", 0, "两千四百年前，柏拉图讲过一个洞穴。", "2400 年前，柏拉图讲过一个洞穴——", "柏拉图", "fire"),
    ("c1", "cave", 2, "一群人，生来就被锁在洞里。", "一群人，生来就被锁在洞里，", "锁", "fire"),
    ("c2", "chain", 1, "头不能转，只能看着面前的墙。", "头不能转，只能看着面前的墙。", "墙", "fire"),
    ("c3", "turn", 0, "他们身后有火，有人举着东西走过。", "身后有火，有人举着东西走过——", "火", "fire"),
    ("c4", "parade", 1, "他们能看到的，只有墙上的影子。", "他们看到的，只有墙上的影子。", "影子", "fire"),
    ("c5", "believe", 0, "于是，他们一辈子都相信——", "于是，他们一辈子都相信——", "一辈子", "fire"),
    ("c6", "world", 0, "影子，就是世界。", "", "", "plain"),
    ("r0", "absurd", 0, "听起来很荒谬？", "听起来很荒谬？", "荒谬", "plain"),
    ("r1", "morph", 0, "可如果，把这面墙，换成屏幕呢？", "可如果，把墙换成屏幕——", "屏幕", "cold"),
    ("r2", "m1", 0, "墙，就是你的屏幕。", "", "", "cold"),
    ("r3", "m2", 0, "火，是算法。它只给你看，你想看的。", "它只给你看，你想看的。", "想看", "cold"),
    ("r4", "m3", 0, "影子，是别人剪辑过的人生。", "你刷到的，全是被剪辑过的。", "剪辑", "cold"),
    ("r5", "m4", 0, "锁链，是舒适。你不是被锁住，是不想动。", "你不是被锁住，是不想动。", "不想动", "cold"),
    ("r6", "us", 0, "我们，就是洞里的人。", "", "", "cold"),
    ("e1", "brk", 0, "直到有一天，有个人挣脱了。", "直到有一天，有个人挣脱了——", "挣脱", "gold"),
    ("e2", "glare", 0, "他转过头，第一次看见了火。", "他转过头，第一次看见了火，", "火", "fire"),
    ("e3", "hurt", 0, "光，刺得他眼睛生疼。", "光刺得他眼睛生疼。", "疼", "red"),
    ("e4", "climb", 0, "可他还是，爬向了洞口。", "可他还是，爬向了洞口——", "洞口", "gold"),
    ("o1", "white", 0, "真相，第一眼总是刺眼的。", "", "", "gold"),
    ("o2", "outside", 0, "原来，墙上的一切，", "原来，墙上的一切，", "一切", "gold"),
    ("o3", "proj", 0, "都只是真东西的影子。", "都只是真东西的影子。", "真东西", "gold"),
    ("b1", "back", 0, "他跑回洞里，想叫醒所有人。", "他跑回洞里，想叫醒所有人——", "叫醒", "gold"),
    ("b2", "laugh", 0, "可他们笑他：你疯了吧。", "可他们笑他：「你疯了吧。」", "疯了", "red"),
    ("b3", "kill", 0, "他再坚持，他们就要杀了他。", "他再坚持，他们就要杀了他。", "杀", "red"),
    ("s1", "socr", 0, "苏格拉底。", "", "", "red"),
    ("s2", "socr2", 0, "柏拉图的老师，就是这样死的。", "柏拉图的老师，就是这样死的。", "老师", "red"),
    ("a1", "what", 0, "所以，觉醒到底是什么？", "所以，觉醒到底是什么？", "觉醒", "gold"),
    ("a2", "notMore", 0, "不是看到更多，", "", "", "plain"),
    ("a3", "doubt", 0, "而是开始怀疑，你看到的。", "", "", "gold"),
    ("q1", "q1", 0, "你焦虑的那条线，是谁画的？", "你焦虑的那条线，是谁画的？", "谁", "fire"),
    ("q2", "q2", 0, "你羡慕的生活，是谁剪的？", "你羡慕的生活，是谁剪的？", "谁", "fire"),
    ("q3", "q3", 0, "你信的答案，又是谁投在墙上的？", "你信的答案，是谁投在墙上的？", "谁", "fire"),
    ("n1", "noNeed", 0, "你不必走出洞穴，", "", "", "plain"),
    ("n2", "turn2", 0, "只需要，先转过头。", "", "", "gold"),
    ("m1", "meta", 1, "此刻，你也正盯着一面墙。", "此刻，你也正盯着一面墙。", "一面墙", "cold"),
    ("m2", "behind", 0, "要不要，转过头看看？", "要不要，转过头看看？", "转过头", "gold"),
    ("t1", "like", 0, "点个赞，给愿意转头的自己。", "", "", "fire"),
    ("t2", "follow", 0, "关注我，下一期，我们走出洞口。", "", "", "fire"),
    ("t3", "comment", 0, "评论区告诉我，你墙上最大的影子，是什么？", "评论区，说出你墙上的影子。", "影子", "fire"),
]

out = P / "assets" / "audio" / "vo"
out.mkdir(parents=True, exist_ok=True)
force = "--force" in sys.argv
plan = []
for lid, cue, beats, say, sub, key, tone in LINES:
    mp3 = out / f"{lid}.mp3"
    meta = out / f"{lid}.json"
    if force or not mp3.exists():
        r = DoubaoTTS().execute({"text": say, "model_id": DoubaoTTS.STREAM_MODEL_ID, "voice_id": VOICE, "language_code": "zh",
                                 "speed": SPEED, "instructions": STYLE, "enable_timestamp": True,
                                 "output_path": str(mp3), "metadata_path": str(meta)})
        if not r.success:
            raise SystemExit(f"{lid}: {r.error}")
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(mp3)],
                               capture_output=True, text=True).stdout.strip())
    plan.append({"id": lid, "cue": cue, "beats": beats, "say": say, "sub": sub, "key": key, "tone": tone, "dur": round(dur, 3)})
    print(f"{lid} {dur:5.2f}s {say}", flush=True)
(P / "tools" / "vo_plan.json").write_text(json.dumps({"voice": VOICE, "speed": SPEED, "style": STYLE, "lines": plan}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print("total speech", round(sum(l["dur"] for l in plan), 1), "s")
