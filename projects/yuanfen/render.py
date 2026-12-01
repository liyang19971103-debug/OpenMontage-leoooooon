"""Render 《相遇那一刻，缘分就用完了》 through OpenMontage's atelier path.

    python projects/yuanfen/render.py            # final 1920x1080, crf 18
    python projects/yuanfen/render.py --draft    # half-res preview

Run audio/prepare_audio.py first (it writes artifacts/props.json).
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parent
REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--concurrency", type=int, default=0, help="Remotion workers (0 = Remotion default)")
    ap.add_argument("--browser-executable", help="optional Chrome/Chromium binary for Remotion")
    ap.add_argument("--timeout-min", type=int, default=240, help="whole-render time limit in minutes (default 240)")
    args = ap.parse_args()

    props = PROJ / "artifacts" / "props.json"
    if not props.exists():
        sys.exit("artifacts/props.json missing — run audio/prepare_audio.py first (or with --no-tts).")
    n_vo = len(json.loads(props.read_text(encoding="utf-8")).get("vo", []))
    if n_vo == 0:
        print("NOTE: props.json has no narration — rendering music + SFX only.")

    from tools.video.video_compose import VideoCompose

    out = PROJ / "renders" / ("draft.mp4" if args.draft else "final.mp4")
    bespoke = {
        "entry": str(PROJ / "index.tsx"),
        "composition_id": "Yuanfen",
        "props_path": str(props),
        "public_dir": str(PROJ / "public"),
        "art_direction": str(PROJ / "art-direction.md"),
        "crf": 18,
        "timeout_s": args.timeout_min * 60,
        "delay_timeout_ms": 120000,
    }
    if args.draft:
        bespoke["scale"] = 0.5
    if args.concurrency:
        bespoke["concurrency"] = args.concurrency
    inputs = {
        "operation": "render",
        "output_path": str(out),
        "edit_decisions": {"render_runtime": "remotion", "composition_mode": "atelier", "bespoke": bespoke},
    }
    if args.browser_executable:
        inputs["remotion_browser_executable"] = args.browser_executable
    res = VideoCompose().execute(inputs)
    if not res.success:
        sys.exit(f"render failed: {res.error}")
    fr = (res.data or {}).get("final_review", {})
    print(f"rendered -> {out}\nfinal review: {fr.get('status')}")
    for issue in fr.get("issues_found", []):
        print("  •", issue)


if __name__ == "__main__":
    main()
