import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { C, FPS, GOLD_GRAD, H, W } from "./timeline";
import { KICK, HAT } from "./beatmap";
import { BRUSH, SERIF, SANS } from "./fonts";

// ---------- time helpers ----------
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lin = (f: number, a: number, b: number, from = 0, to = 1, ease?: (t: number) => number) =>
  interpolate(f, [a, b], [from, to], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: ease });
export const eOut = Easing.bezier(0.16, 1, 0.3, 1);
export const eIn = Easing.bezier(0.7, 0, 0.84, 0);
export const eIO = Easing.bezier(0.65, 0, 0.35, 1);
/** spring anchored at frame `at` (0 before). */
export const spr = (f: number, at: number, cfg: { damping?: number; stiffness?: number; mass?: number } = {}) =>
  f < at ? 0 : spring({ frame: f - at, fps: FPS, config: { damping: 14, stiffness: 170, mass: 0.9, ...cfg } });
export const kickAt = (absF: number) => KICK[Math.max(0, Math.min(KICK.length - 1, Math.round(absF)))] ?? 0;
export const hatAt = (absF: number) => HAT[Math.max(0, Math.min(HAT.length - 1, Math.round(absF)))] ?? 0;
/** deterministic pseudo random */
export const rnd = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// ---------- grading for every photo / clip (keeps generated + stock in one look) ----------
export const GRADE = "contrast(1.08) saturate(1.08) sepia(0.12) brightness(0.92)";

export const Photo: React.FC<{
  src: string; f: number; dur: number; zoom?: [number, number]; pan?: [number, number, number, number];
  style?: React.CSSProperties; grade?: string; fit?: "cover" | "contain";
}> = ({ src, f, dur, zoom = [1.06, 1.16], pan = [0, 0, 0, 0], style, grade = GRADE, fit = "cover" }) => {
  const t = clamp(f / Math.max(1, dur));
  const s = zoom[0] + (zoom[1] - zoom[0]) * eIO(t);
  const x = pan[0] + (pan[2] - pan[0]) * eIO(t);
  const y = pan[1] + (pan[3] - pan[1]) * eIO(t);
  return (
    <Img
      src={staticFile(src)}
      style={{
        position: "absolute", width: "100%", height: "100%", objectFit: fit,
        transform: `translate(${x}px, ${y}px) scale(${s})`, filter: grade, ...style,
      }}
    />
  );
};

export const Clip: React.FC<{ src: string; style?: React.CSSProperties; rate?: number; grade?: string; startFrom?: number }> = ({
  src, style, rate = 1, grade = GRADE, startFrom = 0,
}) => (
  <OffthreadVideo
    src={staticFile(src)} muted playbackRate={rate} startFrom={startFrom}
    style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", filter: grade, ...style }}
  />
);

// ---------- type ----------
export const GoldText: React.FC<{
  children: React.ReactNode; size: number; font?: string; sheen?: number; style?: React.CSSProperties; glow?: number;
}> = ({ children, size, font = SERIF, sheen = -1, style, glow = 0.35 }) => {
  // sheen: 0..1 position of a light ribbon sweeping across (Light Ribbon Word technique)
  const sx = -40 + sheen * 180;
  const bg =
    sheen >= 0
      ? `linear-gradient(105deg, transparent ${sx - 12}%, rgba(255,250,235,0.95) ${sx}%, transparent ${sx + 12}%), ${GOLD_GRAD}`
      : GOLD_GRAD;
  return (
    <div
      style={{
        fontFamily: font, fontSize: size, lineHeight: 1.08, backgroundImage: bg, WebkitBackgroundClip: "text",
        backgroundClip: "text", color: "transparent", filter: `drop-shadow(0 0 ${size * 0.12}px rgba(227,184,103,${glow}))`,
        whiteSpace: "pre", ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Calligraphy-style reveal: a feathered mask sweeps in direction (水墨书法标题卡 · 遮罩渐显). */
export const BrushReveal: React.FC<{ p: number; dir?: "x" | "y"; children: React.ReactNode; style?: React.CSSProperties }> = ({
  p, dir = "x", children, style,
}) => {
  const pos = -20 + clamp(p) * 140;
  const g = `linear-gradient(${dir === "x" ? "90deg" : "180deg"}, #000 ${pos - 18}%, transparent ${pos}%)`;
  return <div style={{ WebkitMaskImage: g, maskImage: g, ...style }}>{children}</div>;
};

/** Cinnabar seal (随形印章). Rough edge via SVG turbulence; stamps in with overshoot. */
export const Seal: React.FC<{ text: string; size?: number; f: number; at: number; vertical?: boolean; rot?: number; style?: React.CSSProperties; id: string }> = ({
  text, size = 150, f, at, vertical = true, rot = -6, style, id,
}) => {
  if (f < at - 1) return null;
  const s = spr(f, at, { damping: 11, stiffness: 260 });
  const scale = 1.9 - 0.9 * s;
  const op = clamp((f - at + 1) / 3);
  const chars = text.split("");
  const n = chars.length;
  const cols = vertical && n > 2 ? Math.ceil(n / 2) : 1;
  return (
    <div style={{ position: "absolute", width: size, height: size, transform: `scale(${scale}) rotate(${rot}deg)`, opacity: op, ...style }}>
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`rough-${id}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={7} />
            <feDisplacementMap in="SourceGraphic" scale="5" />
          </filter>
        </defs>
        <rect x="5" y="5" width="90" height="90" rx="7" fill={C.cinnabar} filter={`url(#rough-${id})`} />
        <rect x="11" y="11" width="78" height="78" rx="4" fill="none" stroke={C.paper} strokeWidth="2.2" opacity="0.9" filter={`url(#rough-${id})`} />
      </svg>
      <div
        style={{
          position: "absolute", inset: size * 0.14, display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridAutoFlow: vertical ? "column" : "row", gridTemplateRows: vertical && n > 1 ? `repeat(${Math.min(2, n)}, 1fr)` : undefined,
          direction: "rtl", alignItems: "center", justifyItems: "center", fontFamily: BRUSH, color: C.paper,
          fontSize: n <= 1 ? size * 0.62 : n <= 2 ? size * 0.36 : size * 0.3, lineHeight: 1,
        }}
      >
        {chars.map((c, i) => <span key={i}>{c}</span>)}
      </div>
    </div>
  );
};

/** Gold spark burst (firework / 粒子). Deterministic. */
export const Burst: React.FC<{ f: number; at: number; x: number; y: number; n?: number; power?: number; seed?: number; color?: string; life?: number }> = ({
  f, at, x, y, n = 90, power = 520, seed = 1, color = C.goldHi, life = 42,
}) => {
  const t = f - at;
  if (t < 0 || t > life) return null;
  const p = t / life;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen" }}>
      {Array.from({ length: n }).map((_, i) => {
        const a = rnd(i * 3.1 + seed) * Math.PI * 2;
        const sp = (0.35 + rnd(i * 7.7 + seed) * 0.65) * power;
        const d = sp * (1 - Math.pow(1 - p, 2.4));
        const px = x + Math.cos(a) * d;
        const py = y + Math.sin(a) * d + 260 * p * p;
        const r = (1.5 + rnd(i + seed * 9) * 3.5) * (1 - p * 0.7);
        return <circle key={i} cx={px} cy={py} r={r} fill={i % 7 === 0 ? C.cinnabarHi : color} opacity={(1 - p) * (0.6 + 0.4 * rnd(i + t))} />;
      })}
    </svg>
  );
};

/** Slow ambient gold dust drifting up. */
export const Dust: React.FC<{ f: number; n?: number; seed?: number; opacity?: number }> = ({ f, n = 60, seed = 3, opacity = 0.7 }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", opacity }}>
    {Array.from({ length: n }).map((_, i) => {
      const x0 = rnd(i * 1.3 + seed) * W;
      const sp = 0.6 + rnd(i * 2.9 + seed) * 1.8;
      const y = (((rnd(i * 5.1 + seed) * H - f * sp * 2.2) % H) + H) % H;
      const x = x0 + Math.sin((f + i * 30) / 40) * 14;
      const r = 1 + rnd(i * 8.3) * 2.6;
      return <circle key={i} cx={x} cy={y} r={r} fill={C.goldHi} opacity={0.25 + 0.6 * rnd(i * 4.4)} />;
    })}
  </svg>
);

// ---------- frame-level finishing ----------
export const Grain: React.FC<{ f: number; opacity?: number }> = ({ f, opacity = 0.11 }) => (
  <AbsoluteFill style={{ backgroundImage: `url(${staticFile(`grain_${f % 4}.png`)})`, backgroundSize: "512px 512px", opacity, mixBlendMode: "overlay", pointerEvents: "none" }} />
);
export const Vignette: React.FC<{ k?: number }> = ({ k = 0.75 }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 62% at 50% 46%, transparent 45%, rgba(5,3,2,${k}) 100%)`, pointerEvents: "none" }} />
);
export const Flash: React.FC<{ f: number; at: number; len?: number; k?: number; color?: string }> = ({ f, at, len = 8, k = 0.7, color = "#fff4dc" }) => {
  const t = f - at;
  if (t < 0 || t > len) return null;
  return <AbsoluteFill style={{ background: color, opacity: k * Math.pow(1 - t / len, 2), mixBlendMode: "screen" }} />;
};

/** Small editorial label (letter-spaced) */
export const Kicker: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; color?: string }> = ({ children, style, color = C.gold }) => (
  <div style={{ fontFamily: SANS, fontWeight: 400, fontSize: 30, letterSpacing: "0.42em", color, whiteSpace: "pre", ...style }}>{children}</div>
);

/** Thin gold rule that draws itself */
export const Rule: React.FC<{ p: number; w?: number; style?: React.CSSProperties }> = ({ p, w = 360, style }) => (
  <div style={{ width: w * clamp(p), height: 2, background: `linear-gradient(90deg, transparent, ${C.gold}, transparent)`, ...style }} />
);

export const Center: React.FC<{ children: React.ReactNode; y: number; style?: React.CSSProperties }> = ({ children, y, style }) => (
  <div style={{ position: "absolute", left: 0, width: W, top: y, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);
