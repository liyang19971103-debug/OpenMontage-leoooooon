import json
from pathlib import Path
import subprocess

root = Path(__file__).resolve().parents[2]
validation = Path(__file__).resolve().parent
props = json.loads((validation / "short-props.json").read_text())
captions = json.loads((validation / "sample-captions.json").read_text())["cues"]
props["captions"] = [
    {"word": cue["text"], "startMs": round(cue["start"] * 1000),
     "endMs": round(cue["end"] * 1000), "pageBreakAfter": True}
    for cue in captions
]
output_props = validation / "short-composition.json"
output_props.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
subprocess.run(
    ["npx", "--no", "remotion", "render", "src/index.tsx", "Explainer",
     str(validation / "sample-video.mp4"), "--props", str(output_props),
     "--codec", "h264", "--scale", "0.67", "--quiet"],
    cwd=root / "remotion-composer", check=True,
)
