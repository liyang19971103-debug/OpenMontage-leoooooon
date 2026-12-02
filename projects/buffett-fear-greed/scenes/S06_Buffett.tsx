import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SERIF, SANS, MONO, W, H, b, pb, prog, ease, kickPulse, CanvasLayer, Marker, Backdrop, Mono, Slam, Rise, noise1, clamp, mix, wb, BEAT_F, seeded, dot, lerpColor, designF } from "../lib/core";

const N = 150;
const STREAM = Array.from({ length: N }, (_, i) => ({
  x0: seeded(`sx${i}`) * (W + 200),
  y: 230 + seeded(`sy${i}`) * 620,
  v: 2.2 + seeded(`sv${i}`) * 2.2,
  r: 4 + seeded(`sr${i}`) * 4,
}));

/** the crowd as a stream; it runs right (70–75), then flees left (2008), then keeps fleeing behind the column */
const crowdDraw = (ctx: CanvasRenderingContext2D, F: number, gx: number, gy: number, alpha: number) => {
  const Fb = F / BEAT_F;
  const t0 = b(70);
  const flip = b(75);
  for (let i = 0; i < N; i++) {
    const s = STREAM[i];
    let x: number;
    if (F < flip) x = s.x0 + s.v * (F - t0);
    else x = s.x0 + s.v * (flip - t0) - s.v * 2.4 * (F - flip);
    x = (((x % (W + 200)) + W + 200) % (W + 200)) - 100;
    let y = s.y + 8 * noise1(F / 9 + i, i);
    // part around the gold dot
    const dx = x - gx, dy = y - gy;
    if (Math.abs(dx) < 160 && Math.abs(dy) < 110) {
      const push = (110 - Math.abs(dy)) * (1 - Math.abs(dx) / 160);
      y += Math.sign(dy || 1) * push;
    }
    const fear = pb(F, 75, 76);
    const col = lerpColor("#EDE3D1", "#3DB07D", fear * 0.8);
    dot(ctx, x, y, s.r, col, 0, (0.38 + 0.2 * fear) * alpha);
    if (F >= flip) {
      // motion streaks while fleeing
      ctx.save();
      ctx.globalAlpha = 0.12 * alpha;
      ctx.strokeStyle = col;
      ctx.lineWidth = s.r;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + s.v * 7, y);
      ctx.stroke();
      ctx.restore();
    }
  }
};

const HEADLINES = [
  { beat: 76.5, text: "雷曼兄弟破产", x: 250, y: 250, rot: -4 },
  { beat: 77.5, text: "全球股市暴跌", x: 1180, y: 300, rot: 3 },
  { beat: 78.5, text: "恐慌蔓延", x: 360, y: 640, rot: -2 },
];

const Paper: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div
    style={{
      position: "absolute",
      background: C.paper,
      color: C.paperInk,
      boxShadow: "0 30px 60px rgba(0,0,0,0.55)",
      backgroundImage: "radial-gradient(rgba(34,27,19,0.10) 1px, transparent 1.2px)",
      backgroundSize: "5px 5px",
      ...style,
    }}
  >
    {children}
  </div>
);

export const S06Buffett: React.FC<{ at: number }> = ({ at }) => {
  const F = designF(useCurrentFrame() + at);
  const Fb = F / BEAT_F;

  // ── gold dot position over the scene
  let gx = 1560, gy = 540;
  if (Fb < 75) gx = mix(1560, 900, ease.inOut(clamp((Fb - 70.4) / 4.4)));
  else if (Fb < 81) gx = 900 + (Fb - 75) * 30; // stands its ground, inching forward
  else {
    gx = mix(1080, 1380, ease.inOut(clamp((Fb - 81) / 5)));
    gy = 760;
  }
  const crowdAlpha = Fb < 81 ? pb(F, 70, 70.6) : 0.5 * (1 - pb(F, 85.6, 86.2));

  // ── 2008 block
  const y08 = Math.min(pb(F, 75, 75.5), 1 - pb(F, 80.6, 81.2, ease.in));
  const crash = pb(F, 75, 76.6, ease.in);
  const drawCrash = (ctx: CanvasRenderingContext2D) => {
    if (y08 <= 0) return;
    ctx.save();
    ctx.globalAlpha = y08;
    ctx.strokeStyle = C.green;
    ctx.shadowColor = C.green;
    ctx.shadowBlur = 16;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.beginPath();
    const n = 60;
    for (let k = 0; k <= n * crash; k++) {
      const p = k / n;
      const x = 160 + p * 1600;
      const y = 230 + Math.pow(p, 1.6) * 640 + 34 * noise1(p * 22, 3) * (0.4 + p);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };

  // ── newspaper column
  const col = Math.min(pb(F, 81, 81.8, ease.out), 1 - pb(F, 85.7, 86.3, ease.in));
  const buyAt = wb("C2", "我在买入");

  // ── cash counter
  const cashIn = pb(F, 86, 86.8);
  const cAt = wb("C3", "三千");
  const count = Math.round(3000 * ease.out(pb(F, cAt, cAt + 1.8, (t) => t)));
  const plus = pb(F, cAt + 1.8, cAt + 2.3, ease.back);
  const hotAt = wb("C3", "热闹");
  const drawHot = (ctx: CanvasRenderingContext2D) => {
    if (cashIn <= 0) return;
    // the market, partying: a hot, jagged climb
    const p = pb(F, 86, 93.5, (t) => t);
    ctx.save();
    ctx.globalAlpha = cashIn;
    ctx.strokeStyle = C.red;
    ctx.shadowColor = C.red;
    ctx.shadowBlur = 14;
    ctx.lineWidth = 4;
    ctx.beginPath();
    const n = 90;
    for (let k = 0; k <= n * (0.25 + 0.75 * p); k++) {
      const q = k / n;
      const x = 170 + q * 700;
      const y = 820 - q * 430 - 48 * noise1(q * 30 + 4, 9) * (0.5 + q);
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
    // party dots bouncing to the kick
    const kp = kickPulse(F);
    for (let i = 0; i < 26; i++) {
      const x = 190 + seeded(`px${i}`) * 660;
      const base = 860 - seeded(`py${i}`) * 80;
      const jump = Math.abs(Math.sin(F / (5 + seeded(`pv${i}`) * 4) + i)) * 40 + kp * 20;
      dot(ctx, x, base - jump, 5 + seeded(`pr${i}`) * 3, C.red, 8, 0.7 * cashIn);
    }
  };

  return (
    <AbsoluteFill>
      <Backdrop F={F} glow={Fb >= 75 && Fb < 81 ? "rgba(61,176,125,0.07)" : "rgba(210,170,95,0.10)"} />
      {/* 2008 watermark */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 250, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontSize: 400, color: "rgba(210,170,95,0.10)", letterSpacing: 30, opacity: y08, transform: `scale(${1.1 - 0.1 * y08})` }}>
        2008
      </div>
      <CanvasLayer F={F} draw={(ctx) => { drawCrash(ctx); crowdDraw(ctx, F, gx, gy, crowdAlpha); drawHot(ctx); }} />
      {/* headlines */}
      {HEADLINES.map((h, i) => {
        const p = pb(F, h.beat - 0.12, h.beat + 0.25, ease.out);
        const out = pb(F, 80.6, 81.2, ease.in);
        if (p <= 0 || out >= 1) return null;
        return (
          <Paper key={i} style={{ left: h.x, top: h.y, padding: "18px 34px 20px", transform: `rotate(${h.rot}deg) scale(${1.6 - 0.6 * p})`, opacity: p * (1 - out) }}>
            <div style={{ fontFamily: MONO, fontSize: 18, letterSpacing: 4, opacity: 0.6 }}>头条 · 2008</div>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 62, letterSpacing: 4 }}>{h.text}</div>
          </Paper>
        );
      })}

      {/* Buffett's column, Oct 2008 */}
      {col > 0 && (
        <Paper style={{ left: 300, top: 170, width: 640, height: 690, padding: "40px 52px", boxSizing: "border-box", transform: `translateY(${(1 - col) * 220}px) rotate(-2deg)`, opacity: col }}>
          <div style={{ fontFamily: MONO, fontSize: 20, letterSpacing: 8, display: "flex", justifyContent: "space-between" }}>
            <span>OPINION</span>
            <span>OCT. 2008</span>
          </div>
          <div style={{ height: 3, background: C.paperInk, margin: "14px 0 26px" }} />
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 82, lineHeight: 1.05 }}>Buy American.</div>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 82, lineHeight: 1.1, background: `linear-gradient(transparent 62%, rgba(210,170,95,${0.75 * pb(F, buyAt, buyAt + 0.5)}) 62%)`, display: "inline" }}>I Am.</div>
          <div style={{ fontFamily: MONO, fontSize: 19, letterSpacing: 3, margin: "26px 0 22px", opacity: 0.75 }}>By WARREN E. BUFFETT</div>
          {Array.from({ length: 9 }).map((_, k) => (
            <div key={k} style={{ height: 9, background: "rgba(34,27,19,0.22)", margin: "12px 0", width: `${k === 8 ? 55 : 92 - (k % 3) * 6}%` }} />
          ))}
        </Paper>
      )}
      {col > 0 && (
        <div style={{ position: "absolute", left: 1040, width: 760, top: 330, textAlign: "center", opacity: 1 - pb(F, 85.7, 86.3, ease.in) }}>
          <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 128, letterSpacing: 10 }}>
            <Slam text="我在买入。" F={F} beat={buyAt} color={C.gold} />
          </div>
          <Mono style={{ marginTop: 18, opacity: pb(F, buyAt + 0.8, buyAt + 1.6) }}>—— 巴菲特 · 2008年10月 · 报纸专栏</Mono>
        </div>
      )}

      {/* cash pile, while the market parties */}
      {cashIn > 0 && (
        <>
          <Mono style={{ position: "absolute", left: 170, top: 250, color: C.red, opacity: pb(F, hotAt, hotAt + 0.6) }}>市 场 · 最 热 闹 的 时 候</Mono>
          <div style={{ position: "absolute", left: 1010, width: 760, top: 250, textAlign: "center", opacity: pb(F, cAt - 0.5, cAt) }}>
            <Mono style={{ color: C.gold }}>伯 克 希 尔 · 现 金 储 备</Mono>
            <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 168, color: C.gold, letterSpacing: 4, marginTop: 10, fontVariantNumeric: "tabular-nums", textShadow: `0 0 ${20 + 30 * plus}px rgba(210,170,95,0.35)` }}>
              {count.toLocaleString("en-US")}
              <span style={{ display: "inline-block", transform: `scale(${plus})`, opacity: plus }}>+</span>
            </div>
            <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: C.ink, letterSpacing: 10, opacity: pb(F, cAt + 0.3, cAt + 1) }}>亿美元</div>
          </div>
          {/* calm, flat line — he just sits */}
          <div style={{ position: "absolute", left: 1090, top: 760, width: 600 * pb(F, 86.4, 88, ease.inOut), height: 2, background: C.goldDim }} />
        </>
      )}
      <Marker
        x={gx}
        y={gy - (Fb >= 81 ? 0 : 0)}
        label="巴菲特"
        F={Fb >= 86 ? -1000 : F}
        r={15}
        labelSize={36}
        alpha={pb(F, 70.3, 71) * (Fb >= 81 && Fb < 86 ? 0.85 : 1)}
        labelBelow={Fb >= 81}
      />
    </AbsoluteFill>
  );
};
