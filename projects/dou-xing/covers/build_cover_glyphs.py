"""Bake the cover lines into glyph outlines (covers/glyphs.cover.js). Reuses the film's font setup."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "music"))
import build_glyphs as bg

LINES = {
    "msz": ["都行", "这是我自己的门", "没有一扇门", "是坏人开的", "穿不过去了"],
    "wenkai": ["每一次，都把我改成别人门的形状", "可我，已经穿不过去了", "这是我自己的门。", "每一句，都是为我好。", "一个人，是怎么变成别人的", "《都行》", "所以没人发现。连我自己，也没有。"],
    "longcang": ["我"],
}
bg.strings_for = lambda key: sorted(set("".join(LINES[key])) - {" "})
data = {k: bg.bake(k) for k in LINES}
out = Path(__file__).resolve().parent / "glyphs.cover.js"
out.write_text("window.CV_GLYPHS=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n", encoding="utf-8")
print("wrote", out.name)
