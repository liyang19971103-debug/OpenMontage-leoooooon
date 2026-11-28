"""Synthesize the same text with one or more Doubao voices."""
import argparse
import os
from pathlib import Path
import re
import sys

from dotenv import load_dotenv

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
from tools.audio.doubao_tts import DoubaoTTS


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("text_file", type=Path)
    parser.add_argument("output_dir", type=Path)
    parser.add_argument("--model-id", choices=(DoubaoTTS.DEFAULT_RESOURCE_ID, DoubaoTTS.STREAM_MODEL_ID))
    parser.add_argument("--voice", action="append", help="Repeat to audition more than one Speaker ID")
    parser.add_argument("--speech-rate", type=int, choices=range(-50, 101), metavar="[-50..100]", default=0)
    parser.add_argument("--instructions", help="Per-section delivery instructions for 3.0")
    args = parser.parse_args()
    load_dotenv(PROJECT / ".env")
    model_id = DoubaoTTS.resolve_model({"model_id": args.model_id})
    if model_id not in {DoubaoTTS.DEFAULT_RESOURCE_ID, DoubaoTTS.STREAM_MODEL_ID}:
        parser.error(f"Check {DoubaoTTS.MODEL_ENV} in the OpenMontage .env file")
    streaming = model_id == DoubaoTTS.STREAM_MODEL_ID
    key_env = DoubaoTTS.STREAM_API_KEY_ENV if streaming else DoubaoTTS.API_KEY_ENV
    voice_env = DoubaoTTS.STREAM_VOICE_ENV if streaming else DoubaoTTS.DEFAULT_VOICE_ENV
    if args.instructions and not streaming:
        parser.error("--instructions requires Doubao 3.0")
    if not os.getenv(key_env, "").strip():
        parser.error(f"Set {key_env} in the OpenMontage .env file")
    voices = args.voice or [os.getenv(voice_env, "")]
    if any(not re.fullmatch(r"[A-Za-z0-9_-]+", voice) for voice in voices):
        parser.error(f"Specify each Doubao Speaker ID with --voice or set {voice_env}")
    text = args.text_file.read_text(encoding="utf-8").strip()
    if not text:
        parser.error("Text file is empty")

    outputs = {
        voice: args.output_dir / f"{args.text_file.stem}-{voice}.mp3"
        for voice in voices
    }
    for audio_path in outputs.values():
        timing_path = audio_path.with_suffix(".timing.json")
        if audio_path.exists() or timing_path.exists():
            parser.error(f"Output already exists: {audio_path}")

    for voice, audio_path in outputs.items():
        result = DoubaoTTS().execute(
            {
                "text": text,
                "model_id": model_id,
                "voice_id": voice,
                "speech_rate": args.speech_rate,
                "instructions": args.instructions,
                "enable_timestamp": True,
                "output_path": str(audio_path),
                "metadata_path": str(audio_path.with_suffix(".timing.json")),
            }
        )
        if not result.success:
            raise SystemExit(result.error)
        print(f"{voice}: {audio_path} (task {result.data['task_id']})", flush=True)


if __name__ == "__main__":
    main()
