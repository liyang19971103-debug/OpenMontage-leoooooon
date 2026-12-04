"""One-shot SFX via fal ElevenLabs sound-effects (same FAL credential as the music tool)."""
import os, sys, time, requests, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[3]
OUT = ROOT / "projects/zhongcan-shenyi/assets/sfx"; OUT.mkdir(parents=True, exist_ok=True)
H = {"Authorization": "Key " + os.environ.get("FAL_KEY", "proxy-injected"), "Content-Type": "application/json"}
SFX = {
 "gong":    ("Huge Chinese gong crash with deep taiko drum hit, ceremonial, long shimmering tail", 4.0),
 "taiko":   ("Single massive taiko drum impact, cinematic boom, short", 1.5),
 "stamp":   ("Heavy wooden seal stamp pressed hard onto paper, dull thud with slight paper crunch", 0.8),
 "brush":   ("Fast calligraphy brush swipe on rice paper, airy whoosh", 0.8),
 "whoosh":  ("Quick cinematic air whoosh transition, clean", 0.7),
 "firework":("Celebration firework burst with crackling sparkles", 3.0),
 "shimmer": ("Magical golden sparkle shimmer rising, chimes", 2.0),
 "slash":   ("Sharp sword slash swish then a thick ink splat", 0.8),
 "pop":     ("Soft bubbly UI pop, playful", 0.5),
 "riser":   ("Short tense rising whoosh riser into impact", 2.0),
}
keys = sys.argv[1:] or list(SFX)
for k in keys:
    out = OUT / f"{k}.mp3"
    if out.exists(): print(k, "exists"); continue
    text, dur = SFX[k]
    r = requests.post("https://queue.fal.run/fal-ai/elevenlabs/sound-effects/v2", headers=H, json={"text": text, "duration_seconds": dur, "prompt_influence": 0.6}, timeout=30)
    if r.status_code != 200: print(k, "submit", r.status_code, r.text[:200]); continue
    q = r.json()
    for _ in range(60):
        time.sleep(2)
        s = requests.get(q["status_url"], headers=H, timeout=20).json().get("status")
        if s == "COMPLETED": break
    res = requests.get(q["response_url"], headers=H, timeout=30).json()
    url = res["audio"]["url"]
    out.write_bytes(requests.get(url, timeout=60).content)
    print(k, "ok")
