"""Subset Noto Serif/Sans/Mono CJK SC to exactly the characters this film uses -> public/fonts/*.woff2.
Re-run after changing any on-screen text:  python projects/buffett-fear-greed/tools/make_fonts.py
Needs: pip install fonttools brotli ; fonts-noto-cjk (or point SRC at the .ttc files)."""
import re, sys
from pathlib import Path
from fontTools.ttLib import TTCollection
from fontTools import subset

PROJ = Path(__file__).resolve().parents[1]
SRC = Path("/usr/share/fonts/opentype/noto")
FONTS = [  # (ttc, family to pick, out)
    ("NotoSerifCJK-Black.ttc", "Noto Serif CJK SC", "serif-900.woff2"),
    ("NotoSerifCJK-Bold.ttc", "Noto Serif CJK SC", "serif-700.woff2"),
    ("NotoSerifCJK-Medium.ttc", "Noto Serif CJK SC", "serif-500.woff2"),
    ("NotoSansCJK-Bold.ttc", "Noto Sans CJK SC", "sans-700.woff2"),
    ("NotoSansCJK-Medium.ttc", "Noto Sans CJK SC", "sans-500.woff2"),
    ("NotoSansCJK-Regular.ttc", "Noto Sans Mono CJK SC", "mono-400.woff2"),
]

def charset():
    text = ""
    for p in list(PROJ.glob("scenes/*.tsx")) + list(PROJ.glob("lib/*.tsx")) + [PROJ / "Composition.tsx", PROJ / "timeline.json"]:
        text += p.read_text(encoding="utf-8")
    chars = set(text) | set(chr(c) for c in range(0x20, 0x7F)) | set("，。；：、？！“”‘’—…·《》（）＋−×％")
    return "".join(sorted(c for c in chars if c.isprintable()))

def main():
    chars = charset()
    print(len(chars), "glyphs")
    for ttc, fam, out in FONTS:
        coll = TTCollection(str(SRC / ttc))
        font = next(f for f in coll.fonts if f["name"].getDebugName(1) in (fam, fam + " Black", fam + " Bold", fam + " Medium"))
        opts = subset.Options(); opts.flavor = "woff2"; opts.layout_features = ["*"]; opts.name_IDs = ["*"]
        s = subset.Subsetter(opts); s.populate(text=chars); s.subset(font)
        font.flavor = "woff2"; font.save(str(PROJ / "public/fonts" / out))
        print(" ", out, (PROJ / "public/fonts" / out).stat().st_size // 1024, "KB")

if __name__ == "__main__":
    main()
