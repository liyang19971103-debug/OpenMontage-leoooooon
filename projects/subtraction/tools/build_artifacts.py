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
    ("hook", "开头（3 版可替换）", "hook", "scan",
     "H1：⚠ 存储空间已满 99.8%（设备：你的人生）／H2：越往人生里加东西，为什么越空？／H3：别再努力了。→ 别再往里加了。",
     "animation", "introduce_subject", "全屏系统警报 / 反向双进度条 / 删除线大字", "弹簧砸入 + 三次节拍通知", "motion:233154 锚词砸出 · atlas:linear-motion-blur"),
    ("scan", "扫描", "scan", "add",
     "正在扫描：你的人生 → 文件列表（别人的期待.zip / 比较.log / 证明自己.exe / 如果……就好了.tmp / 过去的后悔.bak / 🔒我应该成为的样子.exe）→ 树状图：真正的生活，只占 3%。剩下的，全是附着在生活上的东西。",
     "screen_recording", "establish_context", "文件列表 + 观察镜 → 树状占用图", "逐行落位 + 镜片下移；9 帧一块的树状图生长", "reference:firewater-lens · motion:257987"),
    ("add", "扩容（加法）", "add", "full",
     "你一直用的办法：扩容。再买一个／再升一级／再证明一次 → 扩容一次，满得更快一次。→ 加法，解决不了满。",
     "diagram", "build_tension", "三张扩容卡 → 实时使用率折线", "每次复制保留上一份痕迹；折线逐帧画出 HUD 数值", "reference:firewater-copies · reference:firewater-curve"),
    ("laozi", "为道日损", "full", "del",
     "＋ 的竖笔掉落成 －。两千多年前，老子说：为学日益，为道日损。（原典 ①）学东西，是每天加一点；想明白，是每天减一点。",
     "text_card", "deliver_payload", "签名符号 ＋→－", "重力掉落 + 宋体引文缓入", "自写（签名符号）"),
    ("del", "开始删除（30% 再钩子）", "del", "errSel",
     "开始删除。逐个删除 5 个缓存（像素崩解、HUD 下降、对应颜色从画面消失）→ 这些不是你。只是缓存。",
     "screen_recording", "deliver_payload", "光标 + 文件行像素崩解", "点击→崩解→余下行上移；×999 碎片爆散", "atlas:pixelation-2 + effects.js particles"),
    ("err", "删除失败", "errSel", "proc",
     "拖动「工作」到删除区 → ✕ 删除失败：对象错误。要删的不是「工作」，是这条绑定：工作 ═ 我的价值 → 绑定断开、两个都还在 → 减的是执着，不是生活。",
     "diagram", "emotional_beat", "文件夹 → 报错窗 → 绑定连线断裂", "拖拽回弹 + 色差抖动 + 连线断裂", "atlas:chromatic-aberration · effects.js glitch"),
    ("proc", "两个进程", "proc", "last",
     "任务管理器：进程 A 做事 + 必须成功才配存在（CPU 100%）／进程 B 做事（CPU 12%），产出一样。同样全力去做。区别只是：做完，松手。",
     "diagram", "comparison", "两条 CPU 实时曲线", "A 曲线由 HAT 包络驱动；结束线程后归于平静", "motion:979508 仪表 HUD"),
    ("last", "最后一个文件（60% 再钩子）", "last", "silence",
     "还剩最后一个文件。也是最大的那个。我应该成为的样子.exe 占用 74% · 创建于：很小的时候 → 删掉它，我还剩什么？我会不会……什么都不是？→ 确认对话框",
     "animation", "build_tension", "1-bit 抖动的巨大文件图标", "随恐惧增大的阈值噪声 + 推近 + 抖动", "atlas:bayer-ordered-dither"),
    ("silence", "近静音", "silence", "drop",
     "只剩确认对话框；光标慢慢从「取消」移到「删除」，悬停，点击。",
     "animation", "emotional_beat", "对话框 + 光标", "无震动、无网格、无图标；只剩心跳声", "自写（留白）"),
    ("remain", "剩下的", "drop", "gold",
     "纸白。76.9% → 3.0%。系统没有崩溃。剩下的，是生活本身。仍在运行：心跳 / 呼吸 / 愈合。以上进程，从不需要你管理。→ 何期自性，本自具足。—— 慧能（原典 ②）→ 你本来就够。不用成为谁。",
     "text_card", "resolution", "纸面上的大数字 → 进程清单 → 宋体引文", "数字倒数 + 进程按鼓点落位", "自写（反相为纸白：atlas:color-inversion 的思路）"),
    ("gold", "金句画面", "gold", "outro",
     "你不是不够，是太满了。／减的是执着，不是生活。— 减法",
     "text_card", "deliver_payload", "单帧可截图的海报排版", "两行砸入 + 底线展开", "自写（截图帧）"),
    ("outro", "开放提问", "outro", None,
     "如果只能删一个，你删什么？［________.exe］评论区写下文件名 ↓ ＋→－ 减法",
     "text_card", "call_to_action", "输入框 + 签名符号", "光标闪烁；竖笔最后一次掉落", "自写（签名符号）"),
]


def end(c):
    return 120.0 if c is None else s(c)


script = {
    "version": "1.0",
    "title": "减法",
    "total_duration_seconds": 120.0,
    "sections": [
        {"id": sid, "label": label, "text": text, "start_seconds": s(a), "end_seconds": end(b),
         "speaker_directions": "无旁白：屏幕文字即叙事（静音可看懂）", "source_ref": "与神对话书籍讨论（134 条）"}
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
