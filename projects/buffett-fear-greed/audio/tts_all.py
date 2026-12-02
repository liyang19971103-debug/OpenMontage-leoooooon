"""Synthesize every narration line with Doubao TTS 3.0 -> public/vo/raw/<id>.mp3, then
trim silence + loudnorm -> public/vo/<id>.wav and print durations.

    python projects/buffett-fear-greed/audio/tts_all.py            # only missing lines
    python projects/buffett-fear-greed/audio/tts_all.py --force    # redo all
    python projects/buffett-fear-greed/audio/tts_all.py --only H1,Q1 --voice <SpeakerID>
"""
import argparse, json, subprocess, sys
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))
VOICE = "multi_female_vv_v3_uranus_bigtts"

def dur(p):
    o = subprocess.run(["ffprobe","-v","error","-show_entries","format=duration","-of","default=nw=1:nk=1",str(p)],capture_output=True,text=True).stdout
    return float(o.strip())

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--force",action="store_true"); ap.add_argument("--only"); ap.add_argument("--voice",default=VOICE)
    ap.add_argument("--instructions", action="store_true", help="send each line's delivery note to 3.0")
    a = ap.parse_args()
    from dotenv import load_dotenv; load_dotenv(REPO/".env")
    import os; os.environ.setdefault("DOUBAO_SPEECH_3_API_KEY", "proxy-injected")
    from tools.audio.doubao_tts import DoubaoTTS
    lines = json.loads((PROJ/"audio/lines.json").read_text(encoding="utf-8"))
    only = set(a.only.split(",")) if a.only else None
    out = {}
    words = {}
    for ln in lines:
        raw = PROJ/"public/vo/raw"/f"{ln['id']}.mp3"
        if (only is None or ln["id"] in only) and (a.force or not raw.exists() or only):
            p = {"text": ln.get("tts_text", ln["text"]), "model_id": "doubao-seed-tts-3.0", "voice_id": a.voice,
                 "speech_rate": ln.get("rate", 0), "enable_timestamp": True, "language_code": "zh",
                 "output_path": str(raw), "metadata_path": str(raw.with_suffix(".json"))}
            if a.instructions: p["instructions"] = ln["delivery"]
            r = DoubaoTTS().execute(p)
            if not r.success: sys.exit(f"{ln['id']}: {r.error}")
        wav = PROJ/"public/vo"/f"{ln['id']}.wav"
        af = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
              "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,"
              "loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000")
        subprocess.run(["ffmpeg","-y","-hide_banner","-loglevel","error","-i",str(raw),"-af",af,"-ac","2",str(wav)],check=True)
        out[ln["id"]] = round(dur(wav), 3)
        meta = raw.with_suffix(".json")
        if meta.exists():  # word timings relative to the first word (= start of the trimmed clip)
            m = json.loads(meta.read_text(encoding="utf-8"))
            ws = [w for snt in m.get("sentences", m.get("data", {}).get("sentences", [])) for w in snt.get("words", [])]
            if ws:
                t0 = float(ws[0]["startTime"])
                words[ln["id"]] = [{"w": w.get("word", w.get("text", "")), "s": round(float(w["startTime"]) - t0, 3), "e": round(float(w["endTime"]) - t0, 3)} for w in ws]
        print(f"{ln['id']:3s} {out[ln['id']]:5.2f}s  {ln['text']}")
    (PROJ/"audio/words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
    (PROJ/"audio/durations.json").write_text(json.dumps(out, indent=1), encoding="utf-8")

if __name__ == "__main__":
    main()
