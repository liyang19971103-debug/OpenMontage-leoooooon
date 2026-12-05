"""Render 《白天不属于你》 through OpenMontage's atelier path.

    python projects/night-is-mine/render.py            # final 1080x1920, 30 fps, crf 18
    python projects/night-is-mine/render.py --draft    # half-res preview

All audio is pre-mixed into public/mix.mp3 (narration + score + SFX), so no TTS/API keys are needed to render.
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parent
REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--draft", action="store_true")
    ap.add_argument("--concurrency", type=int, default=0)
    ap.add_argument("--browser-executable", help="optional Chrome/Chromium binary for Remotion")
    args = ap.parse_args()
    from tools.video.video_compose import VideoCompose

    out = PROJ / "renders" / ("draft.mp4" if args.draft else "final.mp4")
    bespoke = {
        "entry": str(PROJ / "index.tsx"),
        "composition_id": "NightIsMine",
        "public_dir": str(PROJ / "public"),
        "art_direction": str(PROJ / "art-direction.md"),
        "crf": 18,
        "timeout_s": 3600,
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
