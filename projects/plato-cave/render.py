"""Render 《洞穴》 through OpenMontage's atelier path (video_compose → Remotion).

    python projects/plato-cave/render.py            # final 1080x1920 → renders/final.mp4
    python projects/plato-cave/render.py --draft    # 540x960 preview
    python projects/plato-cave/render.py --cover    # covers/CoverV.png
"""
import argparse
import subprocess
import sys
from pathlib import Path

P = Path(__file__).resolve().parent
REPO = P.parents[1]
sys.path.insert(0, str(REPO))
from tools.video.video_compose import VideoCompose  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--draft", action="store_true")
ap.add_argument("--music", action="store_true", help="re-run tools/make_music.py first")
ap.add_argument("--concurrency", type=int, default=4)
ap.add_argument("--browser", default=None)
a = ap.parse_args()

if a.music or not (P / "public" / "music.mp3").exists():
    subprocess.run([sys.executable, str(P / "tools" / "make_music.py")], check=True)

out = P / "renders" / ("final_draft.mp4" if a.draft else "final.mp4")
inputs = {
    "operation": "render",
    "output_path": str(out),
    "edit_decisions": {
        "render_runtime": "remotion",
        "composition_mode": "atelier",
        "bespoke": {
            "entry": str(P / "index.tsx"),
            "composition_id": "Cave",
            "props_path": str(P / "artifacts" / "props.json"),
            "public_dir": str(P / "public"),
            "art_direction": str(P / "art-direction.md"),
            "scale": 0.5 if a.draft else 1.0,
            "crf": 24 if a.draft else 18,
            "concurrency": a.concurrency,
            "gl": "swangle",  # default GL backend produced ~100 garbage frames (seen as flicker)
            "timeout_s": 5400,
        },
    },
}
if a.browser:
    inputs["remotion_browser_executable"] = a.browser
res = VideoCompose().execute(inputs)
print(("OK   " if res.success else "FAIL ") + "→", out if res.success else res.error)
sys.exit(0 if res.success else 1)
