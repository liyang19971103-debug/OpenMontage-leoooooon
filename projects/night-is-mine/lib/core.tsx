import React from "react";
import { AbsoluteFill, Easing, interpolate, random, staticFile, Img, useCurrentFrame } from "remotion";
import TL from "../timeline.json";
import { KICK, SNARE, TICK, HIT, ENERGY } from "./beatmap.gen";

// ─── palette: colour = meaning ────────────────────────────────────────────
//   ink / night blue  → the night (yours)
//   amber             → time that belongs to you
//   cold day white    → the day (owned by others)
//   stamp red         → someone else's claim
export const C = {
  ink: "#04060B",
  night: "#0A1224",
  nightHi: "#16233F",
  amber: "#FFB54A",
  amberHot: "#FFD08A",
  amberDim: "rgba(255,181,74,0.35)",
  day: "#E9ECEF",
  dayGrey: "#9AA3AD",
  red: "#E8412F",
  white: "#F4F1EA",
  mute: "rgba(244,241,234,0.55)",
};

export const SERIF = '"Noto Serif SC","Songti SC",serif';
export const SANS = '"Noto Sans SC","PingFang SC",sans-serif';
export const MONO = '"JetBrains Mono","SF Mono",Menlo,monospace';

export const FPS = TL.fps;
export const W = TL.width;
export const H = TL.height;
export const BEAT = TL.beat; // 20 frames
export const TOTAL = TL.total;
export const CUE = TL.cues as Record<string, number>;

export type Word = { w: string; s: number; e: number };
export type Line = { id: string; text: string; start: number; end: number; anchor_frame: number; words: Word[] };
export const LINES = TL.lines as Line[];
export const LINE = Object.fromEntries(LINES.map((l) => [l.id, l])) as Record<string, Line>;

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};
export const prog = (f: number, a: number, b: number, e = ease.out) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const at = (arr: number[], f: number) => (f >= 0 && f < arr.length ? arr[Math.floor(f)] : 0);
export const kick = (f: number) => at(KICK, f);
export const snare = (f: number) => at(SNARE, f);
export const tick = (f: number) => at(TICK, f);
export const hit = (f: number) => at(HIT, f);
export const energy = (f: number) => at(ENERGY, f);

// ─── film layers ──────────────────────────────────────────────────────────
/** Animated film grain (SVG turbulence, reseeded every frame). */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.11 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ mixBlendMode: "overlay", opacity, pointerEvents: "none" }}>
      <svg width={W} height={H}>
        <filter id={`g${f % 6}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter={`url(#g${f % 6})`} />
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.75 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** Warm light leak that blooms on musical hits. */
export const LightLeak: React.FC<{ amount: number; hue?: "amber" | "cold"; x?: number; y?: number }> = ({
  amount, hue = "amber", x = 82, y = 18,
}) => {
  if (amount <= 0.002) return null;
  const col = hue === "amber" ? "255,150,60" : "220,235,255";
  return (
    <AbsoluteFill
      style={{
        mixBlendMode: "screen",
        opacity: clamp(amount),
        background: `radial-gradient(circle at ${x}% ${y}%, rgba(${col},0.85) 0%, rgba(${col},0.25) 28%, rgba(${col},0) 60%)`,
      }}
    />
  );
};

export type Grade = "night" | "cold" | "warm" | "hollow";
const GRADE: Record<Grade, { filter: string; tint: string; blend: string }> = {
  night: { filter: "saturate(0.85) contrast(1.08) brightness(0.92)", tint: "rgba(20,40,90,0.35)", blend: "soft-light" },
  cold: { filter: "saturate(0.25) contrast(0.92) brightness(1.08)", tint: "rgba(200,215,230,0.35)", blend: "soft-light" },
  warm: { filter: "sepia(0.55) saturate(1.45) hue-rotate(-12deg) contrast(1.05) brightness(1.05)", tint: "rgba(255,140,50,0.30)", blend: "soft-light" },
  hollow: { filter: "saturate(0) contrast(1.15) brightness(0.7)", tint: "rgba(10,20,40,0.4)", blend: "multiply" },
};

/** A graded photographic plate with a slow push and beat breathing. */
export const Plate: React.FC<{
  src: string; from: number; dur: number; grade?: Grade; z0?: number; z1?: number; ox?: number; oy?: number;
  dx?: number; dy?: number; breath?: number; blur?: number; mixTo?: Grade; mix?: number;
}> = ({ src, from, dur, grade = "night", z0 = 1.06, z1 = 1.16, ox = 50, oy = 50, dx = 0, dy = 0, breath = 0.012, blur = 0, mixTo, mix = 0 }) => {
  const f = useCurrentFrame();
  const t = clamp((f - from) / dur);
  const z = lerp(z0, z1, ease.inOut(t)) * (1 + kick(f) * breath);
  const g = GRADE[grade];
  const layer = (gr: { filter: string; tint: string; blend: string }, op: number) => (
    <AbsoluteFill style={{ opacity: op }}>
      <AbsoluteFill
        style={{
          transform: `translate(${dx * t}px, ${dy * t}px) scale(${z})`,
          transformOrigin: `${ox}% ${oy}%`,
          filter: gr.filter + (blur ? ` blur(${blur}px)` : ""),
        }}
      >
        <Img src={staticFile(`img/${src}.jpg`)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: gr.tint, mixBlendMode: gr.blend as React.CSSProperties["mixBlendMode"] }} />
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ overflow: "hidden", background: C.ink }}>
      {layer(g, 1)}
      {mixTo && mix > 0 ? layer(GRADE[mixTo], clamp(mix)) : null}
    </AbsoluteFill>
  );
};

/** Floating dust motes catching the light. Deterministic. */
export const Dust: React.FC<{ n?: number; color?: string; opacity?: number; seed?: string }> = ({
  n = 40, color = "255,210,150", opacity = 0.6, seed = "d",
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: n }).map((_, i) => {
        const x0 = random(`${seed}x${i}`) * W;
        const y0 = random(`${seed}y${i}`) * H;
        const sp = 0.15 + random(`${seed}s${i}`) * 0.5;
        const r = 1 + random(`${seed}r${i}`) * 3.2;
        const x = (x0 + Math.sin(f / 40 + i) * 18 + f * sp * 0.3) % W;
        const y = (y0 - f * sp + H * 4) % H;
        const tw = 0.4 + 0.6 * Math.abs(Math.sin(f / 23 + i * 1.7));
        return (
          <div key={i} style={{
            position: "absolute", left: x, top: y, width: r * 2, height: r * 2, borderRadius: "50%",
            background: `rgba(${color},${opacity * tw})`, filter: r > 3 ? "blur(1.5px)" : undefined,
          }} />
        );
      })}
    </AbsoluteFill>
  );
};

/** Visible window for an element: fade/scale in at a, out at b. */
export const win = (f: number, a: number, b: number, inF = 8, outF = 8) =>
  Math.min(prog(f, a, a + inF), 1 - prog(f, b - outF, b, ease.in));
