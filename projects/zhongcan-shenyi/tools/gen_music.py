"""Generate score candidates via fal ElevenLabs Music (tool: fal_elevenlabs_music)."""
import os, sys, json
from pathlib import Path
os.environ.setdefault("FAL_KEY", "proxy-injected")
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from tools.audio.fal_elevenlabs_music import FalElevenLabsMusic

PROMPTS = {
 "a": ("Triumphant festive Chinese-fusion hybrid trap, exactly 120 BPM, 4/4, strong steady grid. "
       "0:00 opens instantly with a massive taiko hit plus bright Chinese gong crash and a firecracker-like snare roll, no fade-in. "
       "Main groove: punchy 808 kick and tight claps, pipa and guzheng staccato riffs, dizi bamboo flute lead melody, suona stabs, gold celebratory energy, modern and premium, like a national celebration short video. "
       "Around 0:42 a short breakdown of 6 seconds: only soft guzheng arpeggio and a heartbeat kick, intimate and proud. "
       "Then an 8 second riser with taiko rolls and a huge drop around 0:50 with full drums, erhu and orchestral strings, emotional and triumphant. "
       "Ends with a final gong hit and a short tail. Instrumental only."),
 "b": ("Epic modern guochao (Chinese national trend) electronic anthem, 120 BPM, 4/4, energetic and joyful. "
       "Starts immediately at 0:00 with a huge drum hit and gong, no intro fade. Driving four-on-the-floor kick with big claps, "
       "erhu and dizi hooks, plucked pipa ostinato, Chinese percussion (taiko, small cymbals), shimmering synth pads, festival celebration mood. "
       "Breakdown at 0:42 with soft guzheng and warm pads for about 6 seconds, build-up with drum rolls, then a powerful euphoric drop around 0:50 with full orchestra and strings. "
       "Clean ending with a gong at the very end. Instrumental, no vocals."),
}
key = sys.argv[1]
out = ROOT / f"projects/zhongcan-shenyi/assets/music/cand_{key}.mp3"
r = FalElevenLabsMusic().execute({"prompt": PROMPTS[key], "duration_seconds": 72, "force_instrumental": True, "output_path": str(out)})
print(key, r.success, r.error, r.cost_usd)
