"""Write the canonical pipeline artifacts for 《白天不属于你》 from timeline.json and validate them.

    python projects/night-is-mine/tools/build_artifacts.py
"""
from __future__ import annotations

import json
from pathlib import Path

import jsonschema

P = Path(__file__).resolve().parents[1]
REPO = P.parents[1]
TL = json.loads((P / "timeline.json").read_text("utf-8"))
FPS = TL["fps"]
CUE = TL["cues"]
L = {l["id"]: l for l in TL["lines"]}
s = lambda fr: round(fr / FPS, 2)

SCENES = [
    ("s1_hook", "animation", 0, CUE["turn"], "钩子：深夜被窝里被手机照亮的脸（p01）。第 0 帧即完整问句「我为什么要熬夜？」；「空虚」两字是镂空描边，画面同步褪成黑白。", ["L01", "L02"]),
    ("s2_turn", "text_card", CUE["turn"], CUE["ask"], "「那我问你——」：黑场 + 冷光闪，字砸入。", ["L03"]),
    ("s3_ask", "animation", CUE["ask"], CUE["simple"], "昼/夜对开：上半屏冷白办公室（09:00·白天），下半屏深夜被窝（02:18·深夜），追问逐字跟读。", ["L04", "L05"]),
    ("s4_simple", "animation", CUE["simple"], L["L07"]["start"], "「因为很简单。」：只剩一只秒针随钟声跳动的表盘，riser 推进，表盘化作白天的太阳（匹配剪辑）。", ["L06"]),
    ("s5_drop", "animation", L["L07"]["start"], CUE["ledger"], "Three.js 窗城：白天每扇窗都被占用；drop 在「不属于你」上，天空瞬间入夜，窗户成片熄灭，只剩你那扇琥珀色的窗。", ["L07"]),
    ("s6_ledger", "diagram", CUE["ledger"], CUE["night"], "24 小时账本表盘：闹钟/地铁/老板/消息/累 逐拍盖红章，背景硬切对应实拍（p02–p06），顶部「还属于你的时间」24→02 小时；最后 00–02 点琥珀色切片「你」。", ["L08", "L09", "L10", "L11", "L12", "L13", "L14"]),
    ("s7_night", "animation", CUE["night"], CUE["soft"], "琥珀色冲入夜晚：地板上戴耳机看窗外的人（p07）→ 闭眼（眼睑黑场）→ 07:00 闹钟（p02）→ 词条卡「报复性熬夜」→ 开场同一张床重新调成暖色 + 「只属于你的时间」计时器上锁。", ["L15", "L16", "L17", "L18", "L19"]),
    ("s8_ending", "animation", CUE["soft"], TL["total"], "镜头从你那扇窗拉远，整座城的深夜窗户随琶音逐个亮起（你不是一个人）；CTA：还没睡的人 02:3X / 评论区报个时间 / 点赞·关注·评论 / 下个深夜见。", ["L20", "L21", "L22"]),
]

script = {
    "version": "1.0", "title": "白天不属于你", "total_duration_seconds": s(TL["total"]),
    "sections": [{"id": l["id"], "text": l["text"], "start_seconds": s(l["start"]), "end_seconds": s(l["end"])} for l in TL["lines"]],
}
scene_plan = {
    "version": "1.0",
    "scenes": [{"id": i, "type": t, "description": d, "start_seconds": s(a), "end_seconds": s(b)} for i, t, a, b, d, _ in SCENES],
}
assets = []
plates = {"p01_bed": "s1_hook", "p02_alarm": "s6_ledger", "p03_subway": "s6_ledger", "p04_office": "s3_ask",
          "p05_messages": "s6_ledger", "p06_sofa": "s6_ledger", "p07_floor": "s7_night", "p08_dawn": "unused"}
for k, sc in plates.items():
    assets.append({"id": k, "type": "image", "path": f"projects/night-is-mine/public/img/{k}.jpg", "source_tool": "seedream_image", "scene_id": sc})
for l in TL["lines"]:
    sc = next(i for i, *_, ids in SCENES if l["id"] in ids)
    assets.append({"id": f"vo_{l['id']}", "type": "narration", "path": f"projects/night-is-mine/public/vo/{l['id']}.wav", "source_tool": "doubao_tts", "scene_id": sc})
assets.append({"id": "mix", "type": "music", "path": "projects/night-is-mine/public/mix.mp3", "source_tool": "music/synth_music.py (procedural, original)", "scene_id": "all"})
assets.append({"id": "city3d", "type": "3d_world", "path": "projects/night-is-mine/scenes/City3D.tsx", "source_tool": "three.js via @remotion/three", "scene_id": "s5_drop"})
manifest = {"version": "1.0", "assets": assets}
edit = {
    "version": "1.0", "render_runtime": "remotion", "composition_mode": "atelier",
    "cuts": [{"id": i, "source": f"NightIsMine#{i}", "in_seconds": s(a), "out_seconds": s(b)} for i, _, a, b, _, _ in SCENES],
    "bespoke": {"entry": "projects/night-is-mine/index.tsx", "composition_id": "NightIsMine", "public_dir": "projects/night-is-mine/public", "art_direction": "projects/night-is-mine/art-direction.md", "crf": 18},
}


def opt(oid, label, score, reason, rej=None):
    o = {"option_id": oid, "label": label, "score": score, "reason": reason}
    if rej:
        o["rejected_because"] = rej
    return o


D = [
    ("idea", "approval_policy", "Gate policy for this run",
     [opt("full-auto", "全程自主，停在渲染前", 1.0, "用户原话：'中间我不会做任何的决策参与，计划也由你自己出……直到做到需要渲染哪一步'"),
      opt("gated", "按 manifest 在各阶段门停下", 0.1, "pipeline 默认", "用户书面预授权全程自主；本条即 AGENT_GUIDE 要求的预授权记录")],
     "full-auto", "用户对整次运行预授权；停止点 = 可渲染的工程 + 给本地 AI 的渲染提示词。"),
    ("idea", "concept_selection", "Concept / angle",
     [opt("day-not-yours", "白天不属于你：把一天记成账本，算出只剩 2 小时属于自己 → 熬夜是在把时间抢回来 → 别骂自己", 0.95, "原句的核心是「白天的世界不属于你」，账本把抽象共鸣变成可算的数字（24→2 小时），结尾给出理解而非说教，利于评论与转发"),
      opt("warning", "熬夜危害科普", 0.2, "", "与原句情绪相反，会把共鸣者推开"),
      opt("poetic", "纯诗意城市夜景 MV", 0.4, "", "好看但信息量低，看完没有可说的点，评论率低")],
     "day-not-yours", "共鸣点在第 1 秒就出现（被窝里刷手机的脸 + 原话），结构=原话 → 证明（账本）→ 命名（报复性熬夜）→ 理解（太想做一会儿自己）→ 互动（报个时间）。"),
    ("idea", "voice_selection", "Narration TTS voice",
     [opt("multi_male_shenyeboke_v3_uranus_bigtts", "豆包 3.0 · 深夜播客（男）", 0.95, "名字与气质都是深夜独白，低声贴麦，契合原话的自问自答"),
      opt("multi_male_wennuanahu_v3_uranus_bigtts", "豆包 3.0 · 温暖阿虎", 0.6, "", "偏阳光，压不住深夜的疲惫感"),
      opt("multi_female_vv_v3_uranus_bigtts", "豆包 3.0 · vivi（女）", 0.55, "", "原话是第一人称男性语感的自问自答"),
      opt("multi_male_ruyayichen_v3_uranus_bigtts", "豆包 3.0 · 儒雅逸辰", 0.5, "", "过于成熟播音腔，像讲道理")],
     "multi_male_shenyeboke_v3_uranus_bigtts", "Seed-TTS 3.0 逐句带情绪指令合成，后期统一 1.07× 变速（不变调）收紧节奏。"),
    ("idea", "render_runtime_selection", "Composition runtime",
     [opt("remotion", "Remotion（atelier 手写）", 0.9, "需要 Three.js 窗城（@remotion/three 逐帧确定性渲染）+ 节拍时钟工作流（beatmap.gen.ts），仓库已有成熟的 render.py / 静帧自检链路"),
      opt("hyperframes", "HyperFrames（HTML/GSAP）", 0.6, "GSAP 适合字效", "3D 窗城与逐帧 beatmap 驱动在 React/Three 里更直接；本片没有需要 GSAP 插件独有能力的镜头"),
      opt("ffmpeg", "FFmpeg 拼图", 0.05, "", "会变成 PPT，违背简报")],
     "remotion", "用户把引擎选择交给 agent。"),
    ("idea", "composition_mode", "Templated vs atelier",
     [opt("atelier", "atelier：全新手写场景", 1.0, "爆款目标的单条主片"),
      opt("templated", "stock cut.type 拼装", 0.1, "", "用户明确要求不要偷懒、不要 PPT")],
     "atelier", "未使用任何 stock scene-type / registry 组件。"),
    ("assets", "provider_selection", "Image generation",
     [opt("seedream_v5", "fal.ai Seedream v5 pro", 0.9, "用户已配置；一条共享的胶片后缀（Cinestill 800T、颗粒、卤化光晕、墨蓝暗部）保证 8 张图同一卷底片"),
      opt("pixabay", "Pixabay 免费素材", 0.3, "", "本容器访问 pixabay 被 403；且很难找到同一卷胶片质感、同一主角气质的 8 张竖图")],
     "seedream_v5", "生成后在 Remotion 里再套统一调色（night/cold/warm/hollow）+ 全片颗粒与暗角，保证整体性。"),
    ("idea", "music_source", "Score",
     [opt("procedural", "原创程序化配乐（numpy 合成，节拍=时钟）", 0.9, "90 BPM，钟表滴答作为全片母题；drop 精确落在「不属于你」；画面所有脉冲读同一份 beatmap"),
      opt("pixabay", "Pixabay 曲库", 0.5, "", "本容器无法访问；且现成曲子无法让 drop 落在指定字上"),
      opt("reuse", "复用 the-tag 的曲子", 0.2, "", "与旧片重复")],
     "procedural", "music/synth_music.py 同时导出 mix 与 lib/beatmap.gen.ts。"),
]
decision_log = {"version": "1.0", "project_id": "night-is-mine", "decisions": [
    {"decision_id": f"d-{i + 1:03d}", "stage": st, "category": c, "subject": sub, "options_considered": o, "selected": sel, "reason": r,
     "user_visible": True, "user_approved": c == "approval_policy", "confidence": 0.9}
    for i, (st, c, sub, o, sel, r) in enumerate(D)]}

out = {"script": script, "scene_plan": scene_plan, "asset_manifest": manifest, "edit_decisions": edit, "decision_log": decision_log}
(P / "artifacts").mkdir(exist_ok=True)
for name, data in out.items():
    schema = json.loads((REPO / "schemas/artifacts" / f"{name}.schema.json").read_text())
    jsonschema.validate(data, schema)
    (P / "artifacts" / f"{name}.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
(P / "decision_log.json").write_text(json.dumps(decision_log, ensure_ascii=False, indent=1))
print("artifacts ok:", ", ".join(out))
