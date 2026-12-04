"""Synthesize every narration line with Doubao Seed-TTS 3.0 (深夜播客 voice).

    python projects/night-is-mine/audio/make_vo.py [--force] [--only L01,L07]

Writes public/vo/raw/<id>.mp3 (+ .json timing). post_vo.py trims + normalizes.
"""
import argparse, json, sys
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))
from dotenv import load_dotenv
load_dotenv(REPO / ".env")
from tools.audio.doubao_tts import DoubaoTTS

ap = argparse.ArgumentParser(); ap.add_argument("--force", action="store_true"); ap.add_argument("--only")
a = ap.parse_args()
cfg = json.loads((PROJ / "audio/lines.json").read_text("utf-8"))
only = set(a.only.split(",")) if a.only else None
for ln in cfg["lines"]:
    if only and ln["id"] not in only: continue
    out = PROJ / "public/vo/raw" / f"{ln['id']}.mp3"
    if out.exists() and not a.force: continue
    instr = cfg["default_instructions"] + "；" + ln.get("instructions", "")
    r = DoubaoTTS().execute({"text": ln["text"], "model_id": cfg["model_id"], "voice_id": cfg["voice_id"],
        "speech_rate": ln.get("speech_rate", 0), "instructions": instr, "enable_timestamp": True,
        "output_path": str(out), "metadata_path": str(out.with_suffix(".json"))})
    if not r.success: sys.exit(f"{ln['id']}: {r.error}")
    print(ln["id"], r.data.get("audio_duration_seconds"), flush=True)
