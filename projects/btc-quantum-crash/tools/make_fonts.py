"""Subset the OFL fonts to exactly the characters this film uses -> public/fonts/*.woff2.

Sources (all SIL Open Font License 1.1):
  Noto Sans SC (variable)  github.com/google/fonts/tree/main/ofl/notosanssc   -> sans-900/700/500
  Smiley Sans 得意黑        github.com/atelier-anchor/smiley-sans (v2.0.1)      -> display
  JetBrains Mono           github.com/JetBrains/JetBrainsMono                   -> mono-800/700

    python projects/btc-quantum-crash/tools/make_fonts.py <dir with NotoSansSC[wght].ttf, SmileySans-Oblique.ttf, JetBrainsMono-*.ttf>
Re-run after changing any on-screen text (scenes/*.tsx, lib/*.tsx, timeline.json).
"""
import sys
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.varLib import instancer

PROJ = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")


def charset():
    text = ""
    for p in list(PROJ.glob("scenes/*.ts*")) + list(PROJ.glob("lib/*.tsx")) + list(PROJ.glob("covers/src/*.tsx")) + [PROJ / "Composition.tsx", PROJ / "timeline.json"]:
        if p.exists():
            text += p.read_text(encoding="utf-8")
    chars = set(text) | set(chr(c) for c in range(0x20, 0x7F)) | set("，。；：、？！“”‘’—…·《》（）＋−×％￥$€↓↑→←✕✓₿∞≈")
    return "".join(sorted(c for c in chars if c.isprintable()))


def save(font, chars, out):
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    s = subset.Subsetter(opts)
    s.populate(text=chars)
    s.subset(font)
    font.flavor = "woff2"
    dst = PROJ / "public/fonts" / out
    dst.parent.mkdir(parents=True, exist_ok=True)
    font.save(str(dst))
    print(" ", out, dst.stat().st_size // 1024, "KB")


def main():
    chars = charset()
    print(len(chars), "glyphs")
    for w in (900, 700, 500):
        f = TTFont(str(SRC / "NotoSansSC.ttf"))
        save(instancer.instantiateVariableFont(f, {"wght": w}), chars, f"sans-{w}.woff2")
    save(TTFont(str(SRC / "SmileySans-Oblique.ttf")), chars, "display.woff2")
    save(TTFont(str(SRC / "JetBrainsMono-ExtraBold.ttf")), chars, "mono-800.woff2")
    save(TTFont(str(SRC / "JetBrainsMono-Bold.ttf")), chars, "mono-700.woff2")


if __name__ == "__main__":
    main()
