"""Bake every string the film shows into SVG glyph outlines (assets/glyphs.gen.js).

Why: HyperFrames does not apply webfonts to SVG <text>, and CJK webfonts come as
unicode-range subsets (the "subset trap"). Baking outlines at build time makes text
part of the ink layer — it boils with the hand-drawn lines, moves with the camera,
and needs no font at render time (fully deterministic, ~100 KB instead of 16 MB).

Fonts (all SIL OFL 1.1), fetched from npm on first run into $DX_FONT_CACHE
(default ~/.cache/dou-xing-fonts):
  wenkai   LXGW WenKai Regular  (lxgw-wenkai-webfont@1.7.0)         captions, door plaques, labels
  longcang Long Cang            (@expo-google-fonts/long-cang@0.4.1) the hero's own handwriting: 都行, ages, 我
  msz      Ma Shan Zheng        (@expo-google-fonts/ma-shan-zheng@0.4.3) the brush title

Run:  python3 projects/dou-xing/music/build_glyphs.py      (needs: pip install fonttools brotli)
"""
from __future__ import annotations

import glob
import json
import os
import subprocess
import tarfile
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

HERE = Path(__file__).resolve().parent
PROJ = HERE.parent
TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
CACHE = Path(os.environ.get("DX_FONT_CACHE", Path.home() / ".cache" / "dou-xing-fonts"))

PKGS = {
    "wenkai": ("lxgw-wenkai-webfont@1.7.0", "package/files/lxgwwenkai-regular-subset-*.woff2"),
    "longcang": ("@expo-google-fonts/long-cang@0.4.1", "package/400Regular/LongCang_400Regular.ttf"),
    "msz": ("@expo-google-fonts/ma-shan-zheng@0.4.3", "package/400Regular/MaShanZheng_400Regular.ttf"),
}

EXTRA = {
    "wenkai": ["帮个忙？", "一个人，是怎么变成别人的", "你上一次说“都行”，是什么时候？", "妈妈老师爸爸领导爱人"],
    "longcang": ["我", "0123456789岁", "……都行。！"],
    "msz": ["都行"],
}


def fetch(key):
    spec, pattern = PKGS[key]
    d = CACHE / key
    hits = sorted(glob.glob(str(d / pattern)))
    if hits:
        return hits
    d.mkdir(parents=True, exist_ok=True)
    out = subprocess.run(["npm", "pack", spec, "--silent"], cwd=d, capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1]
    with tarfile.open(d / out) as tf:
        tf.extractall(d, filter="data")
    return sorted(glob.glob(str(d / pattern)))


def strings_for(key):
    s = list(EXTRA[key])
    if key == "wenkai":
        s += [c["text"] for c in TL["captions"]] + [d["text"] for d in TL["doors"]] + [d["label"] for d in TL["doors"]]
    if key == "longcang":
        s += [d["reply"] for d in TL["doors"]] + [d["age"] for d in TL["doors"]] + [d.get("grow_to", "") for d in TL["doors"]]
    return sorted(set("".join(s)) - {" "})


def bake(key):
    files = fetch(key)
    want = strings_for(key)
    out = {}
    fonts = [TTFont(f) for f in files]
    upm = fonts[0]["head"].unitsPerEm
    for ch in want:
        cp = ord(ch)
        for f in fonts:
            cmap = f.getBestCmap()
            if cp in cmap:
                gname = cmap[cp]
                gs = f.getGlyphSet()
                pen = SVGPathPen(gs)
                s = 1000.0 / upm
                gs[gname].draw(TransformPen(pen, (s, 0, 0, -s, 0, 0)))   # y down, 1000 units/em
                adv = gs[gname].width * s
                out[ch] = {"d": pen.getCommands(), "a": round(adv, 1)}
                break
        else:
            print(f"  ! {key}: missing glyph {ch!r}")
    asc = fonts[0]["hhea"].ascent * 1000.0 / upm
    print(f"{key}: {len(out)} glyphs")
    return {"glyphs": out, "ascent": round(asc, 1)}


def main():
    data = {k: bake(k) for k in PKGS}
    js = "window.DX_GLYPHS=" + json.dumps(data, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (PROJ / "assets" / "glyphs.gen.js").write_text(js, encoding="utf-8")
    print(f"wrote assets/glyphs.gen.js ({len(js) // 1024} KB)")


if __name__ == "__main__":
    main()
