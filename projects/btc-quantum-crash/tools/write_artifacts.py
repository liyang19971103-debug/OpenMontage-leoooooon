"""Write the run's artifacts (research → edit) and decision log from timeline.json.
    python projects/btc-quantum-crash/tools/write_artifacts.py
"""
import json
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
ART = PROJ / "artifacts"


def opt(i, label, score, reason, rej=None):
    o = {"option_id": i, "label": label, "score": score, "reason": reason}
    if rej:
        o["rejected_because"] = rej
    return o


SOURCES = [
    {"claim": "Buffett died 2026-12-01 at 96 (Berkshire announcement)", "url": "https://www.benzinga.com/crypto/cryptocurrency/26/12/63784626/warren-buffett-dies-at-96-after-calling-bitcoin-rat-poison-squared-and-vowing-i-never-will-own-crypto"},
    {"claim": "BTC near $60K on Dec 2; worst two-day slide in four years; below $49K", "url": "https://cryptodaily.co.uk/2026/12/warren-buffett-dies-at-96-as-btc-his-rat-poison-squared-hovers-near-60k"},
    {"claim": "Worst two-day slide in four years", "url": "https://www.tokenpost.com/news/investing/68797"},
    {"claim": "BTC wick to ~$41,666–41,679 (Coinbase); $3.62B liquidations in 24h", "url": "https://news.bitcoin.com/market-updates/bitcoin-price-sinks-to-41666-as-3-62b-in-liquidations-shake-markets/"},
    {"claim": "Crypto market −15.6% in 24h, liquidations $3.62B; Fear & Greed 6", "url": "https://www.tokenpost.com/news/investing/68929"},
    {"claim": "Quantum panic; NSA urges faster PQC migration; ETF Nov outflow $6.2B; experts: 1,200+ logical qubits needed; devs promise post-quantum BIPs by end of Jan 2027", "url": "https://www.21jingji.com/article/20261204/herald/19ffec15e1f12efcf61672d5e809bf95.html"},
    {"claim": "US officials: threat not immediate", "url": "https://news.futunn.com/post/1006438698/quantum-panic-triggers-13-plunge-in-bitcoin-us-officials-clarify"},
    {"claim": "Dec 3 spot BTC ETF net outflow $715.6M", "url": "https://blockweeks.com/article/349941"},
    {"claim": "Analysis: quantum is the trigger, leverage + ETF flows the driver", "url": "https://www.okx.com/en-us/orbit/insight/94519392892288"},
]

DECISIONS = [
    dict(decision_id="d-000", stage="proposal", category="approval_policy", subject="Run approval policy",
         options_considered=[opt("full_run_preauthorized", "User pre-authorized every decision up to render", 1.0, "User: 中间我不会做任何的决策参与，计划也由你自己出 … 直到做到需要渲染哪一步"),
                             opt("gate_each_stage", "Stop at every gate", 0.0, "default", "User explicitly waived intermediate decisions")],
         selected="full_run_preauthorized", reason="Explicit full-run delegation; final render runs on the user's machine.", user_approved=True),
    dict(decision_id="d-001", stage="proposal", category="pipeline_selection", subject="Production pipeline",
         options_considered=[opt("animation", "animation (motion-graphics first)", 0.9, "Data-heavy news explainer, best told with kinetic type + diagrams"),
                             opt("documentary-montage", "documentary-montage", 0.3, "", "Stock footage alone cannot explain one-way functions or leverage")],
         selected="animation", reason="Motion design carries the logic chain; real footage used only as textured backgrounds.", user_approved=True),
    dict(decision_id="d-002", stage="proposal", category="render_runtime_selection", subject="Composition runtime",
         options_considered=[opt("remotion", "Remotion (React, frame-exact)", 0.9, "Frame-exact word sync; canvas particles; user's local render path is proven"),
                             opt("hyperframes", "HyperFrames (HTML/GSAP)", 0.5, "", "Comparable, but no local render history; GSAP adds nothing this piece needs"),
                             opt("threejs_webgl", "Three.js / WebGL", 0.4, "", "Headless WebGL on laptops is slow/fragile; the 3D coin is done as a Canvas2D projected point cloud instead"),
                             opt("ffmpeg", "FFmpeg stills", 0.0, "", "No micro-animation")],
         selected="remotion", reason="Deterministic, renders identically on the user's Mac with render.py.", user_approved=True),
    dict(decision_id="d-003", stage="proposal", category="composition_mode", subject="Authoring mode",
         options_considered=[opt("atelier", "Atelier (hand-authored)", 0.95, "Very high aesthetic bar; no PPT look"), opt("templated", "Stock cut.type scenes", 0.1, "", "Looks like slides")],
         selected="atelier", reason="Bespoke scenes; 素材库 references listed in art-direction.md.", user_approved=True),
    dict(decision_id="d-004", stage="proposal", category="voice_selection", subject="Narration TTS provider",
         options_considered=[opt("dayi", "Doubao 3.0 · 大壹 multi_male_dayi_v3_uranus_bigtts", 0.9, "The archetypal punchy Douyin knowledge/finance narrator; authoritative and fast"),
                             opt("ruyayichen", "Doubao 3.0 · 儒雅逸辰", 0.5, "", "Too gentle for a crash story"),
                             opt("wennuanahu", "Doubao 3.0 · 温暖阿虎", 0.4, "", "Warm/slow"),
                             opt("vv", "Doubao 3.0 · vv (female)", 0.5, "", "Used in the previous Buffett tribute; a new voice keeps the channel fresh and suits urgency")],
         selected="dayi", reason="Urgent, credible, short-video native. Speech rate +10…+30 per line, ≤×1.12 time-stretch on 5 lines.", user_approved=True),
    dict(decision_id="d-005", stage="proposal", category="music_source", subject="Music",
         options_considered=[opt("synth_120", "Code-synthesized 120 BPM dark trap in F minor (numpy)", 0.8, "Grid identical to picture; drop on 爆仓; no licensing"),
                             opt("pixabay_music", "Pixabay music", 0.3, "", "No API for music; cannot beat-lock a downloaded track to word timestamps without the file grid"),
                             opt("ai_music", "AI music generation", 0.0, "", "No music provider configured")],
         selected="synth_120", reason="Every slam/cut sits on the music grid; swap-ready via props.musicFile (keep 120 BPM).", user_approved=True),
    dict(decision_id="d-006", stage="assets", category="image_provider", subject="Generated stills",
         options_considered=[opt("seedream_v5", "fal.ai Seedream v5 Pro", 0.9, "User-configured; one shared style suffix (black void, red/cyan rim light) keeps both stills in the film's grade"),
                             opt("none", "No generated stills", 0.4, "", "Quantum computer and tribute beats need a photographic anchor")],
         selected="seedream_v5", reason="2 prompts × 2 variants; picked quantum_1 and tribute_2.", user_approved=True),
    dict(decision_id="d-007", stage="assets", category="stock_footage", subject="Free footage",
         options_considered=[opt("pixabay", "Pixabay videos #338956 (sell-off chart), #321537 (quantum chip, vertical), #387110 (qubit network)", 0.85, "Free licence; graded to the palette, used as textured backgrounds")],
         selected="pixabay", reason="Free-first, per brief.", user_approved=True),
    dict(decision_id="d-008", stage="script", category="fact_framing", subject="Headline numbers",
         options_considered=[opt("conservative", "两天砸穿五万 · 最深一度跌超25% · 36亿美元强平 · 恐慌指数6 · 11月ETF流出62亿 · 1000+逻辑量子比特 · 2027.01底前方案", 0.9, "Each figure appears in ≥1 report; −25%+ = ~$60K (Dec 2) to the reported ~$41.7K intraday low"),
                             opt("aggressive", "Quote −33.8% / exact wick prices", 0.2, "", "Single-source or conflicting figures")],
         selected="conservative", reason="Hook stays dramatic while every number is defensible.", user_approved=True),
]

SCRIPT = {"title": "巴菲特刚走两天，比特币跌出天际", "duration_s": TL["duration_s"], "format": "1080x1920 · 30 fps",
          "sections": [{"scene": s["id"], "start": s["start"], "end": s["end"], "lines": [l["text"] for l in TL["lines"] if l["id"] in s["lines"]], "picture": s["subject"]} for s in TL["scenes"]]}


def main():
    ART.mkdir(exist_ok=True)
    (ART / "decision_log.json").write_text(json.dumps({"decisions": DECISIONS}, ensure_ascii=False, indent=1), encoding="utf-8")
    (ART / "research_brief.json").write_text(json.dumps({"topic": "BTC quantum panic, Dec 2–4 2026, two days after Buffett's death", "sources": SOURCES,
        "caveats": ["Figures from same-day crypto media; price levels differ by venue.", "Check any number against Coinglass / issuer data before publishing."]}, ensure_ascii=False, indent=1), encoding="utf-8")
    (ART / "script.json").write_text(json.dumps(SCRIPT, ensure_ascii=False, indent=1), encoding="utf-8")
    (ART / "asset_manifest.json").write_text(json.dumps({"assets": [
        {"path": "public/vo/*.wav", "tool": "doubao_tts", "model": "doubao-seed-tts-3.0", "voice": "multi_male_dayi_v3_uranus_bigtts"},
        {"path": "public/music.wav", "tool": "music/synth_music.py", "note": "120 BPM, deterministic seed 20261204"},
        {"path": "public/sfx.wav", "tool": "music/synth_music.py"},
        {"path": "public/media/quantum.jpg", "tool": "seedream_image", "model": "seedream v5 pro", "source": "assets/images/quantum_1.png"},
        {"path": "public/media/tribute.jpg", "tool": "seedream_image", "model": "seedream v5 pro", "source": "assets/images/tribute_2.png"},
        {"path": "public/media/selloff.mp4", "source": "https://pixabay.com/videos/id-338956/", "licence": "Pixabay Content License"},
        {"path": "public/media/chip.mp4", "source": "https://pixabay.com/videos/id-321537/", "licence": "Pixabay Content License"},
        {"path": "public/media/qubits.mp4", "source": "https://pixabay.com/videos/id-387110/", "licence": "Pixabay Content License"},
        {"path": "public/fonts/*.woff2", "source": "Noto Sans SC, Smiley Sans 得意黑, JetBrains Mono", "licence": "SIL OFL 1.1"},
    ]}, ensure_ascii=False, indent=1), encoding="utf-8")
    print("wrote artifacts:", sorted(p.name for p in ART.iterdir()))


if __name__ == "__main__":
    main()
