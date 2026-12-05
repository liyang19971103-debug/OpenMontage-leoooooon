"""Render 《巴菲特刚走两天，比特币跌出天际》 through OpenMontage's atelier path.

    python projects/btc-quantum-crash/render.py            # final 1080x1920, crf 18
    python projects/btc-quantum-crash/render.py --draft    # half-res preview

artifacts/props.json is committed (audio/prepare_props.py rewrites it).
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
    ap.add_argument("--timeout-min", type=int, default=240, help="whole-render timeout")
    ap.add_argument("--no-loudnorm", action="store_true", help="skip the final -14 LUFS pass")
    ap.add_argument("--browser-executable", help="optional Chrome/Chromium binary for Remotion")
    args = ap.parse_args()

    props = PROJ / "artifacts" / "props.json"
    if not props.exists():
        sys.exit("artifacts/props.json missing — run audio/prepare_props.py.")
    n_vo = len(json.loads(props.read_text(encoding="utf-8")).get("vo", []))
    if n_vo == 0:
        print("NOTE: props.json has no narration — rendering music + SFX only.")

    from tools.video.video_compose import VideoCompose

    out = PROJ / "renders" / ("draft.mp4" if args.draft else "final.mp4")
    bespoke = {
        "entry": str(PROJ / "index.tsx"),
        "composition_id": "BtcQuantumCrash",
        "props_path": str(props),
        "public_dir": str(PROJ / "public"),
        "art_direction": str(PROJ / "art-direction.md"),
        "crf": 18,
    }
    if args.draft:
        bespoke["scale"] = 0.5
    bespoke["timeout_s"] = args.timeout_min * 60
    bespoke["delay_timeout_ms"] = 120000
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
    if not args.no_loudnorm:
        # Douyin-level loudness: one pass to -14 LUFS / -1 dBTP, video stream copied untouched
        import shutil, subprocess
        tmp = out.with_suffix(".tmp.mp4")
        subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(out), "-c:v", "copy",
                        "-af", "loudnorm=I=-14:TP=-1:LRA=11", "-c:a", "aac", "-b:a", "256k", "-ar", "48000",
                        "-movflags", "+faststart", str(tmp)], check=True)
        shutil.move(tmp, out)
        print("loudness normalized to -14 LUFS")
    fr = (res.data or {}).get("final_review", {})
    print(f"rendered -> {out}\nfinal review: {fr.get('status')}")
    for issue in fr.get("issues_found", []):
        print("  •", issue)


if __name__ == "__main__":
    main()
