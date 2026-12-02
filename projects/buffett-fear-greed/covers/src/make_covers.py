"""Generate 3 cover design sets (each in 3:4 1200x1600 and 4:3 1600x1200) for
《别人恐惧时，我贪婪》致敬巴菲特.

Outputs 6 self-contained HTML files in this directory:
  - A_heartbeat_tribute_3x4.html / _4x3.html
  - B_buy_american_3x4.html      / _4x3.html
  - C_top_of_peak_3x4.html       / _4x3.html

Run render_covers.py afterwards to export PNG + JPG into ../
"""
from __future__ import annotations

from pathlib import Path

HERE = Path(__file__).resolve().parent

BASE_CSS = """
@font-face {
  font-family: "BF Serif";
  src: url("../../public/fonts/serif-900.woff2") format("woff2");
  font-weight: 900;
  font-style: normal;
}
@font-face {
  font-family: "BF Serif";
  src: url("../../public/fonts/serif-700.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
}
@font-face {
  font-family: "BF Serif";
  src: url("../../public/fonts/serif-500.woff2") format("woff2");
  font-weight: 500;
  font-style: normal;
}
@font-face {
  font-family: "BF Sans";
  src: url("../../public/fonts/sans-700.woff2") format("woff2");
  font-weight: 700;
  font-style: normal;
}
@font-face {
  font-family: "BF Sans";
  src: url("../../public/fonts/sans-500.woff2") format("woff2");
  font-weight: 500;
  font-style: normal;
}
@font-face {
  font-family: "BF Mono";
  src: url("../../public/fonts/mono-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
}

* { box-sizing: border-box; margin: 0; padding: 0; }
html, body {
  width: var(--w);
  height: var(--h);
  overflow: hidden;
  background: #0C0A08;
  color: #EDE3D1;
  font-family: "BF Serif", "Noto Serif CJK SC", "Songti SC", "STSong", serif;
  -webkit-font-smoothing: antialiased;
}
.canvas {
  position: relative;
  width: var(--w);
  height: var(--h);
  overflow: hidden;
  background: radial-gradient(ellipse 80% 65% at 50% 42%, #1A140D 0%, #0E0B09 55%, #090705 100%);
}
.vignette {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse 88% 85% at 50% 50%, transparent 45%, rgba(0,0,0,0.68) 100%);
}
.grain {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.045;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
}
.serif { font-family: "BF Serif", "Noto Serif CJK SC", "Songti SC", "STSong", serif; }
.sans  { font-family: "BF Sans", "Noto Sans CJK SC", "PingFang SC", sans-serif; }
.mono  { font-family: "BF Mono", "Noto Sans Mono CJK SC", Menlo, monospace; }
.gold  { color: #D2AA5F; }
.red   { color: #E5534B; }
.green { color: #3DB07D; }
.dim   { color: rgba(237, 227, 209, 0.58); }
"""


def wrap_html(title: str, w: int, h: int, extra_css: str, body: str) -> str:
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<title>{title}</title>
<style>
:root {{ --w: {w}px; --h: {h}px; }}
{BASE_CSS}
{extra_css}
</style>
</head>
<body>
<div class="canvas">
{body}
<div class="vignette"></div>
<div class="grain"></div>
</div>
</body>
</html>
"""


def build_a(w: int, h: int) -> str:
    """A_heartbeat_tribute: ECG/K-line golden pulse + monumental quote + tribute."""
    is_vert = h > w
    eyebrow_top = 130 if is_vert else 96
    ecg_top = 290 if is_vert else 190
    ecg_h = 330 if is_vert else 290
    title_top = 700 if is_vert else 515
    title_size = 148 if is_vert else 138
    sub_top = 1230 if is_vert else 920

    # Subtle background candlesticks
    candles = []
    # (x_pct, body_y, body_h, wick_top, wick_bot, is_red)
    candle_data = [
        (8, 130, 56, 105, 205, True),
        (13, 150, 44, 130, 215, False),
        (18, 118, 62, 95, 198, True),
        (23, 145, 50, 122, 215, True),
        (28, 132, 38, 110, 190, False),
        (33, 102, 68, 82, 192, True),
        (38, 128, 42, 108, 195, False),
        (43, 112, 54, 92, 188, True),
        (48, 152, 62, 132, 232, True),
        (53, 136, 48, 112, 205, False),
        (58, 118, 60, 95, 196, True),
        (63, 144, 52, 122, 215, False),
        (68, 162, 58, 138, 240, True),
        (73, 178, 46, 155, 244, False),
        (78, 152, 64, 130, 235, False),
        (84, 138, 56, 116, 214, True),
        (89, 158, 50, 136, 226, True),
        (94, 146, 42, 126, 208, False),
    ]
    for xp, by, bh, wt, wb, is_red in candle_data:
        cx = int(w * xp / 100)
        col = "rgba(229,83,75,0.22)" if is_red else "rgba(61,176,125,0.20)"
        candles.append(
            f'<line x1="{cx}" y1="{wt}" x2="{cx}" y2="{wb}" stroke="{col}" stroke-width="2.5"/>'
            f'<rect x="{cx - 9}" y="{by}" width="18" height="{bh}" rx="2" fill="{col}"/>'
        )
    candles_svg = "\n".join(candles)

    # ECG path across width, flatlining on right third
    # Normalize x across 0..w, y centered around 175
    def pt(xp: float, y: float) -> str:
        return f"{w * xp / 100:.1f},{y:.1f}"

    ecg_pts = [
        pt(0, 175), pt(9, 175), pt(12, 164), pt(14.5, 175), pt(16, 186),
        pt(18, 62), pt(20, 228), pt(22, 175), pt(25, 155), pt(28.5, 175),
        pt(33, 175), pt(35.5, 164), pt(37.5, 175), pt(39, 188),
        pt(41, 48), pt(43, 236), pt(45, 175), pt(48, 152), pt(51.5, 175),
        pt(56, 175), pt(58.5, 165), pt(60.5, 175), pt(62, 186),
        pt(64, 72), pt(66, 222), pt(68, 175), pt(71, 160), pt(74.5, 175),
        pt(85, 175),
    ]
    ecg_d = "M " + " L ".join(ecg_pts)
    dot_x = w * 0.85

    extra_css = f"""
    .eyebrow {{
      position: absolute;
      top: {eyebrow_top}px;
      left: 0; right: 0;
      text-align: center;
      font-size: 26px;
      letter-spacing: 0.42em;
      color: rgba(210, 170, 95, 0.72);
    }}
    .ecg-wrap {{
      position: absolute;
      top: {ecg_top}px;
      left: 0; width: 100%; height: {ecg_h}px;
    }}
    .hero {{
      position: absolute;
      top: {title_top}px;
      left: 0; right: 0;
      text-align: center;
      line-height: 1.24;
    }}
    .hero-line {{
      font-size: {title_size}px;
      font-weight: 900;
      letter-spacing: 0.04em;
      text-shadow: 0 12px 42px rgba(0, 0, 0, 0.75);
    }}
    .hero-line .green {{
      text-shadow: 0 0 38px rgba(61, 176, 125, 0.36), 0 10px 36px rgba(0,0,0,0.75);
    }}
    .hero-line .red {{
      text-shadow: 0 0 42px rgba(229, 83, 75, 0.40), 0 10px 36px rgba(0,0,0,0.75);
    }}
    .footer {{
      position: absolute;
      top: {sub_top}px;
      left: 0; right: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 24px;
    }}
    .rule {{
      width: 140px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #D2AA5F, transparent);
    }}
    .tribute {{
      font-size: 40px;
      font-weight: 700;
      letter-spacing: 0.24em;
      color: #D2AA5F;
    }}
    .sub-en {{
      font-size: 20px;
      letter-spacing: 0.34em;
      color: rgba(237, 227, 209, 0.42);
    }}
    """

    body = f"""
    <div class="eyebrow mono">1930 — 2026 &nbsp;·&nbsp; R.I.P.</div>
    <div class="ecg-wrap">
      <svg width="{w}" height="{ecg_h}" viewBox="0 0 {w} 300" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <filter id="goldGlow" x="-20%" y="-40%" width="140%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur"/>
            <feMerge>
              <feMergeNode in="blur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
          <linearGradient id="ecgFade" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#D2AA5F" stop-opacity="0.08"/>
            <stop offset="18%" stop-color="#D2AA5F" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#F6DF9F" stop-opacity="1"/>
          </linearGradient>
        </defs>
        {candles_svg}
        <path d="{ecg_d}" fill="none" stroke="url(#ecgFade)" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#goldGlow)"/>
        <circle cx="{dot_x:.1f}" cy="175" r="18" fill="rgba(210,170,95,0.22)"/>
        <circle cx="{dot_x:.1f}" cy="175" r="7.5" fill="#FFF3D1" filter="url(#goldGlow)"/>
      </svg>
    </div>
    <div class="hero serif">
      <div class="hero-line">别人<span class="green">恐惧</span>时，</div>
      <div class="hero-line">我<span class="red">贪婪</span></div>
    </div>
    <div class="footer">
      <div class="rule"></div>
      <div class="tribute serif">致敬 · 沃伦·巴菲特</div>
      <div class="sub-en mono">WARREN E. BUFFETT</div>
    </div>
    """
    return wrap_html("A_heartbeat_tribute", w, h, extra_css, body)


def build_b(w: int, h: int) -> str:
    """B_buy_american: 2008 NYT clipping 'Buy American. I Am.' + golden '我在买入。'."""
    is_vert = h > w

    # Scatter subtle fear-green dots in background
    dots = []
    # Deterministic coordinates
    coords = [
        (8, 12, 6, 0.25), (15, 22, 4, 0.18), (22, 8, 5, 0.22), (82, 14, 7, 0.28),
        (90, 24, 5, 0.22), (76, 30, 4, 0.18), (88, 42, 6, 0.26), (11, 52, 5, 0.20),
        (18, 66, 7, 0.22), (84, 62, 5, 0.24), (92, 75, 6, 0.20), (74, 82, 4, 0.18),
        (14, 84, 6, 0.24), (27, 91, 5, 0.18), (64, 12, 5, 0.20), (48, 8, 4, 0.16),
        (93, 55, 4, 0.18), (6, 36, 5, 0.22), (69, 46, 6, 0.20), (32, 76, 4, 0.16),
    ]
    for xp, yp, r, op in coords:
        dots.append(
            f'<circle cx="{w * xp / 100:.1f}" cy="{h * yp / 100:.1f}" r="{r}" fill="rgba(61,176,125,{op})"/>'
        )
    dots_svg = "\n".join(dots)

    if is_vert:
        extra_css = """
        .bg-dots { position: absolute; inset: 0; pointer-events: none; }
        .eyebrow {
          position: absolute; top: 100px; left: 0; right: 0; text-align: center;
          font-size: 24px; letter-spacing: 0.36em; color: rgba(237, 227, 209, 0.50);
        }
        .paper {
          position: absolute;
          top: 195px; left: 50%;
          width: 650px; height: 670px;
          transform: translateX(-50%) rotate(-2.4deg);
          background: linear-gradient(155deg, #EFE6D4 0%, #E5DAC4 100%);
          color: #221B13;
          padding: 46px 54px;
          box-shadow: 0 36px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.08);
        }
        .paper-head {
          display: flex; justify-content: space-between;
          font-size: 20px; letter-spacing: 0.26em;
          color: rgba(34,27,19,0.68);
          padding-bottom: 18px;
          border-bottom: 2.5px solid #221B13;
        }
        .paper-title {
          margin-top: 34px;
          font-family: Georgia, "Times New Roman", "BF Serif", serif;
          font-size: 82px;
          font-weight: 900;
          line-height: 1.04;
          letter-spacing: -0.02em;
          color: #1D1710;
        }
        .hl {
          display: inline-block;
          background: linear-gradient(180deg, transparent 48%, rgba(210,170,95,0.62) 48%, rgba(210,170,95,0.62) 92%, transparent 92%);
          padding: 0 8px 0 2px;
        }
        .paper-by {
          margin-top: 26px;
          font-size: 20px; letter-spacing: 0.16em;
          color: rgba(34,27,19,0.65);
        }
        .paper-lines {
          margin-top: 34px;
          display: flex; flex-direction: column; gap: 15px;
        }
        .pline { height: 10px; background: rgba(34,27,19,0.20); border-radius: 1px; }
        .hero-block {
          position: absolute;
          top: 970px; left: 0; right: 0;
          text-align: center;
        }
        .hero-gold {
          font-size: 162px;
          font-weight: 900;
          letter-spacing: 0.06em;
          color: #E2BE74;
          text-shadow: 0 0 48px rgba(210, 170, 95, 0.45), 0 10px 32px rgba(0,0,0,0.8);
          padding-left: 0.14em;
        }
        .buffett-dot {
          margin: 44px auto 0;
          display: inline-flex; flex-direction: column; align-items: center; gap: 14px;
        }
        .gdot {
          width: 24px; height: 24px; border-radius: 50%;
          background: #E8C57B;
          box-shadow: 0 0 26px rgba(210, 170, 95, 0.85);
        }
        .sub {
          margin-top: 42px;
          font-size: 32px;
          letter-spacing: 0.14em;
          color: rgba(237, 227, 209, 0.65);
        }
        """
        body = f"""
        <svg class="bg-dots" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg">{dots_svg}</svg>
        <div class="eyebrow mono">2008 &nbsp;·&nbsp; FINANCIAL CRISIS</div>
        <div class="paper">
          <div class="paper-head mono"><span>OPINION</span><span>OCT. 2008</span></div>
          <div class="paper-title">Buy<br/>American.<br/><span class="hl">I Am.</span></div>
          <div class="paper-by mono">By WARREN E. BUFFETT</div>
          <div class="paper-lines">
            <div class="pline" style="width:94%"></div>
            <div class="pline" style="width:88%"></div>
            <div class="pline" style="width:92%"></div>
            <div class="pline" style="width:76%"></div>
            <div class="pline" style="width:85%"></div>
          </div>
        </div>
        <div class="hero-block">
          <div class="hero-gold serif">我在买入。</div>
          <div class="sub sans">2008年，所有人都在逃 · 他一辈子都在逆着人群走</div>
          <div class="buffett-dot">
            <div class="gdot"></div>
            <div class="serif gold" style="font-size:32px;letter-spacing:0.24em;padding-left:0.24em;">巴菲特</div>
          </div>
        </div>
        """
    else:
        extra_css = """
        .bg-dots { position: absolute; inset: 0; pointer-events: none; }
        .paper {
          position: absolute;
          top: 50%; left: 120px;
          width: 610px; height: 740px;
          transform: translateY(-50%) rotate(-2.4deg);
          background: linear-gradient(155deg, #EFE6D4 0%, #E5DAC4 100%);
          color: #221B13;
          padding: 50px 52px;
          box-shadow: 0 36px 90px rgba(0,0,0,0.75), 0 0 0 1px rgba(255,255,255,0.08);
        }
        .paper-head {
          display: flex; justify-content: space-between;
          font-size: 20px; letter-spacing: 0.24em;
          color: rgba(34,27,19,0.68);
          padding-bottom: 18px;
          border-bottom: 2.5px solid #221B13;
        }
        .paper-title {
          margin-top: 40px;
          font-family: Georgia, "Times New Roman", "BF Serif", serif;
          font-size: 84px;
          font-weight: 900;
          line-height: 1.05;
          letter-spacing: -0.02em;
          color: #1D1710;
        }
        .hl {
          display: inline-block;
          background: linear-gradient(180deg, transparent 48%, rgba(210,170,95,0.62) 48%, rgba(210,170,95,0.62) 92%, transparent 92%);
          padding: 0 8px 0 2px;
        }
        .paper-by {
          margin-top: 28px;
          font-size: 19px; letter-spacing: 0.16em;
          color: rgba(34,27,19,0.65);
        }
        .paper-lines {
          margin-top: 38px;
          display: flex; flex-direction: column; gap: 16px;
        }
        .pline { height: 10px; background: rgba(34,27,19,0.20); border-radius: 1px; }
        .right-col {
          position: absolute;
          top: 50%; left: 790px; right: 90px;
          transform: translateY(-50%);
          display: flex; flex-direction: column; align-items: center; text-align: center;
        }
        .eyebrow {
          font-size: 22px; letter-spacing: 0.34em;
          color: rgba(237, 227, 209, 0.50);
          margin-bottom: 36px;
        }
        .hero-gold {
          font-size: 146px;
          font-weight: 900;
          letter-spacing: 0.04em;
          color: #E2BE74;
          text-shadow: 0 0 48px rgba(210, 170, 95, 0.45), 0 10px 32px rgba(0,0,0,0.8);
          white-space: nowrap;
        }
        .sub {
          margin-top: 34px;
          font-size: 32px;
          line-height: 1.6;
          letter-spacing: 0.08em;
          color: rgba(237, 227, 209, 0.72);
        }
        .buffett-dot {
          margin-top: 64px;
          display: inline-flex; flex-direction: column; align-items: center; gap: 16px;
        }
        .gdot {
          width: 24px; height: 24px; border-radius: 50%;
          background: #E8C57B;
          box-shadow: 0 0 26px rgba(210, 170, 95, 0.85);
        }
        """
        body = f"""
        <svg class="bg-dots" width="{w}" height="{h}" xmlns="http://www.w3.org/2000/svg">{dots_svg}</svg>
        <div class="paper">
          <div class="paper-head mono"><span>OPINION</span><span>OCT. 2008</span></div>
          <div class="paper-title">Buy<br/>American.<br/><span class="hl">I Am.</span></div>
          <div class="paper-by mono">By WARREN E. BUFFETT</div>
          <div class="paper-lines">
            <div class="pline" style="width:94%"></div>
            <div class="pline" style="width:88%"></div>
            <div class="pline" style="width:92%"></div>
            <div class="pline" style="width:76%"></div>
            <div class="pline" style="width:85%"></div>
            <div class="pline" style="width:68%"></div>
          </div>
        </div>
        <div class="right-col">
          <div class="eyebrow mono">2008 · FINANCIAL CRISIS</div>
          <div class="hero-gold serif">我在买入。</div>
          <div class="sub sans">所有人都在逃的时候<br/>他一辈子都在逆着人群走</div>
          <div class="buffett-dot">
            <div class="gdot"></div>
            <div class="serif gold" style="font-size:32px;letter-spacing:0.24em;padding-left:0.24em;">巴菲特 · 1930—2026</div>
          </div>
        </div>
        """
    return wrap_html("B_buy_american", w, h, extra_css, body)


def build_c(w: int, h: int) -> str:
    """C_top_of_peak: Dramatic market peak with '你' standing at the summit + '大多数人，正好做反了'."""
    is_vert = h > w
    chart_top = 200 if is_vert else 120
    chart_h = 620 if is_vert else 490
    title_top = 875 if is_vert else 640
    title_size = 140 if is_vert else 132
    sub_top = 1365 if is_vert else 1025

    # Build jagged rising (red) -> sharp peak -> falling (green) curve
    # Peak at x=58%, y=110
    up_pts = [
        (6, 510), (11, 498), (15, 505), (20, 472), (24, 480),
        (29, 430), (33, 442), (38, 385), (42, 396), (47, 305),
        (51, 265), (54, 175), (58, 110),
    ]
    dn_pts = [
        (58, 110), (62, 170), (66, 235), (70, 215), (75, 340),
        (79, 325), (84, 455), (89, 440), (94, 520),
    ]

    def to_xy(pts):
        return [(w * x / 100.0, y * (chart_h / 560.0)) for x, y in pts]

    u_xy = to_xy(up_pts)
    d_xy = to_xy(dn_pts)
    up_d = "M " + " L ".join(f"{x:.1f},{y:.1f}" for x, y in u_xy)
    dn_d = "M " + " L ".join(f"{x:.1f},{y:.1f}" for x, y in d_xy)
    area_d = up_d + f" L {u_xy[-1][0]:.1f},{chart_h} L {u_xy[0][0]:.1f},{chart_h} Z"
    peak_x, peak_y = u_xy[-1]

    extra_css = f"""
    .eyebrow {{
      position: absolute;
      top: {90 if is_vert else 64}px;
      left: 0; right: 0;
      text-align: center;
      font-size: 24px;
      letter-spacing: 0.34em;
      color: rgba(237, 227, 209, 0.48);
    }}
    .chart-wrap {{
      position: absolute;
      top: {chart_top}px;
      left: 0; width: 100%; height: {chart_h}px;
    }}
    .hero {{
      position: absolute;
      top: {title_top}px;
      left: 0; right: 0;
      text-align: center;
      line-height: 1.24;
    }}
    .hero-line {{
      font-size: {title_size}px;
      font-weight: 900;
      letter-spacing: 0.04em;
      text-shadow: 0 12px 42px rgba(0, 0, 0, 0.8);
    }}
    .fan {{
      display: inline-block;
      color: #E5534B;
      font-size: {int(title_size * 1.14)}px;
      text-shadow: 0 0 46px rgba(229, 83, 75, 0.50), 0 10px 32px rgba(0,0,0,0.8);
      transform: translateY(4px);
    }}
    .sub {{
      position: absolute;
      top: {sub_top}px;
      left: 0; right: 0;
      text-align: center;
      font-size: 32px;
      letter-spacing: 0.14em;
      color: rgba(237, 227, 209, 0.56);
    }}
    .sub strong {{
      color: #D2AA5F;
      font-weight: 700;
    }}
    """

    body = f"""
    <div class="eyebrow mono">WARREN E. BUFFETT &nbsp;·&nbsp; 1930 — 2026</div>
    <div class="chart-wrap">
      <svg width="{w}" height="{chart_h}" viewBox="0 0 {w} {chart_h}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="peakGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#E5534B" stop-opacity="0.22"/>
            <stop offset="100%" stop-color="#E5534B" stop-opacity="0"/>
          </linearGradient>
          <filter id="lineGlow" x="-15%" y="-15%" width="130%" height="130%">
            <feGaussianBlur stdDeviation="6" result="b"/>
            <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <path d="{area_d}" fill="url(#peakGrad)"/>
        <line x1="{peak_x:.1f}" y1="{peak_y:.1f}" x2="{peak_x:.1f}" y2="{chart_h - 15}" stroke="rgba(237,227,209,0.22)" stroke-width="2" stroke-dasharray="6 8"/>
        <path d="{up_d}" fill="none" stroke="#E5534B" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" filter="url(#lineGlow)"/>
        <path d="{dn_d}" fill="none" stroke="#3DB07D" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 0" opacity="0.88" filter="url(#lineGlow)"/>
        <circle cx="{peak_x:.1f}" cy="{peak_y:.1f}" r="34" fill="rgba(210,170,95,0.20)"/>
        <circle cx="{peak_x:.1f}" cy="{peak_y:.1f}" r="14" fill="#FFF3D1" stroke="#D2AA5F" stroke-width="3.5" filter="url(#lineGlow)"/>
        <text x="{peak_x:.1f}" y="{peak_y - 44:.1f}" text-anchor="middle" fill="#D2AA5F" font-size="44" font-weight="900" font-family='"BF Serif","Songti SC",serif'>你</text>
        <text x="{peak_x + 36:.1f}" y="{peak_y + 12:.1f}" text-anchor="start" fill="rgba(237,227,209,0.78)" font-size="30" font-weight="700" font-family='"BF Sans","PingFang SC",sans-serif'>刚好，站在了山顶</text>
      </svg>
    </div>
    <div class="hero serif">
      <div class="hero-line">大多数人，</div>
      <div class="hero-line">正好做<span class="fan">反</span>了</div>
    </div>
    <div class="sub sans"><strong>巴菲特</strong> 留下的那句话：别人恐惧时，我贪婪</div>
    """
    return wrap_html("C_top_of_peak", w, h, extra_css, body)


def main() -> None:
    specs = [
        ("A_heartbeat_tribute", build_a),
        ("B_buy_american", build_b),
        ("C_top_of_peak", build_c),
    ]
    for name, builder in specs:
        for tag, (w, h) in [("3x4", (1200, 1600)), ("4x3", (1600, 1200))]:
            out = HERE / f"{name}_{tag}.html"
            out.write_text(builder(w, h), encoding="utf-8")
            print("wrote", out.name)


if __name__ == "__main__":
    main()
