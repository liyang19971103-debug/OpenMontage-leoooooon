"""Build OpenMontage subtitles from audio or matching Doubao v3 timing JSON."""
import argparse
import json
import math
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from tools.analysis.transcriber import Transcriber
from tools.subtitle.subtitle_gen import SubtitleGen


def timed_item(item, text_key, output_key):
    text = item[text_key].strip()
    start, end = item["startTime"], item["endTime"]
    if not text or not (math.isfinite(start) and math.isfinite(end) and 0 <= start < end):
        raise ValueError("Doubao timestamp or text is empty or invalid")
    return {output_key: text, "start": start, "end": end}


def doubao_segments(metadata):
    sentences = json.loads(metadata.read_text(encoding="utf-8"))["data"]["sentences"]
    if not sentences:
        raise ValueError("Doubao returned no timestamps")
    segments = []
    for sentence in sentences:
        segment = timed_item(sentence, "text", "text")
        try:
            segment["words"] = [timed_item(word, "word", "word") for word in sentence.get("words", [])]
        except (KeyError, TypeError, ValueError, AttributeError):
            pass
        segments.append(segment)
    return segments


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("audio", type=Path)
    parser.add_argument("output", type=Path, help="SRT, VTT, or caption JSON path")
    parser.add_argument("--doubao-timing", type=Path, help="Only for the original, unedited Doubao audio")
    parser.add_argument("--model", default="base", help="faster-whisper model for transcription")
    args = parser.parse_args()
    if not args.audio.is_file():
        parser.error(f"Audio file does not exist: {args.audio}")
    if args.output.suffix.lower() not in {".srt", ".vtt", ".json"}:
        parser.error("Output must end in .srt, .vtt, or .json")

    segments = None
    if args.doubao_timing:
        try:
            segments = doubao_segments(args.doubao_timing)
            print("Timing source: Doubao")
        except (OSError, KeyError, TypeError, ValueError, AttributeError) as exc:
            print(f"Doubao timing unavailable, transcribing audio: {exc}", file=sys.stderr)
    if segments is None:
        result = Transcriber().execute(
            {
                "input_path": str(args.audio),
                "model_size": args.model,
                "language": "zh",
                "output_dir": str(args.output.parent),
            }
        )
        if not result.success:
            raise SystemExit(result.error)
        segments = result.data["segments"]
        print("Timing source: faster-whisper")

    result = SubtitleGen().execute(
        {
            "segments": segments,
            "format": args.output.suffix[1:].lower(),
            "language": "zh",
            "output_path": str(args.output),
            "max_chars_per_line": 20,
            "max_words_per_cue": 16,
        }
    )
    if not result.success or not result.data["cue_count"]:
        raise SystemExit(result.error or "No subtitle cues generated")
    print(f"{result.data['cue_count']} cues: {args.output}")


if __name__ == "__main__":
    main()
