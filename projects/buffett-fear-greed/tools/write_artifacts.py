"""Write the pipeline artifacts + checkpoints for this run (research → edit), from timeline.json.
    python projects/buffett-fear-greed/tools/write_artifacts.py
"""
import json
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))
from lib.checkpoint import write_checkpoint  # noqa: E402

PID = "buffett-fear-greed"
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
ART = PROJ / "artifacts"
DUR = TL["duration_s"]


def opt(i, label, score, reason, rej=None):
    o = {"option_id": i, "label": label, "score": score, "reason": reason}
    if rej:
        o["rejected_because"] = rej
    return o


DECISIONS = [
    dict(decision_id="d-000", stage="proposal", category="approval_policy", subject="Run approval policy",
         options_considered=[opt("full_run_preauthorized", "User pre-authorized the full run up to render-ready", 1.0, "User: 中间我不会做任何决策参与，我相信你，计划也由你自己出，直到做到需要渲染那一步"),
                             opt("gate_each_stage", "Stop at every gate", 0.0, "default", "User explicitly waived intermediate decisions")],
         selected="full_run_preauthorized", reason="Explicit full-run delegation; the final render is done by the user locally.", user_visible=True, user_approved=True, confidence=1.0),
    dict(decision_id="d-001", stage="proposal", category="pipeline_selection", subject="Production pipeline",
         options_considered=[opt("animation", "animation (motion-graphics first)", 0.95, "Pure motion design + VO + music; no footage of a real person needed"),
                             opt("documentary-montage", "documentary-montage (archive footage)", 0.3, "", "Real footage of Buffett would need licensing and likeness care; motion design reads more premium here"),
                             opt("animated-explainer", "animated-explainer (templated)", 0.4, "", "Stock scene types look generic; brief demands very high aesthetics")],
         selected="animation", reason="Tribute + idea piece; abstract dots/lines carry the logic without imitating a real person.", user_visible=True, user_approved=True, confidence=0.9),
    dict(decision_id="d-002", stage="proposal", category="render_runtime_selection", subject="Composition runtime",
         options_considered=[opt("remotion", "Remotion (React, frame-exact)", 0.9, "Same stack as the previous project; per-frame canvas + word-timed type; user renders locally with render.py"),
                             opt("hyperframes", "HyperFrames (HTML/GSAP)", 0.5, "", "Good for GSAP-style motion, but the previous project and the user's local setup are proven on Remotion"),
                             opt("ffmpeg", "FFmpeg stills + Ken Burns", 0.1, "", "Cannot do beat-locked micro-animation")],
         selected="remotion", reason="Frame-exact sync with the 95 BPM grid and Doubao word timestamps; proven local render path.", user_visible=True, user_approved=True, confidence=0.85),
    dict(decision_id="d-003", stage="proposal", category="composition_mode", subject="Authoring mode",
         options_considered=[opt("atelier", "Atelier (hand-authored scenes)", 0.95, "Hero piece, very high aesthetic bar"),
                             opt("templated", "Templated cut.type scenes", 0.2, "", "Generic look")],
         selected="atelier", reason="Bespoke scenes adapted from the 素材库 references (see art-direction.md).", user_visible=True, user_approved=True, confidence=0.95),
    dict(decision_id="d-004", stage="proposal", category="voice_selection", subject="Narration TTS provider",
         options_considered=[opt("doubao_tts_3", "Doubao Seed-TTS 3.0 · multi_female_vv_v3_uranus_bigtts", 0.9, "Connected in this session; warm, conversational Mandarin; word timestamps"),
                             opt("doubao_xiaohe", "Doubao 3.0 · Xiaohe (Taiwan accent)", 0.5, "", "Accent less neutral for a mainland audience"),
                             opt("male_voice", "A male 3.0 voice", 0.0, "", "No other 3.0 voice IDs were accepted by the account (403 resource mismatch) and the voice list docs host was unreachable")],
         selected="doubao_tts_3", reason="Warm female narrator fits 生活情感; timestamps let words land exactly on screen.", user_visible=True, user_approved=True, confidence=0.75),
    dict(decision_id="d-005", stage="proposal", category="music_source", subject="Music",
         options_considered=[opt("synth_95", "Code-synthesized 95 BPM lo-fi / neo-soul score (numpy)", 0.8, "Beat grid identical to picture; no licensing; sections follow the story"),
                             opt("library_track", "A track from music_library/", 0.0, "", "music_library/ is empty in this checkout"),
                             opt("ai_music", "AI music generation", 0.0, "", "No music provider configured in this session")],
         selected="synth_95", reason="Swap-ready: props.musicFile can point at any 95 BPM track if the user prefers a produced song.", user_visible=True, user_approved=True, confidence=0.7),
    dict(decision_id="d-006", stage="script", category="concept_selection", subject="Hook (0–4 s)",
         options_considered=[opt("news_flatline", "ECG/market pulse flatlines + 突发 chyron · 今天，巴菲特走了。→ 他留下一句话，大多数人，一辈子都做反了。", 0.9, "News (user asked to open with it) + conflict (做反了) + curiosity (哪句话？)"),
                             opt("quote_first", "Open on the quote", 0.5, "", "Quote alone has no conflict; the news is the reason to stop scrolling today")],
         selected="news_flatline", reason="Plays the news literally in the first 2 s and opens a loop that the quote closes at 7.6 s.", user_visible=True, user_approved=True, confidence=0.85),
    dict(decision_id="d-007", stage="scene_plan", category="playbook_selection", subject="Look",
         options_considered=[opt("dark_line", "素材库 reference:firewater-dark-line-style — warm near-black, warm-white lines, old gold; 涨红跌绿", 0.9, "Memorial tone + premium; colour carries the meaning (red=greed, green=fear, gold=Buffett)"),
                             opt("neon_hud", "Neon HUD/tech", 0.2, "", "Wrong emotional register for a tribute")],
         selected="dark_line", reason="Calm, elegant, readable; one colour system for the whole argument.", user_visible=True, user_approved=True, confidence=0.85),
]


def main():
    lines = TL["lines"]
    research = {
        "version": "1.0", "topic": "巴菲特去世 · 别人贪婪时我恐惧，别人恐惧时我贪婪", "research_date": "2026-12-02",
        "landscape": {"existing_content": [
                          {"title": "巴菲特名言合集", "source": "douyin", "angle": "quote cards", "what_it_covers": "the quote, read aloud", "what_it_misses": "never shows why most people do the opposite"},
                          {"title": "股神是怎么炼成的", "source": "bilibili", "angle": "biography", "what_it_covers": "life timeline", "what_it_misses": "no takeaway for the viewer"},
                          {"title": "逆向投资讲解", "source": "blog", "angle": "finance explainer", "what_it_covers": "contrarian investing", "what_it_misses": "too technical, stocks only"}],
                      "saturated_angles": ["Buffett's net worth", "Buffett's lifestyle trivia"],
                      "underserved_gaps": ["Show the viewer doing the opposite (高买低卖) before preaching", "Carry the rule beyond stocks into life choices"]},
        "data_points": [
            {"claim": "Buffett's op-ed 'Buy American. I Am.' ran in October 2008, at the height of the financial crisis", "source_url": "https://www.nytimes.com/2008/10/17/opinion/17buffett.html", "credibility": "primary_source"},
            {"claim": "Berkshire Hathaway's cash pile hit a record $381.7B in Q3 2025 (above $300B since 2024)", "source_url": "https://fortune.com/2025/11/01/warren-buffett-berkshire-hathaway-q3-earnings-cash-pile-382-billion-brk-stock-buybacks/", "credibility": "secondary_source"},
            {"claim": "Lehman Brothers filed for bankruptcy in September 2008", "source_url": "https://en.wikipedia.org/wiki/Bankruptcy_of_Lehman_Brothers", "credibility": "secondary_source"},
            {"claim": "Warren Buffett born 30 Aug 1930; death on 2026-12-02 as stated by the user (not independently confirmed by search at production time)", "source_url": "https://en.wikipedia.org/wiki/Warren_Buffett", "credibility": "anecdotal"},
        ],
        "audience_insights": {"common_questions": ["这句话到底什么意思？", "普通人怎么用？", "为什么明知道还做不到？"], "misconceptions": [{"myth": "这只是炒股技巧", "reality": "it is about not being carried by crowd emotion — in any decision"}, {"myth": "逆向 = 永远和别人对着干", "reality": "it is about the extremes: calm when everyone is hot, brave when everyone is frozen"}], "knowledge_level": "general"},
        "angles_discovered": [{"name": "大多数人做反了", "hook": "他留下一句话，大多数人，一辈子都做反了。", "type": "contrarian", "why_now": "news of his death today"},
                              {"name": "不只是股票", "hook": "这句话，从来不只是关于股票。", "type": "evergreen", "why_now": "tribute pieces flood feeds with finance-only takes"},
                              {"name": "逆着人群", "hook": "所有人都在逃的时候，他在报纸上写：我在买入。", "type": "narrative", "why_now": "his best-known act of courage, retold on the day he died"}],
        "sources": [{"url": "https://www.nytimes.com/2008/10/17/opinion/17buffett.html", "title": "Buy American. I Am. (W. Buffett, 2008)", "used_for": "proof beat"},
                    {"url": "https://fortune.com/2025/11/01/warren-buffett-berkshire-hathaway-q3-earnings-cash-pile-382-billion-brk-stock-buybacks/", "title": "Berkshire cash pile $382B", "used_for": "三千多亿美元现金"},
                    {"url": "https://www.bloomberg.com/news/articles/2025-05-03/buffett-s-berkshire-boosts-cash-hoard-to-record-347-7-billion", "title": "Berkshire cash record $347.7B (May 2025)", "used_for": "cash figure cross-check"},
                    {"url": "https://en.wikipedia.org/wiki/Bankruptcy_of_Lehman_Brothers", "title": "Bankruptcy of Lehman Brothers", "used_for": "2008 headline"},
                    {"url": "https://en.wikipedia.org/wiki/Warren_Buffett", "title": "Warren Buffett", "used_for": "birth year 1930, quote attribution"}],
    }
    proposal = {
        "version": "1.0",
        "concept_options": [
            {"id": "c1", "title": "做反了 — 高买低卖的你 vs 逆着人群的他", "hook": "今天，巴菲特走了。他留下一句话，大多数人，一辈子都做反了。", "narrative_structure": "myth_busting",
             "visual_approach": "Remotion atelier, dark-line style; one chart where 你 buys the top and sells the bottom; crowd of dots for herd + contagion; gold dot = Buffett against the flow",
             "target_duration_seconds": round(DUR), "why_this_works": "Resonance first (the viewer's own 高买低卖), then why (herd + contagion), proof (2008 / cash), life meaning, tribute",
             "key_points": ["你买在山顶、卖在最低", "贪婪和恐惧会传染", "2008 我在买入 / 3000亿现金", "热的时候冷静，冷的时候勇敢"]},
            {"id": "c2", "title": "名言碑文 · 纯排版致敬", "hook": "别人贪婪时我恐惧", "narrative_structure": "story", "visual_approach": "Kinetic typography only", "target_duration_seconds": 45, "why_this_works": "Elegant but no story", "key_points": ["quote typeset as monument", "1930—2026"]},
            {"id": "c3", "title": "一生逆行 · 传记蒙太奇", "hook": "九十六年，他一直在逆着人群走", "narrative_structure": "timeline", "visual_approach": "Timeline of his big contrarian calls", "target_duration_seconds": 120, "why_this_works": "Rich, but about him, not the viewer", "key_points": ["1960s/1970s/2008 calls", "ends with the quote"]},
        ],
        "selected_concept": {"concept_id": "c1", "rationale": "Only concept that makes the quote understandable and personal", "modifications": []},
        "production_plan": {
            "pipeline": "animation",
            "stages": [
                {"stage": "assets", "tools": [{"tool_name": "doubao_tts", "role": "narration (28 lines, word timestamps)", "provider": "doubao", "available": True},
                                              {"tool_name": "synth_music.py", "role": "95 BPM score + SFX", "provider": "local", "available": True}], "approach": "TTS in-session via connected Doubao 3.0; score synthesized from timeline"},
                {"stage": "compose", "tools": [{"tool_name": "video_compose", "role": "Remotion atelier render", "provider": "remotion", "available": True}], "approach": "render_runtime=remotion, composition_mode=atelier; rendered by the user locally"},
            ],
            "render_runtime": "remotion", "composition_mode": "atelier", "renderer_family": "animation-first",
            "art_direction": "projects/buffett-fear-greed/art-direction.md", "decision_log_ref": "artifacts/decision_log.json",
        },
        "cost_estimate": {"total_estimated_usd": 0.01, "line_items": [{"tool": "doubao_tts", "operation": "28 narration lines (~500 chars, two passes)", "quantity": 56, "estimated_usd": 0.01}], "budget_verdict": "within_budget"},
        "approval": {"status": "approved", "user_notes": "Pre-authorized by user for full run (decision d-000)"},
    }
    script = {"version": "1.0", "title": "别人恐惧时，我贪婪 — 致敬巴菲特", "total_duration_seconds": round(DUR, 2),
              "sections": [{"id": l["id"], "text": l["text"], "start_seconds": l["start"], "end_seconds": round(l["start"] + l["duration"], 3), "speaker_directions": l["delivery"]} for l in lines]}
    scene_plan = {"version": "1.0", "scenes": [{"id": s["id"], "type": "animation", "description": s["subject"], "start_seconds": s["start"], "end_seconds": s["end"]} for s in TL["scenes"]]}
    assets = [{"id": "music", "type": "music", "path": "projects/buffett-fear-greed/public/music.wav", "source_tool": "music/synth_music.py", "scene_id": "all"},
              {"id": "sfx", "type": "sfx", "path": "projects/buffett-fear-greed/public/sfx.wav", "source_tool": "music/synth_music.py", "scene_id": "all"}]
    assets += [{"id": f"vo_{l['id']}", "type": "narration", "path": f"projects/buffett-fear-greed/public/vo/{l['id']}.wav", "source_tool": "doubao_tts", "scene_id": next(s["id"] for s in TL["scenes"] if s["start"] <= l["start"] < s["end"])} for l in lines]
    manifest = {"version": "1.0", "assets": assets}
    edit = {"version": "1.0", "render_runtime": "remotion", "composition_mode": "atelier",
            "cuts": [{"id": s["id"], "source": f"scenes (atelier) · {s['id']}", "in_seconds": s["start"], "out_seconds": s["end"], "reason": s["subject"]} for s in TL["scenes"]]}
    dlog = {"version": "1.0", "project_id": PID, "decisions": DECISIONS}

    for name, obj in [("research_brief", research), ("proposal_packet", proposal), ("script", script), ("scene_plan", scene_plan),
                      ("asset_manifest", manifest), ("edit_decisions", edit), ("decision_log", dlog)]:
        (ART / f"{name}.json").write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")

    pdir = PROJ.parent
    stages = [("research", {"research_brief": research}), ("proposal", {"proposal_packet": proposal, "decision_log": dlog}),
              ("script", {"script": script}), ("scene_plan", {"scene_plan": scene_plan}), ("assets", {"asset_manifest": manifest}),
              ("edit", {"edit_decisions": edit})]
    for stage, arts in stages:
        p = write_checkpoint(pdir, PID, stage, "completed", arts, pipeline_type="animation", human_approval_required=True, human_approved=True,
                             metadata={"approval_basis": "user pre-authorized full run (d-000)"})
        print("checkpoint", p.name)


if __name__ == "__main__":
    main()
