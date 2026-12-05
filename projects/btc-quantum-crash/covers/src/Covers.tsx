import React from "react";
import { AbsoluteFill, Composition, Img, staticFile } from "remotion";
import { C, DISPLAY, SANS, MONO, FontLoader, CanvasLayer, noise1, mix } from "../../lib/core";
import { drawCoin } from "../../lib/coin";

// Covers for 《巴菲特刚走两天，比特币跌出天际》 — same palette / fonts / particle ₿ / stills as the film.
// A 主推: the −25% crash poster · B: the quantum lock · C: Buffett tribute contrast.
// Each is laid out for both 3:4 (1200×1600) and 4:3 (1600×1200).

type P = { w: number; h: number };
const portrait = (p: P) => p.h > p.w;

const Grain: React.FC<P> = ({ w, h }) => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <svg width={w} height={h} style={{ position: "absolute", inset: 0, opacity: 0.08, mixBlendMode: "screen" }}>
      <filter id="g">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={7} stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#g)" />
    </svg>
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 75% at 50% 45%, transparent 55%, rgba(0,0,0,0.7) 100%)" }} />
  </AbsoluteFill>
);

const Glow = (c: string, r = 40) => `0 0 ${r}px ${c}, 0 0 ${r * 2}px ${c}66`;
const Outline = "0 6px 0 rgba(0,0,0,0.65), 0 0 30px rgba(0,0,0,0.8)";

/** jagged crash line drawn into a canvas */
const crashLine = (ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, width = 10) => {
  const n = 160;
  ctx.save();
  ctx.lineWidth = width;
  ctx.lineJoin = "round";
  ctx.strokeStyle = C.red;
  ctx.shadowColor = C.red;
  ctx.shadowBlur = 40;
  ctx.beginPath();
  let lx = x0, ly = y0;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    lx = mix(x0, x1, u);
    ly = mix(y0, y1, Math.pow(u, 1.35)) + noise1(u * 20, 5) * 34 * (1 - u * 0.3) + noise1(u * 60, 9) * 12;
    if (i === 0) ctx.moveTo(lx, ly);
    else ctx.lineTo(lx, ly);
  }
  ctx.stroke();
  ctx.shadowBlur = 0;
  const g = ctx.createLinearGradient(0, Math.min(y0, y1), 0, y1 + 400);
  g.addColorStop(0, "rgba(255,46,63,0.32)");
  g.addColorStop(1, "rgba(255,46,63,0)");
  ctx.lineTo(lx, y1 + 600);
  ctx.lineTo(x0, y1 + 600);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.shadowColor = C.red;
  ctx.shadowBlur = 40;
  ctx.beginPath();
  ctx.arc(lx, ly, width * 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

const Chip: React.FC<{ children: React.ReactNode; color?: string; solid?: boolean; size?: number }> = ({ children, color = C.red, solid, size = 34 }) => (
  <span
    style={{
      display: "inline-block",
      padding: `${size * 0.3}px ${size * 0.6}px`,
      border: `3px solid ${color}`,
      background: solid ? color : "rgba(0,0,0,0.45)",
      color: solid ? "#000" : color,
      fontFamily: MONO,
      fontWeight: 800,
      fontSize: size,
      letterSpacing: size * 0.12,
      whiteSpace: "nowrap",
    }}
  >
    {children}
  </span>
);

// ─────────────────────────────────────────────────────────────── A · −25%
export const CoverA: React.FC<P> = (p) => {
  const { w, h } = p;
  const pt = portrait(p);
  return (
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <FontLoader />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 55% at ${pt ? 50 : 66}% ${pt ? 62 : 55}%, rgba(255,46,63,0.32), transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: "linear-gradient(rgba(244,242,238,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(244,242,238,0.06) 1px, transparent 1px)",
          backgroundSize: "100px 100px",
        }}
      />
      <CanvasLayer
        F={0}
        w={w}
        h={h}
        draw={(ctx) => {
          if (pt) {
            crashLine(ctx, 40, 790, w - 60, 1330, 12);
            drawCoin(ctx, { cx: 950, cy: 470, size: 165, rotY: 0.55, rotX: -0.3, rotZ: 0.35, glow: 1, crack: 0.55, dot: 3.2 });
          } else {
            crashLine(ctx, 760, 330, w - 50, 1000, 12);
            drawCoin(ctx, { cx: 1270, cy: 360, size: 190, rotY: 0.55, rotX: -0.3, rotZ: 0.35, glow: 1, crack: 0.55, dot: 3.2 });
          }
        }}
      />
      <div style={{ position: "absolute", left: 70, top: pt ? 80 : 80, right: pt ? 70 : 760 }}>
        <Chip solid>● 突发 · 12.02 → 12.04</Chip>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 104 : 96, color: C.ink, marginTop: 30, lineHeight: 1.1, textShadow: Outline }}>
          巴菲特刚走两天
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: pt ? 210 : 176, lineHeight: 1.02, marginTop: 6, textShadow: Outline }}>
          <span style={{ color: C.orange, textShadow: Glow(C.orange + "88", 30) }}>比特币</span>
          <br />
          <span style={{ color: C.red, textShadow: Glow(C.red, 34) }}>跌出天际</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: pt ? 40 : 60, top: pt ? 860 : 700 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 54 : 50, color: C.ink, letterSpacing: 6, marginLeft: 16 }}>两天 · 最深一度</div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 800,
            fontSize: pt ? 330 : 290,
            lineHeight: 1,
            color: C.red,
            letterSpacing: -14,
            textShadow: `-8px 0 0 rgba(63,231,255,0.55), 8px 0 0 rgba(255,46,63,0.6), ${Glow(C.red, 50)}`,
          }}
        >
          −25%<span style={{ fontSize: pt ? 170 : 150, verticalAlign: "top" }}>+</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, bottom: pt ? 90 : 70, display: "flex", gap: 20 }}>
        <Chip color={C.cyan} size={pt ? 36 : 32}>量子恐慌</Chip>
        <Chip color={C.red} size={pt ? 36 : 32}>36亿美元爆仓</Chip>
      </div>
      <Grain {...p} />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────── B · the quantum lock
const Lock: React.FC<{ s: number; x: number; y: number }> = ({ s, x, y }) => (
  <svg width={520 * s} height={640 * s} viewBox="-260 -360 520 640" style={{ position: "absolute", left: x - 260 * s, top: y - 360 * s, overflow: "visible" }}>
    <g style={{ filter: `drop-shadow(0 0 24px ${C.red}) drop-shadow(0 0 60px ${C.red})` }}>
      <path d="M -120 -40 L -120 -150 A 120 120 0 0 1 120 -150 L 120 -40" fill="none" stroke={C.red} strokeWidth={24} strokeLinecap="round" transform="translate(60 -95) rotate(28 120 -40)" />
      <rect x={-200} y={-40} width={400} height={300} rx={36} fill="rgba(5,5,6,0.55)" stroke={C.red} strokeWidth={12} />
    </g>
  </svg>
);

export const CoverB: React.FC<P> = (p) => {
  const { w, h } = p;
  const pt = portrait(p);
  const lx = pt ? w / 2 : 1150, ly = pt ? 860 : 640, ls = pt ? 1.05 : 0.95;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <FontLoader />
      <AbsoluteFill style={{ transform: pt ? "scale(1.05)" : "scale(1.0) translateX(260px)" }}>
        <Img src={staticFile("media/quantum.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", filter: "brightness(0.55) saturate(1.1)" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: pt
            ? "linear-gradient(180deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.35) 32%, rgba(0,0,0,0.25) 60%, rgba(0,0,0,0.95) 100%)"
            : "linear-gradient(90deg, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.75) 42%, rgba(0,0,0,0.15) 75%, rgba(0,0,0,0.6) 100%)",
        }}
      />
      <CanvasLayer F={0} w={w} h={h} draw={(ctx) => drawCoin(ctx, { cx: lx, cy: ly + 110 * ls, size: 120 * ls, rotY: 0.35, rotX: 0.1, glow: 1, crack: 0.7, dot: 2.8 })} />
      <Lock s={ls} x={lx} y={ly} />
      <div style={{ position: "absolute", left: 70, right: pt ? 70 : 700, top: pt ? 80 : 150 }}>
        <Chip color={C.cyan}>Q-DAY · 量子破解恐慌</Chip>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 96 : 92, color: C.ink, marginTop: 30, lineHeight: 1.12, textShadow: Outline }}>
          一把<span style={{ color: C.cyan, textShadow: Glow(C.cyan + "aa", 26) }}>量子锁</span>
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: pt ? 176 : 164, color: C.red, lineHeight: 1.05, textShadow: `${Outline}, ${Glow(C.red, 34)}` }}>
          吓崩币圈
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, right: pt ? 70 : 700, bottom: pt ? 100 : 150 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 64 : 58, color: C.ink, lineHeight: 1.25, textShadow: Outline }}>
          比特币两天跌超 <span style={{ fontFamily: MONO, fontWeight: 800, color: C.red, fontSize: pt ? 84 : 76 }}>25%</span>
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: pt ? 44 : 40, color: C.dim, marginTop: 10, textShadow: Outline }}>
          你的币，真会被偷走吗？
        </div>
      </div>
      <Grain {...p} />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────── C · Buffett tribute contrast
export const CoverC: React.FC<P> = (p) => {
  const { w, h } = p;
  const pt = portrait(p);
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <FontLoader />
      <AbsoluteFill style={{ transform: pt ? "scale(1.0) translateY(120px)" : "scale(1.0) translateX(330px)" }}>
        <Img src={staticFile("media/tribute.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: pt ? "50% 70%" : "50% 72%", filter: "brightness(0.72)" }} />
      </AbsoluteFill>
      <AbsoluteFill
        style={{
          background: pt
            ? "linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.85) 38%, rgba(0,0,0,0.1) 62%, rgba(0,0,0,0.5) 100%)"
            : "linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 45%, rgba(0,0,0,0.05) 78%)",
        }}
      />
      <div style={{ position: "absolute", left: 70, right: pt ? 70 : 720, top: pt ? 80 : 120 }}>
        <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.gold, letterSpacing: 8 }}>WARREN BUFFETT · 1930—2026</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 122 : 112, color: C.ink, lineHeight: 1.1, marginTop: 26, textShadow: Outline }}>
          巴菲特刚走
        </div>
        <div style={{ fontFamily: DISPLAY, fontSize: pt ? 166 : 150, lineHeight: 1.05, textShadow: Outline }}>
          <span style={{ color: C.orange, textShadow: Glow(C.orange + "88", 26) }}>比特币</span>
          <span style={{ color: C.red, textShadow: Glow(C.red, 34) }}>就崩了</span>
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 20, marginTop: 18 }}>
          <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: pt ? 120 : 108, color: C.red, letterSpacing: -6, textShadow: Glow(C.red, 30) }}>−25%</span>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 50 : 46, color: C.ink }}>只用了两天</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 70, right: pt ? 70 : 720, bottom: pt ? 90 : 110 }}>
        <div style={{ width: 90, height: 4, background: C.gold, marginBottom: 22 }} />
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: pt ? 58 : 52, color: C.gold, lineHeight: 1.3, textShadow: Outline }}>
          “看不懂的，永远别碰。”
        </div>
      </div>
      <Grain {...p} />
    </AbsoluteFill>
  );
};

const V = { w: 1200, h: 1600 };
const Hz = { w: 1600, h: 1200 };
export const CoversRoot: React.FC = () => (
  <>
    {([["A", CoverA], ["B", CoverB], ["C", CoverC]] as const).map(([k, Comp]) => (
      <React.Fragment key={k}>
        <Composition id={`Cover${k}-3x4`} component={() => <Comp {...V} />} durationInFrames={1} fps={30} width={V.w} height={V.h} />
        <Composition id={`Cover${k}-4x3`} component={() => <Comp {...Hz} />} durationInFrames={1} fps={30} width={Hz.w} height={Hz.h} />
      </React.Fragment>
    ))}
  </>
);
