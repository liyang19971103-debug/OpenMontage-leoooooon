"""Generate cover HTML (3 directions × 3:4 / 4:3) for 《越努力，越睡不着》.

Fonts: Noto Sans SC / Noto Serif SC via Fontsource CSS. Point FONT_DIR at an
unpacked `@fontsource/noto-sans-sc` package (npm pack @fontsource/noto-sans-sc).
Render with render_covers.mjs (Playwright).
"""
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FONT_DIR = Path(os.environ.get("FONT_DIR", "/tmp/claude-0/fonts/sans/package"))
MONO_FONT_DIR = Path(os.environ.get("MONO_FONT_DIR", ""))

VOID = "#04050A"
RED = "#FF2D55"
CYAN = "#39F3FF"
WHITE = "#EEF4FA"
GREY = "rgba(238,244,250,0.55)"


def eyes_svg(w, rx=150, gap=360):
    ry = 96
    veins = "".join(
        f'<path d="M {s*rx} {(i-2.5)*20} q {-s*44} {8-i*3} {-s*88} {-4+i*2}" stroke="#D93A52" stroke-width="3.2" fill="none" opacity="0.9"/>'
        for i in range(6) for s in (1, -1)
    )
    def eye(cx):
        return f'''
      <g transform="translate({cx},0)">
        <clipPath id="c{cx}"><ellipse cx="0" cy="0" rx="{rx}" ry="{ry}"/></clipPath>
        <ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="#EEF1F5"/>
        <g clip-path="url(#c{cx})">{veins}
          <circle cx="0" cy="0" r="62" fill="#4A2530"/>
          <circle cx="0" cy="0" r="12" fill="#05070C"/>
          <circle cx="-20" cy="-22" r="11" fill="#fff" opacity="0.95"/>
        </g>
        <ellipse cx="0" cy="0" rx="{rx}" ry="{ry}" fill="none" stroke="{WHITE}" stroke-width="6"/>
      </g>'''
    h = ry * 2 + 40
    return f'<svg width="{w}" height="{h}" viewBox="{-w/2} {-h/2} {w} {h}">{eye(-gap/2)}{eye(gap/2)}</svg>'


def page(w, h, body, extra_css=""):
    css = (FONT_DIR / "900.css").read_text() + (FONT_DIR / "700.css").read_text() + (FONT_DIR / "300.css").read_text()
    css = css.replace("url(./files/", f"url(file://{FONT_DIR}/files/")
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{css}
* {{ margin:0; padding:0; box-sizing:border-box; }}
html,body {{ width:{w}px; height:{h}px; background:{VOID}; overflow:hidden; }}
body {{ position:relative; font-family:'Noto Sans SC', sans-serif; color:{WHITE}; }}
.abs {{ position:absolute; }}
.mono {{ font-family: 'SF Mono','JetBrains Mono',Menlo,'DejaVu Sans Mono',monospace; }}
.grain {{ position:absolute; inset:0; opacity:.07; background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/></filter><rect width='200' height='200' filter='url(%23n)'/></svg>"); }}
.vig {{ position:absolute; inset:0; background:radial-gradient(ellipse at 50% 45%, transparent 50%, rgba(0,0,0,.7) 100%); }}
{extra_css}
</style></head><body>{body}<div class="grain"></div><div class="vig"></div></body></html>"""


def cover_A(w, h):
    """主推 — 红血丝的眼睛 + 00:24 + 越努力，越睡不着"""
    if h > w:  # 3:4
        body = f"""
<div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 38%, rgba(255,45,85,.22), transparent 55%)"></div>
<div class="abs mono" style="top:110px;width:100%;text-align:center;font-size:44px;letter-spacing:10px;color:{RED};font-weight:700">● 00:24</div>
<div class="abs" style="top:300px;width:100%;display:flex;justify-content:center">{eyes_svg(1000)}</div>
<div class="abs" style="top:770px;width:100%;text-align:center;line-height:1.08">
  <div style="font-size:150px;font-weight:900;letter-spacing:12px">越努力，</div>
  <div style="font-size:190px;font-weight:900;letter-spacing:12px;color:{RED};text-shadow:0 0 60px rgba(255,45,85,.45)">越睡不着</div>
</div>
<div class="abs" style="bottom:120px;width:100%;text-align:center;font-size:46px;font-weight:300;letter-spacing:10px;color:{GREY}">心理学的反常识入睡法</div>"""
    else:  # 4:3
        body = f"""
<div class="abs" style="inset:0;background:radial-gradient(ellipse at 30% 50%, rgba(255,45,85,.22), transparent 55%)"></div>
<div class="abs mono" style="top:90px;left:110px;font-size:40px;letter-spacing:8px;color:{RED};font-weight:700">● 00:24</div>
<div class="abs" style="top:0;bottom:0;left:40px;width:780px;display:flex;align-items:center;justify-content:center">{eyes_svg(760, rx=150, gap=340)}</div>
<div class="abs" style="top:0;bottom:0;left:830px;right:90px;display:flex;flex-direction:column;justify-content:center;line-height:1.08">
  <div style="font-size:130px;font-weight:900;letter-spacing:8px">越努力，</div>
  <div style="font-size:160px;font-weight:900;letter-spacing:8px;color:{RED};text-shadow:0 0 60px rgba(255,45,85,.45)">越睡不着</div>
  <div style="margin-top:50px;font-size:40px;font-weight:300;letter-spacing:8px;color:{GREY}">心理学的反常识入睡法</div>
</div>"""
    return page(w, h, body)


def cover_B(w, h):
    """备选 1 — 我偏不睡（空心字 + 青色呼吸环 + Rx）"""
    r = min(w, h) * (0.36 if h > w else 0.33)
    cy = h * (0.45 if h > w else 0.47)
    fs = 210 if h > w else 190
    body = f"""
<div class="abs" style="left:{w/2-r}px;top:{cy-r}px;width:{2*r}px;height:{2*r}px;border-radius:50%;border:4px solid rgba(57,243,255,.75);box-shadow:0 0 90px rgba(57,243,255,.28), inset 0 0 90px rgba(57,243,255,.12)"></div>
<div class="abs mono" style="top:{cy-r-(110 if h > w else 85)}px;width:100%;text-align:center;font-size:40px;letter-spacing:10px;color:{CYAN}">Rx · 矛盾意向法</div>
<div class="abs" style="top:{cy-fs*0.62}px;width:100%;text-align:center;font-size:{fs}px;font-weight:900;letter-spacing:22px;color:{VOID};-webkit-text-stroke:10px {CYAN};paint-order:stroke fill;filter:drop-shadow(0 0 22px rgba(57,243,255,.45))">我偏不睡</div>
<div class="abs" style="top:{cy+r+(70 if h > w else 45)}px;width:100%;text-align:center;font-size:{50 if h > w else 44}px;font-weight:300;letter-spacing:10px;color:{GREY}">越想睡，越清醒？今晚换一句</div>"""
    return page(w, h, body)


def cover_C(w, h):
    """备选 2 — 00:24 巨大时钟"""
    if h > w:
        body = f"""
<div class="abs" style="inset:0;background:radial-gradient(ellipse at 50% 36%, rgba(255,45,85,.18), transparent 55%)"></div>
<div class="abs" style="top:150px;width:100%;text-align:center;font-size:40px;font-weight:300;letter-spacing:12px;color:{GREY}">关灯 · 躺下 · 闭眼</div>
<div class="abs mono" style="top:300px;width:100%;text-align:center;font-size:300px;font-weight:700;letter-spacing:6px;color:{RED};text-shadow:0 0 80px rgba(255,45,85,.55)">00:24</div>
<div class="abs" style="top:740px;left:300px;right:300px;height:3px;background:rgba(238,244,250,.25)"></div>
<div class="abs" style="top:860px;width:100%;text-align:center;line-height:1.1">
  <div style="font-size:150px;font-weight:900;letter-spacing:12px">越努力，</div>
  <div style="font-size:150px;font-weight:900;letter-spacing:12px">越睡不着</div>
</div>
<div class="abs mono" style="bottom:120px;width:100%;text-align:center;font-size:40px;letter-spacing:8px;color:{RED}">睡意 0%</div>"""
    else:
        body = f"""
<div class="abs" style="inset:0;background:radial-gradient(ellipse at 30% 50%, rgba(255,45,85,.18), transparent 55%)"></div>
<div class="abs mono" style="top:0;bottom:0;left:60px;width:820px;display:flex;flex-direction:column;align-items:center;justify-content:center">
  <div style="font-family:'Noto Sans SC';font-size:38px;font-weight:300;letter-spacing:10px;color:{GREY}">关灯 · 躺下 · 闭眼</div>
  <div style="font-size:260px;font-weight:700;color:{RED};text-shadow:0 0 80px rgba(255,45,85,.55);margin-top:10px">00:24</div>
  <div style="font-size:36px;letter-spacing:8px;color:{RED}">睡意 0%</div>
</div>
<div class="abs" style="top:300px;bottom:300px;left:900px;width:3px;background:rgba(238,244,250,.25)"></div>
<div class="abs" style="top:0;bottom:0;left:950px;right:60px;display:flex;flex-direction:column;justify-content:center;line-height:1.12;white-space:nowrap">
  <div style="font-size:118px;font-weight:900;letter-spacing:6px">越努力，</div>
  <div style="font-size:118px;font-weight:900;letter-spacing:6px">越睡不着</div>
</div>"""
    return page(w, h, body)


SETS = {"A_red_eyes": cover_A, "B_wo_pian_bu_shui": cover_B, "C_0024_clock": cover_C}
SIZES = {"3x4": (1200, 1600), "4x3": (1600, 1200)}

if __name__ == "__main__":
    if not (FONT_DIR / "900.css").exists():
        sys.exit(f"FONT_DIR not found: {FONT_DIR} (npm pack @fontsource/noto-sans-sc and unpack)")
    for name, fn in SETS.items():
        for tag, (w, h) in SIZES.items():
            out = HERE / f"{name}_{tag}.html"
            out.write_text(fn(w, h), encoding="utf-8")
            print("wrote", out.name)
