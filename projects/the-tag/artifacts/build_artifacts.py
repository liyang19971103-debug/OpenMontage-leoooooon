"""Writes the canonical pipeline artifacts + checkpoints for the-tag (run from repo root)."""
import json, sys, datetime
from pathlib import Path
REPO = Path(__file__).resolve().parents[3]; sys.path.insert(0, str(REPO))
from lib.checkpoint import write_checkpoint
P = REPO / "projects/the-tag"; A = P / "artifacts"
TL = json.loads((P / "timeline.json").read_text(encoding="utf-8"))
today = datetime.date.today().isoformat()
def dump(name, obj): (A / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8"); return obj

D = []
def dec(i, stage, cat, subj, opts, sel, reason, conf=0.85):
    D.append({"decision_id": i, "stage": stage, "category": cat, "subject": subj, "options_considered": opts,
              "selected": sel, "reason": reason, "user_visible": True, "user_approved": True, "confidence": conf})
dec("d-000", "research", "approval_policy", "Full-run pre-authorization",
    [{"option_id": "preauth", "label": "Agent decides every gate up to render", "score": 1.0, "reason": "User: 中间我不会做任何的决策参与…计划也由你自己出，直到做到需要渲染那一步"}],
    "preauth", "User explicitly pre-authorized all creative/production decisions; user renders the final locally.", 1.0)
dec("d-001", "proposal", "concept_selection", "Concept",
    [{"option_id": "tag", "label": "《别等以后》— 吊牌 (the price tag still on)", "score": 0.95, "reason": "Literal object everyone has seen at a grandparent's home; carries setup → payoff (cut the tag)"},
     {"option_id": "ledger", "label": "人生账本 — life as a savings ledger", "score": 0.6, "reason": "", "rejected_because": "abstract; viewer must decode the metaphor"},
     {"option_id": "candle", "label": "蜡烛 — a burning candle as lifetime", "score": 0.5, "reason": "", "rejected_because": "cliché; no resonance hook in the first 4 s"},
     {"option_id": "calendar", "label": "撕日历 — tear-off calendar countdown", "score": 0.55, "reason": "", "rejected_because": "kept only as one beat (s21)"}],
    "tag", "Strongest 0–4 s hook (最扎心的遗物不是旧东西，是新的), resonance first, every visual literal.")
dec("d-002", "proposal", "render_runtime_selection", "Composition runtime",
    [{"option_id": "remotion", "label": "Remotion (atelier)", "score": 0.9, "reason": "Frame-exact beat locking from a generated data grid; the user already renders Remotion atelier projects locally (insomnia-paradox)"},
     {"option_id": "hyperframes", "label": "HyperFrames (HTML/GSAP)", "score": 0.75, "reason": "Great kinetic type", "rejected_because": "user's proven local render path is Remotion; keeps one toolchain"},
     {"option_id": "ffmpeg", "label": "FFmpeg", "score": 0.1, "reason": "", "rejected_because": "cannot author motion graphics"}],
    "remotion", "Beat-locked micro-animation needs per-frame math; Remotion atelier is the user's working local path.")
dec("d-003", "proposal", "composition_mode", "Authoring mode",
    [{"option_id": "atelier", "label": "Atelier (hand-authored)", "score": 0.95, "reason": "Hero emotional short; must look one-off"},
     {"option_id": "templated", "label": "Stock cut.types", "score": 0.2, "reason": "", "rejected_because": "generic look"}],
    "atelier", "Hero piece; reuse engine knowledge + 素材库 techniques, not stock components.")
dec("d-004", "proposal", "voice_selection", "Narration TTS provider",
    [{"option_id": "doubao3_ruyayichen", "label": "Doubao Seed-TTS 3.0 · multi_male_ruyayichen_v3 (儒雅逸辰)", "score": 0.9, "reason": "Mature, refined male voice suits a late-night 情感 monologue; per-line delivery instructions"},
     {"option_id": "doubao3_vv", "label": "Doubao 3.0 · multi_female_vv_v3", "score": 0.8, "reason": "Warm female alternative (one flag: --voice)"},
     {"option_id": "doubao3_wennuanahu", "label": "Doubao 3.0 · multi_male_wennuanahu_v3 (温暖阿虎)", "score": 0.75, "reason": "Warmer, younger"}],
    "doubao3_ruyayichen", "Synthesized here through the connected Volcengine credential; re-voice locally with --voice.")
dec("d-005", "proposal", "music_source", "Score",
    [{"option_id": "c09", "label": "Pixabay · Sad Soul Hip Hop (AlexGrohl), 70 BPM", "score": 0.92, "reason": "Strongest beat pulse of 42 analysed tracks (5.3×), soul-sad harmony, built-in 4-bar drumless breakdown at 68.7 s"},
     {"option_id": "c22", "label": "Pixabay · Lofi Polaroids (FASSounds), 86 BPM", "score": 0.7, "reason": "Lofi with break", "rejected_because": "weaker pulse, lighter emotion"},
     {"option_id": "c00", "label": "Pixabay · Emotional Piano (AtlasAudio)", "score": 0.5, "reason": "", "rejected_because": "no drums → no 律动"},
     {"option_id": "synth", "label": "Procedural score (synth_music.py style)", "score": 0.4, "reason": "", "rejected_because": "lower production quality than a produced track"}],
    "c09", "Film t=0 = music bar 2 so drums enter at 6.86 s right after the hook; breakdown carries the mortality beat.")
dec("d-006", "proposal", "playbook_override", "Art direction",
    [{"option_id": "dark_line_gold", "label": "暗底线描 + gold tag, night→dawn palette arc", "score": 0.9, "reason": "Library card reference:firewater-dark-line-style + MotionGit 线稿故事; elegant without photo assets (no image/video gen configured)"},
     {"option_id": "photo_collage", "label": "Film-photo collage (时光碎片)", "score": 0.5, "reason": "", "rejected_because": "needs photographic assets; 0/31 image providers configured"}],
    "dark_line_gold", "See art-direction.md.")
dec("d-007", "script", "concept_selection", "Hook copy (0–4 s)",
    [{"option_id": "new", "label": "最扎心的遗物，不是旧东西，是新的。", "score": 1.0, "reason": "共鸣+冲突+悬念 in 3.4 s; punch lands on bar-1 downbeat"},
     {"option_id": "quote", "label": "人如果吃也舍不得吃…", "score": 0.4, "reason": "", "rejected_because": "quote-first opens with a lecture, not recognition"}],
    "new", "Resonance before argument (narrative-craft-lessons §2).")
dec("d-008", "assets", "capability_extension", "Fonts bundled offline",
    [{"option_id": "local_subset", "label": "Google Fonts subsets saved to public/fonts", "score": 0.9, "reason": "Render must not depend on fonts.googleapis.com (may be unreachable locally)"}],
    "local_subset", "Noto Serif SC, Noto Sans SC, LXGW WenKai TC subsets for exactly the glyphs used.")
# ---- v2 revisions (user feedback 2026-12-02): re-logged with the same (category, subject) ----
dec("d-009", "script", "concept_selection", "Hook copy (0–4 s)",
    [{"option_id": "now", "label": "你有多久，没好好享受当下了？ → 我们总说：等以后吧。 → 奶奶的衣柜里，挂着一件新大衣，吊牌，到现在都没剪。", "score": 1.0, "reason": "User choice; question → reason (等以后) → evidence; no 遗物"},
     {"option_id": "new", "label": "最扎心的遗物，不是旧东西，是新的。", "score": 0.3, "reason": "v1 hook", "rejected_because": "user: 遗物 is an inauspicious first word"},
     {"option_id": "clothes", "label": "你是不是也有一件，舍不得穿的衣服？", "score": 0.7, "reason": "agent recommendation", "rejected_because": "user preferred 享受当下"}],
    "now", "User-selected question hook + agent-designed bridge A (我们总说：等以后吧), user-approved.", 1.0)
dec("d-010", "proposal", "music_source", "Score",
    [{"option_id": "d67", "label": "Pixabay · Trap Instrumental Chill Sad (u_yh83vu7h05), 86.00 BPM", "score": 0.93, "reason": "Heaviest 808 low end of 68 analysed tracks; quiet→half→full structure + drumless break; 19% faster grid"},
     {"option_id": "c09", "label": "Pixabay · Sad Soul Hip Hop (AlexGrohl), 70 BPM", "score": 0.5, "reason": "v1 score", "rejected_because": "user: not gripping enough; low end thin, no real drop"},
     {"option_id": "d27", "label": "Pixabay · Emotional Inspiring (Orvien), 91 BPM", "score": 0.75, "reason": "cinematic swell", "rejected_because": "few drums, weaker groove"},
     {"option_id": "d59", "label": "Pixabay · Emotional (leberch), 87 BPM", "score": 0.6, "reason": "", "rejected_because": "flat energy"},
     {"option_id": "d35", "label": "Pixabay · Drill (BLESKSOUND), 96 BPM", "score": 0.5, "reason": "", "rejected_because": "too cold for the story"}],
    "d67", "User approved option A. Spliced on bar lines to the story (keys → half-808 → full-808 → break → full-808 → outro); VO carve-out (−10 dB above 200 Hz while narration plays) + impact SFX at 4 turning points.", 0.9)
dec("d-011", "edit", "budget_tradeoff", "Pacing",
    [{"option_id": "faster_track", "label": "Faster score (86 BPM), keep all content, VO +10%", "score": 0.9, "reason": "User choice: 换更快的配乐，内容不删"},
     {"option_id": "cut", "label": "Delete perfume/gift/ledger scenes", "score": 0.6, "reason": "", "rejected_because": "user wants to keep content"}],
    "faster_track", "108 s → 94.5 s including the new 6.3 s opening (question 6 beats + bridge 3 beats, per user: ~6 s, slower cuts).", 1.0)
dl = dump("decision_log", {"version": "1.0", "project_id": "the-tag", "decisions": D})
(P / "decision_log.json").write_text(json.dumps(dl, ensure_ascii=False, indent=1), encoding="utf-8")

rb = dump("research_brief", {"version": "1.0", "topic": "别等以后：舍不得吃穿用，省下的是廉价的一生", "research_date": today,
 "landscape": {"existing_content": [{"title": t, "source": "Douyin/Bilibili genre survey (agent knowledge)", "angle": a, "what_it_covers": c} for t, a, c in [
     ("情感号 quote-over-footage", "read the quote verbatim", "the words"), ("talking-head 鸡汤", "lecture", "the advice"), ("handwritten quote slideshow", "calligraphy", "the mood")]],
               "saturated_angles": ["reading the quote verbatim over sunsets", "生命无常 candle imagery"],
               "underserved_gaps": ["start from a concrete object everyone has seen (a coat with the tag still on)", "visual payoff: actually cutting the tag"]},
 "data_points": [
  {"claim": "Source quote supplied by the user (网络精句): 吃也舍不得吃…过好的不是一辈子，而是每一天", "source_url": "https://claude.ai/code", "source_name": "user brief", "credibility": "primary_source", "usable_as": "script_anchor"},
  {"claim": "Music c09 measures 70.00 BPM (backbeat fit residual 5 ms) with a drumless 4-bar breakdown at music 68.7–82.4 s", "source_url": "https://pixabay.com/music/", "source_name": "local analysis, music/prepare_music.py", "credibility": "primary_source", "surprise_factor": "notable", "usable_as": "structure"},
  {"claim": "Of 42 analysed Pixabay candidates, c09 had the highest beat-pulse ratio (5.3×) among tracks with drums", "source_url": "https://pixabay.com/music/", "source_name": "local analysis", "credibility": "primary_source", "usable_as": "music choice"}],
 "audience_insights": {"common_questions": ["我是不是也在‘留着以后’？", "节俭有错吗？", "怎样才算过好每一天？"], "misconceptions": [{"myth": "节俭就是对未来负责", "reality": "把最好的都留给以后，等于把最差的给了每一个今天"}], "knowledge_level": "general"},
 "angles_discovered": [
  {"name": "吊牌", "hook": "最扎心的遗物，不是旧东西，是新的。", "type": "narrative", "why_now": "evergreen; year-end 整理/断舍离 season"},
  {"name": "人生账本", "hook": "你这辈子，存下了什么？", "type": "contrarian", "why_now": "year-end bookkeeping"},
  {"name": "撕日历", "hook": "这本日历，你还剩多少页？", "type": "evergreen", "why_now": "new-year calendars"}],
 "sources": [
  {"url": "https://www.bilibili.com/video/BV1ows269ELo/", "title": "素材库 card reference:firewater-dark-line-style (暗底线描知识动画)", "used_for": "palette + linework language", "reliability": "secondary"},
  {"url": "https://motiongit.com/@fangcs/0109010001-line-story", "title": "素材库 card motion:560983 MotionGit 线稿故事", "used_for": "self-drawing gold line idea", "reliability": "secondary"},
  {"url": "https://github.com/codrops/ScrollBlurTypography", "title": "Codrops Scroll Blur Typography (素材库 Codrops card)", "used_for": "per-character blur reveal, ported to frame time", "reliability": "primary"},
  {"url": "https://github.com/codrops/TypeShuffleAnimation", "title": "Codrops Type Shuffle Animation", "used_for": "passbook digit shuffle", "reliability": "primary"},
  {"url": "https://github.com/codrops/RepetitiveTypography", "title": "Codrops Repetitive Typography", "used_for": "每一天 stacked repetition", "reliability": "primary"},
  {"url": "https://atlas.letz.ai/effect/film-grain", "title": "LetzAI Atlas film grain / halation / light leaks (素材库 atlas cards)", "used_for": "texture + lens look", "reliability": "secondary"},
  {"url": "https://pixabay.com/music/", "title": "Pixabay · Trap Instrumental Chill Sad (v2 score; v1 was Sad Soul Hip Hop by AlexGrohl)", "used_for": "score", "reliability": "primary"}]})
write_checkpoint(REPO / "projects", "the-tag", "research", "completed", {"research_brief": rb}, pipeline_type="animation")

pp = dump("proposal_packet", {"version": "1.0",
 "concept_options": [
  {"id": "tag", "title": "《别等以后》", "hook": "最扎心的遗物，不是旧东西，是新的。", "narrative_structure": "story", "visual_approach": "self-drawing gold line art on warm black, night→dawn palette, beat-locked micro motion", "target_duration_seconds": 108, "why_this_works": "arc: grandma's saved things → us → the quote → mortality (breakdown) → cut the tags → 今天就是那个以后. literal, relatable object; setup/payoff device; music structure mirrors the emotional arc"},
  {"id": "ledger", "title": "人生账本", "hook": "你这辈子，存下了什么？", "narrative_structure": "comparison", "visual_approach": "typographic ledger", "target_duration_seconds": 75, "why_this_works": "clear math, but abstract"},
  {"id": "calendar", "title": "撕日历", "hook": "这本日历，你还剩多少页？", "narrative_structure": "timeline", "visual_approach": "paper calendar", "target_duration_seconds": 60, "why_this_works": "rhythmic, but cliché"}],
 "selected_concept": {"concept_id": "tag", "rationale": "see decision d-001"},
 "production_plan": {"pipeline": "animation", "render_runtime": "remotion", "composition_mode": "atelier", "renderer_family": "animation-first",
   "art_direction": "projects/the-tag/art-direction.md", "decision_log_ref": "projects/the-tag/decision_log.json",
   "taste_profile": {"design_read": "Late-night letter about things kept for later; premium editorial restraint, locked to a 70 BPM soul groove.", "visual_variance": 6, "motion_intensity": 5, "information_density": 2,
     "palette_discipline": "warm black + warm white line + one gold accent; seal red used once", "layout_variation": "object close-ups, wide room, typographic slams, depth path, curtain, cream dawn",
     "reference_strategy": "local 素材库 cards (firewater dark linework, MotionGit 线稿故事, Codrops Scroll Blur / Type Shuffle / Repetitive Typography, LetzAI film grain / halation / light leaks)",
     "anti_patterns": ["stock text cards", "purple gradients", "boxed subtitles", "doubled caption + hero text"], "quality_gates": ["mute test: each scene readable in 1 s", "every scene entrance lands on a downbeat"]},
   "stages": [{"stage": "assets", "tools": [{"tool_name": "doubao_tts", "role": "narration", "provider": "doubao", "available": True}, {"tool_name": "pixabay_music", "role": "score", "provider": "pixabay", "available": True}], "approach": "Doubao 3.0 per-line + slot fit; Pixabay track cut to bar grid; procedural SFX"},
              {"stage": "compose", "tools": [{"tool_name": "video_compose", "role": "Remotion atelier render", "provider": "remotion", "available": True}], "approach": "user renders locally via render.py"}]},
 "cost_estimate": {"total_estimated_usd": 0.0, "line_items": [{"tool": "doubao_tts", "operation": "Seed-TTS 3.0 narration, 30 lines (~300 chars)", "quantity": 30, "estimated_usd": 0.0, "notes": "3.0 stream reports no usage; account quota"}, {"tool": "pixabay_music", "operation": "download 1 licensed track", "quantity": 1, "estimated_usd": 0.0}], "budget_verdict": "no_budget_set"},
 "approval": {"status": "approved", "user_notes": "Pre-authorized by user for full run (decision d-000)"}})
write_checkpoint(REPO / "projects", "the-tag", "proposal", "completed", {"proposal_packet": pp, "decision_log": dl}, pipeline_type="animation", human_approval_required=True, human_approved=True)

sc = dump("script", {"version": "1.0", "title": "别等以后", "total_duration_seconds": TL["duration_s"],
 "sections": [{"id": l["id"], "text": l["text"], "start_seconds": l["start"], "end_seconds": l["slot_end"], "speaker_directions": l["delivery"]} for l in TL["lines"]]})
write_checkpoint(REPO / "projects", "the-tag", "script", "completed", {"script": sc}, pipeline_type="animation", human_approval_required=True, human_approved=True)

sp = dump("scene_plan", {"version": "1.0", "scenes": [{"id": s["id"], "type": "animation", "description": s["subject"], "start_seconds": s["start"], "end_seconds": s["end"]} for s in TL["scenes"]]})
write_checkpoint(REPO / "projects", "the-tag", "scene_plan", "completed", {"scene_plan": sp}, pipeline_type="animation", human_approval_required=True, human_approved=True)
print("artifacts + checkpoints written")

# ---------------- assets + edit (compose is run by the user locally) ----------------
props = json.loads((A / "props.json").read_text(encoding="utf-8"))
assets = [{"id": v["id"], "type": "narration", "path": f"projects/the-tag/public/{v['file']}", "source_tool": "doubao_tts", "scene_id": next((s["id"] for s in TL["scenes"] if s["start"] <= v["start"] < s["end"]), TL["scenes"][-1]["id"]),
           "provider": "doubao", "model": "doubao-seed-tts-3.0", "duration_seconds": v["duration"], "format": "wav"} for v in props["vo"]]
assets += [
 {"id": "music", "type": "music", "path": "projects/the-tag/public/music.mp3", "source_tool": "pixabay_music", "scene_id": "all", "provider": "pixabay", "license": "Pixabay Content License", "original_url": "https://pixabay.com/music/", "duration_seconds": TL["duration_s"], "format": "mp3",
  "generation_summary": "Trap Instrumental Chill Sad, spliced on bar lines per timeline.music.edit (86 BPM), VO carve-out baked in"},
 {"id": "sfx", "type": "sfx", "path": "projects/the-tag/public/sfx.mp3", "source_tool": "music/prepare_music.py", "scene_id": "all", "provider": "local", "format": "mp3", "generation_summary": f"{len(TL['sfx'])} procedural cues on the beat grid"},
 *[{"id": f"font_{n}", "type": "font", "path": f"projects/the-tag/public/fonts/{n}.woff2", "source_tool": "lib/fetch_fonts.py", "scene_id": "all", "provider": "google_fonts", "license": "SIL OFL 1.1", "format": "woff2"} for n in ["serif-900", "serif-600", "hand-400", "sans-400"]],
 *[{"id": f"scene_{s['id']}", "type": "animation", "path": f"projects/the-tag/snapshots/{s['id']}.jpg", "source_tool": "remotion atelier (scenes/*.tsx)", "scene_id": s["id"], "format": "tsx"} for s in TL["scenes"]],
]
am = dump("asset_manifest", {"version": "1.0", "assets": assets})
write_checkpoint(REPO / "projects", "the-tag", "assets", "completed", {"asset_manifest": am}, pipeline_type="animation", human_approval_required=True, human_approved=True,
                 metadata={"note": "approved under full-run pre-authorization d-000; snapshots/ holds one still per scene"})
ed = dump("edit_decisions", {"version": "1.0", "render_runtime": "remotion", "composition_mode": "atelier", "renderer_family": "animation-first",
 "cuts": [{"id": s["id"], "source": f"scenes:{s['id']}", "in_seconds": s["start"], "out_seconds": s["end"], "reason": s["subject"]} for s in TL["scenes"]],
 "bespoke": {"entry": "projects/the-tag/index.tsx", "composition_id": "BieDengYiHou", "props_path": "projects/the-tag/artifacts/props.json", "public_dir": "projects/the-tag/public", "art_direction": "projects/the-tag/art-direction.md", "crf": 18},
 "metadata": {"bpm": TL["bpm"], "music_edit": TL["music"]["edit"], "duration_s": TL["duration_s"], "captions": "per-line, suppressed where the hero type already says it"}})
write_checkpoint(REPO / "projects", "the-tag", "edit", "completed", {"edit_decisions": ed}, pipeline_type="animation")
print("assets + edit checkpoints written")
