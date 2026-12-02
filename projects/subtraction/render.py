"""Render 《减法》 locally through OpenMontage's atelier path (video_compose → Remotion).

    python projects/subtraction/render.py                     # final 1080x1920, opening H1
    python projects/subtraction/render.py --hook H2           # final with opening H2 (H1 | H2 | H3)
    python projects/subtraction/render.py --all-hooks         # three finals: final_H1/H2/H3.mp4
    python projects/subtraction/render.py --draft             # 540x960 quick preview (any --hook)
    python projects/subtraction/render.py --hooktest          # three 8-second opening cuts for A/B tests
    python projects/subtraction/render.py --music             # regenerate score + beatmap first

Outputs land in projects/subtraction/renders/.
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
ap.add_argument("--hook", choices=["H1", "H2", "H3"], default="H1")
ap.add_argument("--all-hooks", action="store_true", help="render the full film once per opening")
ap.add_argument("--hooktest", action="store_true", help="render the 8 s HookTest-H1/H2/H3 cuts")
ap.add_argument("--draft", action="store_true", help="half resolution, faster encode")
ap.add_argument("--music", action="store_true", help="re-run tools/make_music.py before rendering")
ap.add_argument("--concurrency", type=int, default=4)
ap.add_argument("--browser", default=None, help="optional Chrome/Chromium executable for Remotion")
a = ap.parse_args()

if a.music or not (P / "public" / "music.mp3").exists():
    subprocess.run([sys.executable, str(P / "tools" / "make_music.py")], check=True)


def render(comp_id: str, out_name: str) -> bool:
    out = P / "renders" / out_name
    inputs = {
        "operation": "render",
        "output_path": str(out),
        "edit_decisions": {
            "render_runtime": "remotion",
            "composition_mode": "atelier",
            "bespoke": {
                "entry": str(P / "index.tsx"),
                "composition_id": comp_id,
                "props_path": str(P / "artifacts" / "props.json"),
                "public_dir": str(P / "public"),
                "art_direction": str(P / "art-direction.md"),
                "scale": 0.5 if a.draft else 1.0,
                "crf": 24 if a.draft else 18,
                "concurrency": a.concurrency,
            },
        },
    }
    if a.browser:
        inputs["remotion_browser_executable"] = a.browser
    res = VideoCompose().execute(inputs)
    print(("OK   " if res.success else "FAIL ") + comp_id, "→", out if res.success else res.error)
    return res.success


suffix = "_draft" if a.draft else ""
jobs = []
if a.hooktest:
    jobs = [(f"HookTest-{h}", f"hooktest_{h}{suffix}.mp4") for h in ("H1", "H2", "H3")]
elif a.all_hooks:
    jobs = [(f"Subtraction-{h}", f"final_{h}{suffix}.mp4") for h in ("H1", "H2", "H3")]
else:
    jobs = [(f"Subtraction-{a.hook}", f"final_{a.hook}{suffix}.mp4")]

ok = all([render(c, o) for c, o in jobs])
sys.exit(0 if ok else 1)
