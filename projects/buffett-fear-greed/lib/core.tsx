import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, Easing, staticFile, delayRender, continueRender } from "remotion";
import { BEATS, TIMELINE } from "./data.gen";

// ─── palette (from 素材库 reference:firewater-dark-line-style — near-black warm brown,
//     warm-white line, old gold for "what to read now") + the Chinese market convention:
//     red = 涨 = greed, green = 跌 = fear. Gold = Buffett / calm judgement.
export const C = {
  bg: "#0C0A08",
  bg2: "#17120D",
  ink: "#EDE3D1",
  dim: "rgba(237,227,209,0.55)",
  faint: "rgba(237,227,209,0.14)",
  ghost: "rgba(237,227,209,0.06)",
  gold: "#D2AA5F",
  goldDim: "rgba(210,170,95,0.35)",
  red: "#E5534B",
  redDim: "rgba(229,83,75,0.3)",
  green: "#3DB07D",
  greenDim: "rgba(61,176,125,0.3)",
  paper: "#E8DEC9",
  paperInk: "#221B13",
};

export const SERIF = '"BF Serif","Noto Serif CJK SC","Songti SC","STSong",serif';
export const SANS = '"BF Sans","Noto Sans CJK SC","PingFang SC","Microsoft YaHei",sans-serif';
export const MONO = '"BF Mono","Noto Sans Mono CJK SC",Menlo,monospace';

// ─── bundled, subsetted fonts (tools/make_fonts.py) so every machine renders identically
const FONT_FILES: [string, string, string][] = [
  ["BF Serif", "fonts/serif-900.woff2", "900"],
  ["BF Serif", "fonts/serif-700.woff2", "700"],
  ["BF Serif", "fonts/serif-500.woff2", "500"],
  ["BF Sans", "fonts/sans-700.woff2", "700"],
  ["BF Sans", "fonts/sans-500.woff2", "500"],
  ["BF Mono", "fonts/mono-400.woff2", "400"],
];
/**
 * Loads the bundled fonts INSIDE the React tree (never at module scope: a module-level
 * delayRender() in Remotion 4 is created per tab/evaluation and can be left uncleared,
 * which times out long renders). Declared via CSS @font-face, then explicitly awaited;
 * a fallback timer always releases the render so a slow font can never hang it.
 */
export const FontLoader: React.FC = () => {
  const [handle] = useState(() => delayRender("bundled fonts", { timeoutInMilliseconds: 60000 }));
  useEffect(() => {
    let done = false;
    const release = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    const fallback = setTimeout(release, 12000);
    const loads = FONT_FILES.map(([fam, , weight]) => (document as any).fonts.load(`${weight} 40px "${fam}"`, "别人贪婪时我恐惧Aa1"));
    Promise.all(loads)
      .catch((e: unknown) => console.warn("font load failed, falling back to system fonts", e))
      .finally(() => {
        clearTimeout(fallback);
        release();
      });
    return () => {
      clearTimeout(fallback);
      release();
    };
  }, [handle]);
  const css = FONT_FILES.map(
    ([fam, file, weight]) =>
      `@font-face{font-family:"${fam}";src:url("${staticFile(file)}") format("woff2");font-weight:${weight};font-style:normal;font-display:block;}`,
  ).join("\n");
  return <style>{css}</style>;
};

export const FPS = TIMELINE.fps;
export const W = TIMELINE.width;
export const H = TIMELINE.height;
export const BEAT_F = (60 / TIMELINE.bpm) * FPS; // ≈ 18.95 frames
/** absolute frame of a beat */
export const b = (beat: number) => beat * BEAT_F;
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (x: number, a = 0, z = 1) => Math.max(a, Math.min(z, x));
export const mix = (a: number, z: number, p: number) => a + (z - a) * p;
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
};
/** 0→1 over absolute frames [a, z] */
export const prog = (f: number, a: number, z: number, e: (t: number) => number = ease.out) =>
  interpolate(f, [a, z], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
/** 0→1 over beats [a, z] */
export const pb = (f: number, a: number, z: number, e: (t: number) => number = ease.out) => prog(f, b(a), b(z), e);
/** in over [a, a+inDur] beats, out over [z-outDur, z] beats */
export const window_ = (f: number, a: number, z: number, inDur = 0.5, outDur = 0.5) =>
  Math.min(pb(f, a, a + inDur), 1 - pb(f, z - outDur, z, ease.in));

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
// ─── time warp: scenes after the opening are choreographed in DESIGN beats and
//     played faster (timeline.warp). Scenes work in design frames (designF), all
//     audio-locked envelopes convert back to real frames.
const WARP = (TIMELINE as any).warp ?? { design0: 1e9, real0: 1e9, speed: 1 };
export const toDesignBeat = (r: number) => (r < WARP.real0 ? r : WARP.design0 + (r - WARP.real0) * WARP.speed);
export const toRealBeat = (d: number) => (d < WARP.design0 ? Math.min(d, WARP.real0) : WARP.real0 + (d - WARP.design0) / WARP.speed);
/** real (composition) frame → design frame used by the scenes */
export const designF = (realF: number) => toDesignBeat(realF / BEAT_F) * BEAT_F;
const realF = (designFrame: number) => toRealBeat(designFrame / BEAT_F) * BEAT_F;

export const kickPulseReal = (f: number) => decayFrom(f, BEATS.kick, 3.4);
export const kickPulse = (f: number) => kickPulseReal(realF(f));
export const snarePulse = (f: number) => decayFrom(realF(f), BEATS.snare, 3);
export const accentPulse = (f: number, type?: string) =>
  decayFrom(realF(f), BEATS.accent.filter((a) => !type || a.type === type).map((a) => ({ t: a.t, s: 1 })), 5);
/** gentle 0..1 sway locked to the bar (for idle "breathing") */
export const sway = (f: number, phase = 0) => Math.sin(((f / BEAT_F) * Math.PI) / 2 + phase);

export const seeded = (k: string | number) => random(`bf-${k}`);

// ─── canvas layer: deterministic per-frame drawing ───────────────────────
export const CanvasLayer: React.FC<{
  draw: (ctx: CanvasRenderingContext2D, F: number) => void;
  F: number;
  style?: React.CSSProperties;
}> = ({ draw, F, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, W, H);
    draw(ctx, F);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: W, height: H, ...style }} />;
};

// ─── kinetic text: chars rise out of a soft blur, staggered (frames, absolute) ──
export const Rise: React.FC<{
  text: string;
  F: number;
  at: number; // absolute frame
  stagger?: number;
  dur?: number;
  style?: React.CSSProperties;
  colorFor?: (i: number, ch: string) => string | undefined;
  dy?: number;
}> = ({ text, F, at, stagger = 1.6, dur = 12, style, colorFor, dy = 34 }) => (
  <span style={{ display: "inline-flex", whiteSpace: "pre", ...style }}>
    {[...text].map((ch, i) => {
      const p = prog(F, at + i * stagger, at + i * stagger + dur, ease.out);
      return (
        <span
          key={i}
          style={{
            display: "inline-block",
            opacity: p,
            transform: `translateY(${(1 - p) * dy}px)`,
            filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
            color: colorFor?.(i, ch),
          }}
        >
          {ch}
        </span>
      );
    })}
  </span>
);

/** A word that lands ON a beat: scale-down slam with a short glow, then breathes with the kick. */
export const Slam: React.FC<{ text: string; F: number; beat: number; color?: string; style?: React.CSSProperties; glow?: boolean }> = ({
  text, F, beat, color = C.ink, style, glow = true,
}) => {
  const p = prog(F, b(beat) - 2, b(beat) + 7, ease.out);
  const hit = Math.exp(-Math.max(0, F - b(beat)) / 7) * (F >= b(beat) ? 1 : 0);
  return (
    <span
      style={{
        display: "inline-block",
        color,
        opacity: p,
        transform: `scale(${1.45 - 0.45 * p + kickPulse(F) * 0.015})`,
        textShadow: glow ? `0 0 ${10 + 40 * hit}px ${color}${hit > 0.05 ? "AA" : "33"}` : undefined,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {text}
    </span>
  );
};

/** small mono label */
export const Mono: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: C.dim, whiteSpace: "pre", ...style }}>{children}</div>
);

// ─── the protagonist marker: a gold (or tinted) dot with a serif label ─────
export const Marker: React.FC<{
  x: number;
  y: number;
  label?: string;
  color?: string;
  r?: number;
  F: number;
  alpha?: number;
  labelSize?: number;
  labelBelow?: boolean;
  halo?: number;
}> = ({ x, y, label, color = C.gold, r = 13, F, alpha = 1, labelSize = 34, labelBelow = false, halo = 0 }) => {
  const k = kickPulse(F);
  return (
    <div style={{ position: "absolute", left: x, top: y, opacity: alpha, pointerEvents: "none" }}>
      {halo > 0 && (
        <div
          style={{
            position: "absolute",
            left: -r * 4 * halo,
            top: -r * 4 * halo,
            width: r * 8 * halo,
            height: r * 8 * halo,
            borderRadius: "50%",
            border: `2px solid ${color}`,
            opacity: 0.6 * (1 - halo * 0.6),
          }}
        />
      )}
      <div
        style={{
          position: "absolute",
          left: -r,
          top: -r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: color,
          boxShadow: `0 0 ${18 + 22 * k}px ${color}`,
          transform: `scale(${1 + 0.18 * k})`,
        }}
      />
      {label && (
        <div
          style={{
            position: "absolute",
            left: -200,
            width: 400,
            top: labelBelow ? r + 12 : -r - labelSize - 16,
            textAlign: "center",
            fontFamily: SERIF,
            fontWeight: 700,
            fontSize: labelSize,
            color,
            whiteSpace: "nowrap",
          }}
        >
          {label}
        </div>
      )}
    </div>
  );
};

// ─── background: warm near-black with a breathing centre glow ─────────────
export const Backdrop: React.FC<{ F: number; glow?: string; intensity?: number }> = ({ F, glow = "rgba(210,170,95,0.10)", intensity = 1 }) => {
  const k = kickPulse(F);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse 60% 55% at 50% 46%, ${glow} 0%, transparent 70%)`,
          opacity: intensity * (0.85 + 0.15 * k),
        }}
      />
    </AbsoluteFill>
  );
};

// ─── global film overlays: grain + vignette (dark-line style "细颗粒 · 低对比暗角") ──
export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(random(`grain-${Math.floor(f / 2)}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.075, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 75% at 50% 48%, transparent 58%, rgba(0,0,0,0.62) 100%)" }} />
    </AbsoluteFill>
  );
};

/** thin horizontal rule that grows from the centre */
export const Rule: React.FC<{ y: number; w: number; p: number; color?: string; x?: number; thick?: number }> = ({
  y, w, p, color = C.goldDim, x = W / 2, thick = 2,
}) => <div style={{ position: "absolute", left: x - (w * p) / 2, top: y, width: w * p, height: thick, background: color }} />;

export const Center: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <AbsoluteFill style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", ...style }}>
    {children}
  </AbsoluteFill>
);

// ─── deterministic smooth noise for crowds / jitter ──────────────────────
export const noise1 = (x: number, seed: number) => {
  const i = Math.floor(x);
  const t = x - i;
  const a = random(`n${seed}-${i}`) * 2 - 1;
  const z = random(`n${seed}-${i + 1}`) * 2 - 1;
  const s = t * t * (3 - 2 * t);
  return a + (z - a) * s;
};

/** draw a glowing round dot on a canvas */
export const dot = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, glow = 0, alpha = 1) => {
  ctx.save();
  ctx.globalAlpha = alpha;
  if (glow > 0) {
    ctx.shadowColor = color;
    ctx.shadowBlur = glow;
  }
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};

/** colour lerp between two #rrggbb */
const parseColor = (c: string) =>
  c.startsWith("rgb") ? c.replace(/[^\d,]/g, "").split(",").slice(0, 3).map(Number) : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const lerpColor = (a: string, z: string, p: number) => {
  const pa = parseColor(a);
  const pz = parseColor(z);
  const c = pa.map((v, i) => Math.round(v + (pz[i] - v) * clamp(p)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

// ─── word clock: the beat at which a word is SPOKEN (from Doubao timestamps) ──
const BEAT_S = 60 / TIMELINE.bpm;
export const wb = (lineId: string, needle: string, nth = 0): number => {
  const line = (TIMELINE.lines as readonly any[]).find((l) => l.id === lineId);
  if (!line) throw new Error(`no line ${lineId}`);
  let acc = "";
  const starts: number[] = [];
  for (const w of line.words as { w: string; t: number }[]) {
    for (let i = 0; i < w.w.length; i++) starts.push(w.t);
    acc += w.w;
  }
  let idx = acc.indexOf(needle);
  for (let k = 0; k < nth && idx >= 0; k++) idx = acc.indexOf(needle, idx + 1);
  if (idx < 0) return toDesignBeat(line.start / BEAT_S);
  return toDesignBeat(starts[idx] / BEAT_S);
};
/** beat at which a line starts */
export const lb = (lineId: string): number => {
  const line = (TIMELINE.lines as readonly any[]).find((l) => l.id === lineId);
  return line ? toDesignBeat(line.start / BEAT_S) : 0;
};
