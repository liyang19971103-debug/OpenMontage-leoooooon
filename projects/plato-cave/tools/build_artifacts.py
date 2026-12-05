"""Write + validate canonical artifacts for 《洞穴》 (timings read from src/beatmap.ts).

    python projects/plato-cave/tools/build_artifacts.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

import jsonschema

P = Path(__file__).resolve().parents[1]
REPO = P.parents[1]
FPS = 30
bm = (P / "src" / "beatmap.ts").read_text(encoding="utf-8")
CUE = {k: int(v) for k, v in re.findall(r"(\w+): (\d+)", re.search(r"export const CUE = \{(.*?)\}", bm).group(1))}
TOTAL = int(re.search(r"TOTAL_FRAMES = (\d+)", bm).group(1)) / FPS


def s(n):
    return TOTAL if n is None else round(CUE[n] / FPS, 2)


# id, label, start, end, on-screen text, type, role, subject, library
SCENES = [
    ("hook", "开头钩子", "hook", "cave", "大字：你看到的世界，是真实的吗？（第 0 帧完整一句）→ 镜头拉开：墙上一头巨兽 vs 真相一张纸片 → 现在你深信不疑的，接下来可能会被彻底颠覆—— → 2400 年前，柏拉图做过一个思想实验——", "animation", "introduce_subject", "墙上巨兽影子 → 投影装置揭底", "threejs:webgl_shadowmap_pointlight · atlas:silhouette-animation"),
    ("cave", "洞穴", "cave", "absurd", "洞穴寓言 · 柏拉图《理想国》卷七 → 一批从未见过真实世界的囚犯，被关在洞穴里，→ 锁链砸下 → 他们只能朝前看。→ 反打：身后燃着一堆火，有人举着东西走过 → 火光把影子，投在他们面前的墙上。→ 于是，他们以为—— → 大字：影子，就是世界的全部真实。", "animation", "establish_context", "火光岩壁 + 囚犯背影 + 影子游行", "r3f:shader-fire · atlas:particle-systems · atlas:perlin-noise"),
    ("mirror", "墙＝屏幕", "absurd", "brk", "听起来很荒谬？→ 可如果，把墙换成屏幕——（火光变冷蓝，墙收成手机屏）→ 屏幕＝你的墙 / 火＝算法 / 影子＝别人剪辑过的人生 / 锁链＝舒适圈 → 大字：我们，就是洞里的人。", "animation", "build_tension", "岩壁变屏幕、影子变信息流", "atlas:volumetric-light"),
    ("escape", "挣脱", "brk", "white", "直到有一天，有个人挣脱了——（锁链碎裂）→ 他转过头，第一次看见了火，→ 光刺得他眼睛生疼。→ 可他还是，爬向了洞口——", "animation", "transition", "锁链碎裂 → 过曝的火 → 向上的竖井与光束", "atlas:volumetric-light · atlas:halation"),
    ("outside", "洞外", "white", "back", "大字：真相，第一眼总是刺眼的。→ 洞外（构图偏右）：人、狗、树、鹿从左到右互不重叠，飞鸟在天上，每样都在地面投下完整的影子 → 原来，墙上的一切，都只是真东西的影子。", "animation", "deliver_payload", "纸白日光 + 真实/影子并置", "atlas:halation"),
    ("return", "回到洞里", "back", "socr", "他跑回洞里，想叫醒所有人——→ 大家却笑他：「你疯了吧。」→ 他却坚持：外面的世界，才是真实的。（金色光晕）→ 他的笃定引来所有人的排斥（异类 / 闭嘴 / 滚出去）——最终，他们杀了他。", "animation", "emotional_beat", "金色轮廓的人 vs 嘲笑与逼近的影子", "atlas:silhouette-animation"),
    ("socrates", "苏格拉底", "socr", "what", "苏格拉底 · 公元前 399 年 · 雅典 · 以“败坏青年、不敬城邦之神”被判处死刑 → 柏拉图的老师，就是这样死的。", "text_card", "emotional_beat", "纯黑 + 一粒下落的火星", "自写"),
    ("awaken", "觉醒", "what", "meta", "所以，觉醒到底是什么？→ 大字：不是看到更多，而是开始怀疑，你看到的。→ 三个追问（投影装置复现）：你焦虑的那条线 / 你羡慕的生活 / 你信的答案——是谁？→ 大字：你不必走出洞穴，只需要，先转过头。", "animation", "deliver_payload", "投影装置 ×3 → 囚犯转头", "threejs:webgl_shadowmap_pointlight"),
    ("meta", "此刻的你", "meta", "cta", "近静音。手机里是那面洞穴墙，屏幕光照着你的背影：此刻，你也正盯着一面墙。→ 身后升起暖光：要不要，转过头看看？", "animation", "resolution", "手机 = 墙；观众 = 囚犯", "atlas:volumetric-light"),
    ("cta", "互动钩子", "cta", None, "两行大字配跳动图标：❤ 点赞 / ＋ 关注，第三行：带你了解更多思想实验。旁白同句。", "animation", "call_to_action", "三个影子图标", "atlas:silhouette-animation"),
]

script = {"version": "1.0", "title": "洞穴 · 你看到的世界，是真的吗？", "total_duration_seconds": TOTAL,
          "sections": [{"id": i, "label": l, "text": t, "start_seconds": s(a), "end_seconds": s(b),
                        "speaker_directions": "无旁白：讲述者字幕轨（src/subs.ts）", "source_ref": "柏拉图《理想国》卷七"} for i, l, a, b, t, *_ in SCENES]}
scene_plan = {"version": "1.0", "scenes": [{"id": i, "type": ty, "description": subj, "start_seconds": s(a), "end_seconds": s(b),
                                            "script_section_id": i, "narrative_role": role, "overlay_notes": f"素材库：{lib}"} for i, l, a, b, t, ty, role, subj, lib in SCENES]}
edit = {"version": "1.0", "render_runtime": "remotion", "composition_mode": "atelier", "renderer_family": "animation-first",
        "bespoke": {"entry": "projects/plato-cave/index.tsx", "composition_id": "Cave", "props_path": "projects/plato-cave/artifacts/props.json",
                    "public_dir": "projects/plato-cave/public", "art_direction": "projects/plato-cave/art-direction.md"},
        "cuts": [{"id": i, "source": f"bespoke:{i}", "in_seconds": s(a), "out_seconds": s(b), "reason": l} for i, l, a, b, *_ in SCENES],
        "music": {"asset_id": "public/music.mp3 (procedural, tools/make_music.py, 120 BPM)", "volume": 1.0, "fade_in_seconds": 0, "fade_out_seconds": 1.2},
        "subtitles": {"enabled": False}}

out = P / "artifacts"
out.mkdir(exist_ok=True)
for name, obj in (("script", script), ("scene_plan", scene_plan), ("edit_decisions", edit)):
    try:
        jsonschema.validate(obj, json.loads((REPO / "schemas" / "artifacts" / f"{name}.schema.json").read_text(encoding="utf-8")))
        print("valid:", name)
    except jsonschema.ValidationError as e:
        print("INVALID:", name, e.message)
        raise
    (out / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
dl = json.loads((P / "decision_log.json").read_text(encoding="utf-8"))
jsonschema.validate(dl, json.loads((REPO / "schemas" / "artifacts" / "decision_log.schema.json").read_text(encoding="utf-8")))
(out / "decision_log.json").write_text(json.dumps(dl, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("valid: decision_log")
