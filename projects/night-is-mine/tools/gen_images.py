"""Generate the photographic plates with Seedream v5 (fal.ai). One shared film-stock suffix keeps them unified.

    python projects/night-is-mine/tools/gen_images.py [ids...]
"""
import sys, json
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]; REPO = PROJ.parents[1]
sys.path.insert(0, str(REPO))
from tools.graphics.seedream_image import SeedreamImage

STOCK = ("Cinematic 35mm film still shot on Kodak Cinestill 800T, visible film grain, red-orange halation around light sources, "
         "muted desaturated colours, deep ink-blue shadows, quiet and lonely mood, photorealistic, candid, "
         "shallow depth of field, vertical 9:16 composition, no text, no letters, no logos, no watermark.")
NIGHT = "Deep night, almost dark, the only light is "
DAY = "Flat, harsh, overexposed cold white daylight, washed-out grey tones, sterile and oppressive, "
PLATES = {
 "p01_bed": NIGHT + "the cold blue-white glow of a smartphone held above the face. Overhead top-down shot of a young East Asian person lying awake in a messy bed in a small dark bedroom, face half lit by the phone, tired open eyes, crumpled duvet, the rest of the frame falls into black. Large empty dark space above the head.",
 "p02_alarm": DAY.replace("overexposed cold white daylight", "pale cold blue dawn light") + "an old twin-bell alarm clock on a bedside table, a hand reaching out from under a duvet to slap it, curtains glowing pale, 7 am mood, motion blur on the hand.",
 "p03_subway": DAY + "a packed morning rush-hour subway car in a big Asian city, crowded commuters standing shoulder to shoulder holding straps, everyone looking down at phones, faces expressionless and slightly blurred, bright windows blown out.",
 "p04_office": DAY + "endless identical rows of open-plan office desks under flat fluorescent ceiling panels, monitors glowing, a lone office worker seen from behind slumped at a desk in the middle, strict symmetrical one-point perspective.",
 "p05_messages": NIGHT + "a phone screen lighting a tired young East Asian office worker's face from below, sitting by the window of a nearly empty late-night bus, city lights streaking past outside the window in blurred bokeh, loosened collar.",
 "p06_sofa": NIGHT + "a warm dim entryway lamp. A young person in office clothes collapsed face-down on a small sofa in a tiny apartment, still wearing shoes, a work bag dropped on the floor, coat half off, exhausted.",
 "p07_floor": NIGHT + "a small warm amber desk lamp. A young East Asian person sitting on the bedroom floor leaning against the bed, wearing big headphones, knees up, gazing out of a large window at a sleeping city skyline with a few lit windows, peaceful and free, blue night outside, warm amber inside.",
 "p08_dawn": "First pale gold light of dawn touching a window sill in a small bedroom, a phone lying face down, a mug, sheer curtain slightly moving, the city outside still blue, hopeful and quiet. " ,
}
ids = sys.argv[1:] or list(PLATES)
out_dir = PROJ / "assets/images"; meta = {}
for i in ids:
    prompt = PLATES[i] + " " + STOCK
    r = SeedreamImage().execute({"prompt": prompt, "image_size": "portrait_16_9", "output_format": "png",
                                 "output_path": str(out_dir / f"{i}.png")})
    print(i, r.success, r.error or "")
    meta[i] = {"prompt": prompt, "ok": r.success, "data": {k: v for k, v in (r.data or {}).items() if k != "prompt"}}
mp = out_dir / "provenance.json"
old = json.loads(mp.read_text()) if mp.exists() else {}
old.update(meta); mp.write_text(json.dumps(old, ensure_ascii=False, indent=1))
