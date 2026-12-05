"""Write artifacts/props.json (VO clip list + mix levels) from timeline.json.
Run after tts_all.py + tools/build_timeline.py:  python projects/btc-quantum-crash/audio/prepare_props.py"""
import json
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
tl = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
old = {}
p = PROJ / "artifacts/props.json"
if p.exists():
    old = json.loads(p.read_text(encoding="utf-8"))
props = {
    "vo": [{"id": l["id"], "file": f"vo/{l['id']}.wav", "start": l["start"], "duration": l["duration"]} for l in tl["lines"]],
    "musicFile": old.get("musicFile", "music.wav"),
    "musicVolume": old.get("musicVolume", 0.36),
    "duckTo": old.get("duckTo", 0.1),
    "sfxVolume": old.get("sfxVolume", 0.75),
    "voVolume": old.get("voVolume", 1.0),
    "showCaptions": old.get("showCaptions", True),
}
p.parent.mkdir(exist_ok=True)
p.write_text(json.dumps(props, ensure_ascii=False, indent=1), encoding="utf-8")
print("wrote", p.relative_to(PROJ), len(props["vo"]), "clips")
