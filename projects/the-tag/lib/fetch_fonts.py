"""Fetch exact-glyph font subsets into public/fonts (run after editing any on-screen text).

    python projects/the-tag/lib/fetch_fonts.py

Scans timeline.json + scenes/*.tsx + lib/*.tsx for every character used and asks Google Fonts
for a subset containing exactly those glyphs (css2 `text=`), so the render never needs network.
"""
import re, urllib.parse, urllib.request
from pathlib import Path
PROJ = Path(__file__).resolve().parents[1]
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"
src = (PROJ / "timeline.json").read_text(encoding="utf-8")
for p in list((PROJ / "scenes").glob("*.tsx")) + list((PROJ / "lib").glob("*.tsx")) + [PROJ / "Composition.tsx"]:
    if p.exists(): src += p.read_text(encoding="utf-8")
chars = sorted({c for c in src if ord(c) > 0x2E7F} | set("0123456789¥°·.,:;!?%-—()N ") )
text = "".join(chars)
print(len(chars), "glyphs")
FONTS = {"serif-900": "Noto+Serif+SC:wght@900", "serif-600": "Noto+Serif+SC:wght@600", "hand-400": "LXGW+WenKai+TC", "sans-400": "Noto+Sans+SC:wght@400"}
out = PROJ / "public/fonts"; out.mkdir(parents=True, exist_ok=True)
for name, fam in FONTS.items():
    url = f"https://fonts.googleapis.com/css2?family={fam}&text={urllib.parse.quote(text)}"
    css = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA})).read().decode()
    furls = re.findall(r"url\((https://[^)]+)\)", css)
    assert len(furls) == 1, (name, len(furls))
    data = urllib.request.urlopen(urllib.request.Request(furls[0], headers={"User-Agent": UA})).read()
    (out / f"{name}.woff2").write_bytes(data)
    print(name, len(data) // 1024, "KB")
