import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, Easing } from "remotion";
import { BEATS, TIMELINE } from "./data.gen";

// ─── palette: cyan = autonomic system (calm, owns the body)
//              red  = conscious override (the "you" that meddles)
//              amber = overtime / warning
export const C = {
  void: "#03050A",
  ink: "#070B14",
  cyan: "#39F3FF",
  cyanDim: "rgba(57,243,255,0.35)",
  cyanFaint: "rgba(57,243,255,0.08)",
  red: "#FF2D55",
  redDim: "rgba(255,45,85,0.35)",
  amber: "#FFB020",
  white: "#EAF6FF",
  grey: "rgba(234,246,255,0.55)",
};

export const SANS =
  '"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei","WenQuanYi Zen Hei",sans-serif';
export const MONO =
  '"SF Mono","JetBrains Mono",Menlo,Monaco,"DejaVu Sans Mono","WenQuanYi Zen Hei Mono",monospace';

export const FPS = TIMELINE.fps;
export const W = TIMELINE.width;
export const H = TIMELINE.height;
export const BEAT_F = (60 / TIMELINE.bpm) * FPS; // 15 frames
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};
/** 0→1 over [a,b] frames with easing */
export const prog = (f: number, a: number, b: number, e = ease.out) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

// ─── beat-reactive envelopes (absolute frame) ────────────────────────────
const decayFrom = (f: number, times: readonly { t: number; s?: number }[], tauF: number) => {
  let v = 0;
  for (const k of times) {
    const kf = k.t * FPS;
    if (kf > f) break;
    const d = f - kf;
    if (d < tauF * 6) v = Math.max(v, (k.s ?? 1) * Math.exp(-d / tauF));
  }
  return v;
};
export const kickPulse = (f: number) => decayFrom(f, BEATS.kick, 3.2);
export const snarePulse = (f: number) => decayFrom(f, BEATS.snare, 3);
export const heartPulse = (f: number) => {
  // lub (t) + dub (t+0.24s)
  const lub = decayFrom(f, BEATS.heart, 4);
  const dub = decayFrom(f, BEATS.heart.map((h) => ({ t: h.t + 0.24, s: h.s * 0.65 })), 4);
  return Math.max(lub, dub);
};
export const accentPulse = (f: number, type?: string) =>
  decayFrom(
    f,
    BEATS.accent.filter((a) => !type || a.type === type).map((a) => ({ t: a.t, s: 1 })),
    5,
  );

// ─── canvas layer: deterministic per-frame drawing ───────────────────────
export const CanvasLayer: React.FC<{
  draw: (ctx: CanvasRenderingContext2D, f: number) => void;
  style?: React.CSSProperties;
  width?: number;
  height?: number;
}> = ({ draw, style, width = W, height = H }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const f = useCurrentFrame();
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    draw(ctx, f);
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width, height, ...style }} />;
};

// ─── scramble/decrypt text (deterministic) ───────────────────────────────
const GLYPHS = "01░▒▓█<>/\\#$%&*+=?ΣΔΨΩ睡醒控制系统权限神经";
export const scramble = (text: string, p: number, seed: string) => {
  const chars = [...text];
  return chars
    .map((ch, i) => {
      const reveal = (i + 1) / chars.length;
      if (p >= reveal || ch === " ") return ch;
      if (p < reveal - 0.35) return " ";
      const r = random(`${seed}-${i}-${Math.floor(p * 40)}`);
      return GLYPHS[Math.floor(r * GLYPHS.length)];
    })
    .join("");
};

// ─── RGB-split glitch text ───────────────────────────────────────────────
export const GlitchText: React.FC<{
  children: string;
  amount: number; // 0..1
  seed: string;
  style?: React.CSSProperties;
  color?: string;
}> = ({ children, amount, seed, style, color = C.white }) => {
  const f = useCurrentFrame();
  const r = (k: string) => random(`${seed}-${k}-${Math.floor(f / 2)}`) - 0.5;
  const dx = amount * 26 * r("x");
  const dy = amount * 6 * r("y");
  const slice = amount > 0.05 ? Math.abs(r("s")) * 2 : 0;
  const clipTop = 30 + 40 * r("c");
  const base: React.CSSProperties = { position: "absolute", inset: 0, whiteSpace: "pre", ...style };
  return (
    <div style={{ position: "relative", ...style, color: "transparent" }}>
      {children}
      <div style={{ ...base, color: C.red, transform: `translate(${-dx}px, ${dy}px)`, mixBlendMode: "screen", opacity: amount > 0 ? 0.9 : 0 }}>{children}</div>
      <div style={{ ...base, color: C.cyan, transform: `translate(${dx}px, ${-dy}px)`, mixBlendMode: "screen", opacity: amount > 0 ? 0.9 : 0 }}>{children}</div>
      <div style={{ ...base, color }}>{children}</div>
      {slice > 0.3 && (
        <div
          style={{
            ...base,
            color,
            clipPath: `inset(${clipTop}% 0 ${100 - clipTop - 12}% 0)`,
            transform: `translateX(${amount * 60 * r("k")}px)`,
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};

// ─── HUD corner brackets ─────────────────────────────────────────────────
export const Brackets: React.FC<{ x: number; y: number; w: number; h: number; color?: string; len?: number; p?: number; thick?: number }> = ({
  x, y, w, h, color = C.cyan, len = 46, p = 1, thick = 3,
}) => {
  const l = len * p;
  const s: React.CSSProperties = { position: "absolute", borderColor: color, borderStyle: "solid", width: l, height: l, opacity: p };
  return (
    <>
      <div style={{ ...s, left: x, top: y, borderWidth: `${thick}px 0 0 ${thick}px` }} />
      <div style={{ ...s, left: x + w - l, top: y, borderWidth: `${thick}px ${thick}px 0 0` }} />
      <div style={{ ...s, left: x, top: y + h - l, borderWidth: `0 0 ${thick}px ${thick}px` }} />
      <div style={{ ...s, left: x + w - l, top: y + h - l, borderWidth: `0 ${thick}px ${thick}px 0` }} />
    </>
  );
};

// ─── char-by-char kinetic reveal ─────────────────────────────────────────
export const KineticLine: React.FC<{
  text: string;
  start: number; // local frame
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
  from?: "down" | "up" | "scale";
  colorFor?: (i: number, ch: string) => string | undefined;
}> = ({ text, start, stagger = 2, dur = 10, style, from = "down", colorFor }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", whiteSpace: "pre", ...style }}>
      {[...text].map((ch, i) => {
        const p = prog(f, start + i * stagger, start + i * stagger + dur, ease.out);
        const t =
          from === "scale"
            ? `scale(${1.8 - 0.8 * p})`
            : `translateY(${(from === "down" ? -1 : 1) * (1 - p) * 60}px)`;
        return (
          <span key={i} style={{ display: "inline-block", opacity: p, transform: t, filter: `blur(${(1 - p) * 8}px)`, color: colorFor?.(i, ch) }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** Mono label */
export const Mono: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: 2, color: C.cyan, whiteSpace: "pre", ...style }}>{children}</div>
);

// ─── global film overlays: scanlines, grain, vignette ────────────────────
export const Overlays: React.FC<{ tint?: string }> = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(random(`grain-${f}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 2px, transparent 2px, transparent 5px)",
          mixBlendMode: "multiply",
        }}
      />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Faint blueprint grid background */
export const Grid: React.FC<{ color?: string; size?: number; offsetY?: number; opacity?: number }> = ({
  color = C.cyanFaint, size = 90, offsetY = 0, opacity = 1,
}) => (
  <AbsoluteFill
    style={{
      opacity,
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
      backgroundPosition: `${(W % size) / 2}px ${offsetY}px`,
    }}
  />
);

export const seeded = (k: string | number) => random(`ip-${k}`);
