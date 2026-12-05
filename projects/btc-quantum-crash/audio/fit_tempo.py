"""Speed up selected narration lines (lines.json "tempo", max ~1.15) without pitch change.
Re-renders public/vo/<id>.wav from public/vo/raw/<id>.mp3 and rescales audio/words.json + durations.json.
Run after tts_all.py:  python projects/btc-quantum-crash/audio/fit_tempo.py"""
import json, subprocess
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
lines = json.loads((PROJ / "audio/lines.json").read_text(encoding="utf-8"))
words = json.loads((PROJ / "audio/words.json").read_text(encoding="utf-8"))
durs = json.loads((PROJ / "audio/durations.json").read_text(encoding="utf-8"))
AF = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,areverse,"
      "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,")
def dur(p):
    o = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(p)], capture_output=True, text=True).stdout
    return float(o.strip())
for ln in lines:
    t = ln.get("tempo")
    if not t:
        continue
    raw = PROJ / "public/vo/raw" / f"{ln['id']}.mp3"
    wav = PROJ / "public/vo" / f"{ln['id']}.wav"
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", str(raw), "-af",
                    AF + f"atempo={t},loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000", "-ac", "2", str(wav)], check=True)
    d0 = durs[ln["id"]]
    durs[ln["id"]] = round(dur(wav), 3)
    words[ln["id"]] = [{**w, "s": round(w["s"] / t, 3), "e": round(w["e"] / t, 3)} for w in words.get(ln["id"], [])]
    print(f"{ln['id']} ×{t}: {d0:.2f}s -> {durs[ln['id']]:.2f}s")
(PROJ / "audio/words.json").write_text(json.dumps(words, ensure_ascii=False, indent=1), encoding="utf-8")
(PROJ / "audio/durations.json").write_text(json.dumps(durs, indent=1), encoding="utf-8")
