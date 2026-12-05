"""Trim silence, loudness-normalize each raw VO line -> public/vo/<id>.wav, print durations to vo_durations.json."""
import json, subprocess
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
raw = PROJ / "public/vo/raw"; out = PROJ / "public/vo"
durs = {}
for mp3 in sorted(raw.glob("L*.mp3")):
    dst = out / (mp3.stem + ".wav")
    flt = ("silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.02,"
           "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.06,areverse,"
           "atempo=1.07,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(mp3), "-af", flt, "-ac", "1", str(dst)], check=True)
    d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(dst)]))
    durs[mp3.stem] = round(d, 3)
(PROJ / "audio/vo_durations.json").write_text(json.dumps(durs, indent=1))
print(durs, round(sum(durs.values()), 2))
