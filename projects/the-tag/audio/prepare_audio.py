"""Generate + fit the narration for 《别等以后》(the-tag), then write props.json.

Run on the machine that has Doubao configured in the OpenMontage .env:

    python projects/the-tag/audio/prepare_audio.py
    python projects/the-tag/audio/prepare_audio.py --voice <SpeakerID> --speech-rate 12
    python projects/the-tag/audio/prepare_audio.py --only L01,L05   # re-synthesize just these lines
    python projects/the-tag/audio/prepare_audio.py --no-tts      # silent-VO props (music + SFX only)

What it does, per line in ../timeline.json:
  1. Doubao TTS (tools/audio/doubao_tts.py) -> public/vo/raw/Lxx.mp3   (skipped if present; --force to redo)
  2. ffmpeg: trim leading/trailing silence, loudnorm to -16 LUFS, 48 kHz -> public/vo/Lxx.wav
  3. If a clip is longer than its beat-locked slot, speed it up (atempo <= 1.18) so the
     next scene's downbeat is never stepped on. Anything still too long is reported.
  4. Writes artifacts/props.json with each clip's start + measured duration — captions
     and music ducking in the composition follow these real durations.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parents[1]
REPO = PROJ.parents[1]
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
PUBLIC = PROJ / "public"
VO_DIR = PUBLIC / "vo"
RAW_DIR = VO_DIR / "raw"
PROPS = PROJ / "artifacts" / "props.json"
MAX_TEMPO = 1.18
SAFETY = 0.08  # seconds of air kept before the slot end


def run(cmd: list[str]) -> str:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        sys.exit(f"command failed: {' '.join(cmd)}\n{r.stderr[-2000:]}")
    return r.stdout + r.stderr


def duration(path: Path) -> float:
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(path)])
    return float(out.strip().splitlines()[0])


def tts(line: dict, args, force: bool) -> Path:
    raw = RAW_DIR / f"{line['id']}.mp3"
    if raw.exists() and not force:
        return raw
    sys.path.insert(0, str(REPO))
    from dotenv import load_dotenv
    from tools.audio.doubao_tts import DoubaoTTS

    load_dotenv(REPO / ".env")
    params = {
        "text": line.get("tts_text", line["text"]),
        "speech_rate": int(line.get("speech_rate", args.speech_rate)),
        "enable_timestamp": True,
        "language_code": "zh",
        "output_path": str(raw),
    }
    if args.voice:
        params["voice_id"] = args.voice
    if args.model_id:
        params["model_id"] = args.model_id
    model = DoubaoTTS.resolve_model(params)
    if args.instructions and model == DoubaoTTS.STREAM_MODEL_ID:
        params["instructions"] = line["delivery"]
    raw.parent.mkdir(parents=True, exist_ok=True)
    print(f"  TTS {line['id']}  ({model})  {params['text']}")
    res = DoubaoTTS().execute(params)
    if not res.success:
        sys.exit(f"Doubao TTS failed on {line['id']}: {res.error}")
    return raw


def fit(line: dict, raw: Path) -> dict:
    out = VO_DIR / f"{line['id']}.wav"
    slot = float(line["slot_end"]) - float(line["start"]) - SAFETY
    # pass 1: trim silence + loudness
    tmp = VO_DIR / f".{line['id']}.tmp.wav"
    trim = (
        "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
        "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
        "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000"
    )
    run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw), "-af", trim, "-ac", "2", str(tmp)])
    d = duration(tmp)
    tempo = 1.0
    if d > slot:
        tempo = min(MAX_TEMPO, d / slot)
        run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(tmp), "-af", f"atempo={tempo:.4f}", str(out)])
        tmp.unlink()
    else:
        shutil.move(str(tmp), str(out))
    d2 = duration(out)
    status = "ok" if d2 <= slot + 1e-3 else "OVER"
    print(f"  {line['id']}  {d:5.2f}s -> {d2:5.2f}s  slot {slot:4.2f}s  tempo {tempo:.2f}  {status}")
    return {
        "id": line["id"],
        "file": f"vo/{line['id']}.wav",
        "start": float(line["start"]),
        "duration": round(d2, 3),
        "tempo": round(tempo, 3),
        "over_by": round(max(0.0, d2 - slot), 3),
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--voice", default="multi_male_ruyayichen_v3_uranus_bigtts", help="Doubao 3.0 Speaker ID (default 儒雅逸辰 v3)")
    ap.add_argument("--model-id", choices=["seed-tts-2.0", "doubao-seed-tts-3.0"], default="doubao-seed-tts-3.0")
    ap.add_argument("--speech-rate", type=int, default=0, help="-50..100 default for lines without their own speech_rate")
    ap.add_argument("--no-instructions", dest="instructions", action="store_false", help="3.0: do not send per-line delivery notes")
    ap.add_argument("--force", action="store_true", help="re-synthesize even if raw clips exist")
    ap.add_argument("--only", help="comma-separated line ids to (re)synthesize, e.g. L01,L05; other lines reuse their existing clips")
    ap.add_argument("--no-tts", action="store_true", help="write props without narration")
    args = ap.parse_args()

    for tool in ("ffmpeg", "ffprobe"):
        if not shutil.which(tool):
            sys.exit(f"{tool} not found on PATH")

    vo = []
    if not args.no_tts:
        VO_DIR.mkdir(parents=True, exist_ok=True)
        print("Narration:")
        only = {x.strip() for x in args.only.split(",")} if args.only else None
        if only:
            unknown = only - {l["id"] for l in TL["lines"]}
            if unknown:
                sys.exit(f"unknown line ids: {sorted(unknown)}")
        for line in TL["lines"]:
            if only is None or line["id"] in only:
                raw = tts(line, args, force=args.force or only is not None)
            else:
                raw = RAW_DIR / f"{line['id']}.mp3"
                if not raw.exists():
                    sys.exit(f"{line['id']} has no existing clip ({raw.relative_to(REPO)}); add it to --only")
            vo.append(fit(line, raw))
        over = [v for v in vo if v["over_by"] > 0]
        if over:
            print("\nWARNING: these lines still overrun their beat slot even at max tempo:")
            for v in over:
                print(f"  {v['id']} by {v['over_by']:.2f}s — try a higher --speech-rate or another voice.")

    props = {
        "vo": vo,
        "musicVolume": 0.62,
        "duckTo": 0.38,
        "sfxVolume": 0.7,
        "voVolume": 0.92,
        "showCaptions": True,
    }
    PROPS.parent.mkdir(parents=True, exist_ok=True)
    PROPS.write_text(json.dumps(props, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\nwrote {PROPS.relative_to(REPO)}  ({len(vo)} narration clips)")


if __name__ == "__main__":
    main()
