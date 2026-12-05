"""Render 《中餐申遗：申的不是一道菜》 locally via OpenMontage's atelier path.

    python projects/zhongcan-shenyi/render.py            # final 1080x1920 30fps, crf 18 -> renders/final.mp4
    python projects/zhongcan-shenyi/render.py --draft    # quick 540x960 preview  -> renders/draft.mp4
"""
import argparse
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
sys.path.insert(0, str(P.parents[1]))
from tools.video.video_compose import VideoCompose  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--draft", action="store_true")
ap.add_argument("--concurrency", type=int, default=4)
a = ap.parse_args()

out = P / "renders" / ("draft.mp4" if a.draft else "final.mp4")
res = VideoCompose().execute({
    "operation": "render",
    "output_path": str(out),
    "edit_decisions": {
        "render_runtime": "remotion",
        "composition_mode": "atelier",
        "bespoke": {
            "entry": str(P / "index.tsx"),
            "composition_id": "ZhongcanShenyi",
            "props_path": str(P / "artifacts" / "props.json"),
            "public_dir": str(P / "public"),
            "art_direction": str(P / "art-direction.md"),
            "scale": 0.5 if a.draft else 1.0,
            "crf": 23 if a.draft else 18,
            "concurrency": a.concurrency,
        },
    },
})
print("OK" if res.success else "FAILED", res.data if res.success else res.error)
