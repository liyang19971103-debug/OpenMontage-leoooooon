"""Seedream v5 (fal) stills — one unified look: dark chiaroscuro, warm tungsten rim light, red+gold accents."""
import os, sys, json, concurrent.futures as cf
from pathlib import Path
os.environ.setdefault("FAL_KEY", "proxy-injected")
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT))
from tools.graphics.seedream_image import SeedreamImage  # noqa

LOOK = ("Cinematic dark moody chiaroscuro photograph, deep near-black background, single warm tungsten key light with golden rim light, "
        "rising steam catching the light, rich cinnabar red and antique gold accents, shallow depth of field, 35mm film grain, "
        "high-end editorial food and documentary photography, realistic, no text, no watermark")
P = {
 # hook dish flashes (vertical)
 "dish_duck":   ("portrait_16_9", "A glossy whole Peking roast duck with crackling mahogany skin on a dark plate, centered, hero shot. "),
 "dish_xlb":    ("portrait_16_9", "Bamboo steamer filled with delicate xiaolongbao soup dumplings, lid lifting, thick steam swirling upward, centered hero shot. "),
 "dish_hotpot": ("portrait_16_9", "Bubbling Chongqing red-oil hot pot with dried chilies and Sichuan peppercorns, seen from slightly above, steam rising, centered. "),
 "dish_mapo":   ("portrait_16_9", "A bowl of Mapo tofu glistening with red chili oil and green scallions, centered hero shot. "),
 # how / with whom
 "chopsticks":  ("portrait_16_9", "Macro shot: a pair of red lacquered chopsticks gently lifting one plump dumpling, droplet falling, centered, lots of negative black space above. "),
 "reunion":     ("square_hd",     "Top-down overhead view of a round wooden table at a Chinese family reunion dinner, a dozen dishes arranged in a circle on a lazy susan, many hands with chopsticks reaching in from all sides, red tablecloth, warm glow. "),
 # world
 "queue":       ("portrait_16_9", "Night street in a European city with old brick buildings and wet cobblestones, a long line of diverse international young people queuing outside a busy Chinese restaurant with glowing red lanterns, warm light spilling from windows, people smiling and checking phones, vertical composition with the queue receding into depth. "),
 "foreigner":   ("portrait_16_9", "A smiling young European woman with blond hair eating hand-pulled noodles with chopsticks in a cozy Chinese restaurant, candid joyful moment, steam from the bowl, red lantern bokeh behind. "),
 "friends":     ("portrait_16_9", "A diverse group of international friends laughing around a round table sharing dim sum baskets and Peking duck in a Chinese restaurant abroad, raising tea cups, warm red and gold interior bokeh. "),
 # heirs (square tiles for mosaic)
 "h_grandma":   ("square_hd", "Portrait of a smiling Chinese grandmother wrapping dumplings at a kitchen table, flour on her hands. "),
 "h_father":    ("square_hd", "A Chinese father tossing a flaming wok in a small home kitchen, flames leaping, focused expression. "),
 "h_kid":       ("square_hd", "A little Chinese child carefully learning to hold chopsticks to pick up a peanut, concentrated cute expression, family dinner table. "),
 "h_noodle":    ("square_hd", "A Chinese street-food master pulling long hand-pulled Lanzhou noodles between his arms, flour dust in the light. "),
 "h_young":     ("square_hd", "A young Chinese woman in a modern apartment kitchen tasting soup from a ladle, gentle smile, steam. "),
 "h_chef":      ("square_hd", "An elderly Chinese master chef in white uniform plating a dish with tweezers in a restaurant kitchen, proud calm face. "),
 "h_farmer":    ("square_hd", "A Chinese farmer holding a bundle of golden rice stalks in terraced paddy fields at sunrise, warm backlight. "),
 "h_fisher":    ("square_hd", "Winter ice fishing on a frozen lake in northeast China, fishermen hauling a huge net full of silver fish, breath vapor, golden low sun. "),
 "h_toast":     ("square_hd", "A multi-generation Chinese family raising glasses together at a New Year's Eve dinner table full of dishes, laughter, red decorations. "),
 "h_zongzi":    ("square_hd", "Close-up of a Chinese mother's hands wrapping zongzi rice dumplings in bamboo leaves, tied with string. "),
 # finale
 "feast":       ("portrait_16_9", "A grand long Chinese banquet table seen from a low angle stretching into darkness, countless dishes glowing, steam rising like clouds, red lanterns above, golden dust in the air, majestic and celebratory. "),
}
OUT = ROOT / "projects/zhongcan-shenyi/assets/images"
OUT.mkdir(parents=True, exist_ok=True)
keys = sys.argv[1:] or list(P)

def run(k):
    size, desc = P[k]
    out = OUT / f"{k}.jpg"
    if out.exists():
        return k, True, "exists", 0
    r = SeedreamImage().execute({"prompt": desc + LOOK, "image_size": size, "output_format": "jpeg", "output_path": str(out)})
    return k, r.success, r.error, r.cost_usd

with cf.ThreadPoolExecutor(3) as ex:
    for k, ok, err, cost in ex.map(run, keys):
        print(k, ok, err, cost, flush=True)
json.dump({k: {"size": s, "prompt": d + LOOK, "model": "fal-ai/bytedance/seedream/v5/pro"} for k, (s, d) in P.items()},
          open(OUT / "prompts.json", "w"), ensure_ascii=False, indent=1)
