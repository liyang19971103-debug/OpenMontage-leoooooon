"""Subset the three OFL fonts to the characters this film uses.

Sources (Google Fonts, SIL Open Font License 1.1):
  Ma Shan Zheng  — github.com/google/fonts/tree/main/ofl/mashanzheng
  Zhi Mang Xing  — github.com/google/fonts/tree/main/ofl/zhimangxing
  Noto Serif SC  — github.com/google/fonts/tree/main/ofl/notoserifsc

    python projects/yuanfen/fonts/subset_fonts.py <dir with the full .ttf files>

Re-run after changing any on-screen text (timeline.json or scenes/*.tsx).
"""
import sys
from pathlib import Path

from fontTools import subset

PROJ = Path(__file__).resolve().parents[1]
SRC = {
    "MaShanZheng.ttf": "MaShanZheng-Regular.ttf",
    "ZhiMangXing.ttf": "ZhiMangXing-Regular.ttf",
    "NotoSerifSC.ttf": "NotoSerifSC[wght].ttf",
}


def used_chars() -> str:
    text = (PROJ / "timeline.json").read_text(encoding="utf-8")
    for p in list(PROJ.glob("scenes/*.tsx")) + list(PROJ.glob("lib/*.tsx")) + list(PROJ.glob("covers/*.tsx")) + [PROJ / "Composition.tsx"]:
        text += p.read_text(encoding="utf-8")
    chars = {c for c in text if ord(c) > 0x2E7F}
    chars |= set("0123456789·—-：:，,。.！!？?；;、“”\"'（）() ")
    return "".join(sorted(chars))


def main():
    src_dir = Path(sys.argv[1])
    out_dir = PROJ / "public" / "fonts"
    out_dir.mkdir(parents=True, exist_ok=True)
    chars = used_chars()
    for out, src in SRC.items():
        opts = subset.Options()
        opts.layout_features = ["*"]
        opts.name_IDs = ["*"]
        font = subset.load_font(str(src_dir / src), opts)
        sub = subset.Subsetter(opts)
        sub.populate(text=chars)
        sub.subset(font)
        subset.save_font(font, str(out_dir / out), opts)
        print(f"{out}: {len(chars)} chars, {(out_dir / out).stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
