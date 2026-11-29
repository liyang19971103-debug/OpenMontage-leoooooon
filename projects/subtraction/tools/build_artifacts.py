"""Write the canonical pipeline artifacts for 《减法》 and validate them against schemas/.

    python projects/subtraction/tools/build_artifacts.py

Timings are read from src/beatmap.ts (the score's CUE table), so the artifacts can
never drift from what the composition actually does.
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


def s(name: str) -> float:
    return round(CUE[name] / FPS, 2)


# (id, label, start cue, end cue|None=120, on-screen text, scene type, role, primary visual subject, motion, library)
SCENES = [
    ("hook", "开头 H1（实验型，5 秒）", "hook", "scan",
     "字幕：两个人，做一模一样的事，→ 给其中一个，加一个念头——（A 被塞进'必须成功才配存在'，CPU 12%→100%）→ 一个快烧了，一个很轻松。（对比拍：100% VS 12% 大数字）→ 如果，你是 A——（B 退场，A 居中膨胀，标签变成'你 · 人生'，5 秒化为全屏警报）",
     "animation", "introduce_subject", "两张进程卡 → 数字对决 100% vs 12% → 只剩 A", "弹簧落位 → 过载抖动 → 对比重击 → 膨胀推近", "motion:979508 仪表 HUD · 参考视频'数字 VS 数字'"),
    ("scan", "警报 + 扫描", "scan", "add",
     "5s 警报：⚠ 你的人生 存储已满 99.8% → 字幕：先看看，你都装了什么——（文件逐拍落位）→ 树状图 → 真正的生活，只占 3%，→ 剩下的，全是附着的东西。",
     "screen_recording", "establish_context", "全屏警报 → 文件列表 + 观察镜 → 树状占用图", "警报收缩进 HUD；逐行落位；9 帧一块的树状图生长", "reference:firewater-lens · motion:257987"),
    ("add", "扩容（加法）", "add", "full",
     "字幕：你一直用的办法：扩容，→ 三张扩容卡 → 折线 → 可每扩一次，→ 就满得更快一次——→ 大字：加法，解决不了满。",
     "diagram", "build_tension", "三张扩容卡 → 实时使用率折线", "每次复制保留上一份痕迹；折线逐帧画出 HUD 数值", "reference:firewater-copies · reference:firewater-curve"),
    ("laozi", "为道日损", "full", "del",
     "＋ 的竖笔掉落成 －。字幕：两千多年前，老子早就说过：→ 大字：为学日益，为道日损。（原典 ①）→ 学东西，是每天加一点；→ 想明白，是每天减一点。→ 那就反过来——",
     "text_card", "deliver_payload", "签名符号 ＋→－", "重力掉落 + 宋体引文", "自写（签名符号）"),
    ("del", "开始删除（30% 再钩子）", "del", "errSel",
     "大字：开始删除。字幕：删一个，轻一点，→ 再删一个——→ 还有这 999 个——→ 这些不是你，只是缓存。",
     "screen_recording", "deliver_payload", "光标 + 文件行像素崩解", "点击→崩解→余下行上移；×999 碎片爆散", "atlas:pixelation-2 + effects.js particles"),
    ("err", "删除失败", "errSel", "proc",
     "字幕：那，工作也删了吧——→ ✕ 删除失败：对象错误 → 要删的不是工作，→ 是这条绑定——（工作 ═ 我的价值 断开，两个都还在）→ 大字：减的是执着，不是生活。",
     "diagram", "emotional_beat", "文件夹 → 报错窗 → 绑定连线断裂", "拖拽回弹 + 色差抖动 + 连线断裂", "atlas:chromatic-aberration · effects.js glitch"),
    ("proc", "两个进程（回收开头）", "proc", "last",
     "同一组进程卡回来了。字幕：两个人，做一模一样的事——→ 一个把自己押上去，一个没有，→ 区别只是：做完，松手。（线程被删，A 回落到 12%，产出一样）",
     "diagram", "comparison", "两张进程卡（与开头相同）", "A 曲线由 HAT 包络驱动；结束线程后归于平静", "motion:979508 仪表 HUD"),
    ("last", "最后一个文件（60% 再钩子）", "last", "silence",
     "字幕：还剩最后一个文件，→ 也是最大的那个——→ 我应该成为的样子.exe 占用 74% · 创建于：很小的时候 → 删掉它，我还剩什么？→ 我会不会……什么都不是——→ 确认对话框",
     "animation", "build_tension", "1-bit 抖动的巨大文件图标", "随恐惧增大的阈值噪声 + 推近 + 抖动", "atlas:bayer-ordered-dither"),
    ("silence", "近静音", "silence", "drop",
     "没有字幕。只剩确认对话框；光标慢慢从「取消」移到「删除」，悬停，点击。",
     "animation", "emotional_beat", "对话框 + 光标", "无震动、无网格、无图标；只剩心跳声", "自写（留白）"),
    ("remain", "剩下的", "drop", "gold",
     "纸白。76.9% → 3.0%。字幕：系统没有崩溃，→ 剩下的，是生活本身。→ 心跳 / 呼吸 / 愈合 → 它们从来不需要你管理。→ 大字：何期自性，本自具足。—— 慧能（原典 ②）→ 大字：你本来就够。→ 字幕：不用成为谁。",
     "text_card", "resolution", "纸面上的大数字 → 进程清单 → 宋体引文", "数字倒数 + 进程按鼓点落位", "自写（反相为纸白：atlas:color-inversion 的思路）"),
    ("gold", "金句画面", "gold", "outro",
     "你不是不够，是太满了。／减的是执着，不是生活。— 减法",
     "text_card", "deliver_payload", "单帧可截图的海报排版", "两行砸入 + 底线展开", "自写（截图帧）"),
    ("outro", "开放提问", "outro", None,
     "＋→－ 减法。字幕：如果只能删一个，→ 你删什么——→ 删除文件：［________.exe］→ 评论区写下文件名。",
     "text_card", "call_to_action", "签名符号 + 输入框", "竖笔最后一次掉落；光标闪烁", "自写（签名符号）"),
]


def end(c):
    return 121.0 if c is None else s(c)


script = {
    "version": "1.0",
    "title": "减法",
    "total_duration_seconds": 121.0,
    "sections": [
        {"id": sid, "label": label, "text": text, "start_seconds": s(a), "end_seconds": end(b),
         "speaker_directions": "无旁白：讲述者字幕轨即叙事（src/subs.ts，静音可看懂）", "source_ref": "与神对话书籍讨论（134 条）"}
        for sid, label, a, b, text, *_ in SCENES
    ],
}
scene_plan = {
    "version": "1.0",
    "scenes": [
        {"id": sid, "type": typ, "description": f"{subj}。{motion}", "start_seconds": s(a), "end_seconds": end(b),
         "script_section_id": sid, "narrative_role": role, "overlay_notes": f"素材库：{lib}"}
        for sid, label, a, b, text, typ, role, subj, motion, lib in SCENES
    ],
}
edit_decisions = {
    "version": "1.0",
    "render_runtime": "remotion",
    "composition_mode": "atelier",
    "renderer_family": "animation-first",
    "bespoke": {
        "entry": "projects/subtraction/index.tsx",
        "composition_id": "Subtraction-H1",
        "props_path": "projects/subtraction/artifacts/props.json",
        "public_dir": "projects/subtraction/public",
        "art_direction": "projects/subtraction/art-direction.md",
    },
    "cuts": [
        {"id": sid, "source": f"bespoke:{sid}", "in_seconds": s(a), "out_seconds": end(b), "reason": label}
        for sid, label, a, b, *_ in SCENES
    ],
    "music": {"asset_id": "public/music.mp3 (procedural, tools/make_music.py, 120 BPM, D minor)", "volume": 1.0, "fade_in_seconds": 0, "fade_out_seconds": 0.4},
    "subtitles": {"enabled": False},
    "metadata": {"hook_variants": ["Subtraction-H1", "Subtraction-H2", "Subtraction-H3"], "hook_tests": ["HookTest-H1", "HookTest-H2", "HookTest-H3"]},
}

out = P / "artifacts"
out.mkdir(exist_ok=True)
for name, obj in (("script", script), ("scene_plan", scene_plan), ("edit_decisions", edit_decisions)):
    schema = json.loads((REPO / "schemas" / "artifacts" / f"{name}.schema.json").read_text(encoding="utf-8"))
    jsonschema.validate(obj, schema)
    (out / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("valid:", name)

dl = json.loads((P / "decision_log.json").read_text(encoding="utf-8"))
jsonschema.validate(dl, json.loads((REPO / "schemas" / "artifacts" / "decision_log.schema.json").read_text(encoding="utf-8")))
(out / "decision_log.json").write_text(json.dumps(dl, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print("valid: decision_log")
