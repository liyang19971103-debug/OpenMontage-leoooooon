import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame, Easing, staticFile, delayRender, continueRender } from "remotion";
import { BEATS, TIMELINE } from "./data.gen";

// ─── palette: "Q-DAY 红色警报"
//   void black · crash red (跌 / 警报) · quantum cyan (量子 / 冷静的事实) · bitcoin orange (币本身)
//   One rule: red = danger & loss, cyan = quantum & truth, orange = the coin. Nothing else gets colour.
export const C = {
  bg: "#050506",
  bg2: "#0C0D10",
  ink: "#F4F2EE",
  dim: "rgba(244,242,238,0.58)",
  faint: "rgba(244,242,238,0.16)",
  ghost: "rgba(244,242,238,0.06)",
  red: "#FF2E3F",
  redDeep: "#9E0F1C",
  redDim: "rgba(255,46,63,0.28)",
  cyan: "#3FE7FF",
  cyanDim: "rgba(63,231,255,0.28)",
  orange: "#F7931A",
  orangeDim: "rgba(247,147,26,0.3)",
  gold: "#E9C46A",
};

export const DISPLAY = '"QD Display","Smiley Sans","PingFang SC",sans-serif';
export const SANS = '"QD Sans","Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
export const MONO = '"QD Mono","JetBrains Mono",Menlo,monospace';

const FONT_FILES: [string, string, string][] = [
  ["QD Display", "fonts/display.woff2", "400"],
  ["QD Sans", "fonts/sans-900.woff2", "900"],
  ["QD Sans", "fonts/sans-700.woff2", "700"],
  ["QD Sans", "fonts/sans-500.woff2", "500"],
  ["QD Mono", "fonts/mono-800.woff2", "800"],
  ["QD Mono", "fonts/mono-700.woff2", "700"],
];
/** Bundled fonts, loaded inside the React tree and awaited (a timer always releases the render). */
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
    Promise.all(FONT_FILES.map(([fam, , w]) => (document as any).fonts.load(`${w} 40px "${fam}"`, "比特币量子跌0123")))
      .catch((e: unknown) => console.warn("font load failed", e))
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
    ([fam, file, w]) => `@font-face{font-family:"${fam}";src:url("${staticFile(file)}") format("woff2");font-weight:${w};font-style:normal;font-display:block;}`,
  ).join("\n");
  return <style>{css}</style>;
};

// ─── clock ──────────────────────────────────────────────────────────────
export const FPS = TIMELINE.fps;
export const W = TIMELINE.width;
export const H = TIMELINE.height;
export const BEAT_F = (60 / TIMELINE.bpm) * FPS; // 15 frames
export const sec = (s: number) => Math.round(s * FPS);
/** absolute frame at which a word-locked hit is spoken (timeline.hits) */
export const hit = (name: keyof typeof TIMELINE.hits) => TIMELINE.hits[name] * FPS;
export const sceneStart = (id: string) => sec(TIMELINE.scenes.find((s) => s.id === id)!.start);

export const clamp = (x: number, a = 0, z = 1) => Math.max(a, Math.min(z, x));
export const mix = (a: number, z: number, p: number) => a + (z - a) * p;
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  snap: Easing.bezier(0.05, 0.9, 0.1, 1),
};
/** 0→1 over absolute frames [a, z] */
export const prog = (f: number, a: number, z: number, e: (t: number) => number = ease.out) =>
  interpolate(f, [a, z], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });
/** in over [a, a+i], out over [z-o, z] */
export const win = (f: number, a: number, z: number, i = 6, o = 6) => Math.min(prog(f, a, a + i), 1 - prog(f, z - o, z, ease.in));
/** exponential decay after frame a (0 before) */
export const decay = (f: number, a: number, tau = 6) => (f < a ? 0 : Math.exp(-(f - a) / tau));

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
export const accentPulse = (f: number, types?: string[]) =>
  decayFrom(f, BEATS.accent.filter((a) => !types || types.includes(a.type)).map((a) => ({ t: a.t, s: 1 })), 4.5);

export const seeded = (k: string | number) => random(`qd-${k}`);
export const noise1 = (x: number, seed: number) => {
  const i = Math.floor(x);
  const t = x - i;
  const a = random(`n${seed}-${i}`) * 2 - 1;
  const z = random(`n${seed}-${i + 1}`) * 2 - 1;
  const s = t * t * (3 - 2 * t);
  return a + (z - a) * s;
};

// ─── canvas layer (deterministic per-frame drawing) ─────────────────────
export const CanvasLayer: React.FC<{ draw: (ctx: CanvasRenderingContext2D) => void; F: number; style?: React.CSSProperties; w?: number; h?: number }> = ({
  draw, F, style, w = W, h = H,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    draw(ctx);
  });
  return <canvas ref={ref} data-f={F} width={w} height={h} style={{ position: "absolute", left: 0, top: 0, width: w, height: h, ...style }} />;
};

// ─── RGB split: the signature "quantum glitch" on every hit ──────────────
/** Renders children three times: red & cyan ghosts offset by `amt` px, white on top. */
export const Split: React.FC<{ amt: number; children: React.ReactNode; style?: React.CSSProperties; angle?: number }> = ({ amt, children, style, angle = 0 }) => {
  const dx = Math.cos(angle) * amt;
  const dy = Math.sin(angle) * amt;
  if (amt < 0.4) return <div style={{ position: "relative", ...style }}>{children}</div>;
  return (
    <div style={{ position: "relative", ...style }}>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${-dx}px,${-dy}px)`, filter: "url(#qd-red)", mixBlendMode: "screen", opacity: 0.9 }}>{children}</div>
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px,${dy}px)`, filter: "url(#qd-cyan)", mixBlendMode: "screen", opacity: 0.9 }}>{children}</div>
      <div style={{ position: "relative", mixBlendMode: "screen" }}>{children}</div>
    </div>
  );
};
/** SVG colour-matrix filters used by Split (mounted once in the composition). */
export const SplitFilters: React.FC = () => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <filter id="qd-red">
      <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" />
    </filter>
    <filter id="qd-cyan">
      <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" />
    </filter>
  </svg>
);

/** A word that lands ON a spoken frame: punches from 1.7× with blur + RGB split, then breathes with the kick. */
export const Slam: React.FC<{
  text: string;
  F: number;
  at: number;
  size: number;
  color?: string;
  font?: string;
  weight?: number;
  style?: React.CSSProperties;
  from?: number;
  glow?: boolean;
  split?: number;
}> = ({ text, F, at, size, color = C.ink, font = DISPLAY, weight = 400, style, from = 1.7, glow = true, split = 22 }) => {
  const p = prog(F, at - 1, at + 6, ease.snap);
  const d = decay(F, at, 5);
  const k = kickPulse(F);
  if (F < at - 1) return null;
  return (
    <div style={{ display: "inline-block", ...style }}>
      <Split amt={d * split}>
        <div
          style={{
            fontFamily: font,
            fontWeight: weight,
            fontSize: size,
            lineHeight: 1,
            color,
            whiteSpace: "pre",
            opacity: p,
            transform: `scale(${mix(from, 1, p) * (1 + k * 0.02)})`,
            filter: p < 1 ? `blur(${(1 - p) * 14}px)` : undefined,
            textShadow: glow ? `0 0 ${20 + 60 * d}px ${color}${d > 0.1 ? "AA" : "44"}` : undefined,
            letterSpacing: font === DISPLAY ? "0.02em" : "0.01em",
          }}
        >
          {text}
        </div>
      </Split>
    </div>
  );
};

/** chars rise out of blur, staggered */
export const Rise: React.FC<{ text: string; F: number; at: number; stagger?: number; dur?: number; style?: React.CSSProperties; dy?: number }> = ({
  text, F, at, stagger = 1.2, dur = 9, style, dy = 40,
}) => (
  <span style={{ display: "inline-flex", whiteSpace: "pre", ...style }}>
    {[...text].map((ch, i) => {
      const p = prog(F, at + i * stagger, at + i * stagger + dur, ease.out);
      return (
        <span key={i} style={{ display: "inline-block", opacity: p, transform: `translateY(${(1 - p) * dy}px)`, filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined }}>
          {ch}
        </span>
      );
    })}
  </span>
);

/** fixed-width rolling counter (素材库 reference:firewater-counter — count fast, hold the final value) */
export const fmt = (v: number, decimals = 0, sep = true) => {
  const s = Math.abs(v).toFixed(decimals);
  const [i, d] = s.split(".");
  const ii = sep ? i.replace(/\B(?=(\d{3})+(?!\d))/g, ",") : i;
  return (v < 0 ? "−" : "") + ii + (d ? "." + d : "");
};

/** small mono label chip */
export const Tag: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties; solid?: boolean }> = ({ children, color = C.red, style, solid }) => (
  <div
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 12,
      padding: "10px 20px",
      border: `2px solid ${color}`,
      background: solid ? color : "rgba(0,0,0,0.35)",
      color: solid ? "#000" : color,
      fontFamily: MONO,
      fontWeight: 800,
      fontSize: 28,
      letterSpacing: 4,
      whiteSpace: "nowrap",
      ...style,
    }}
  >
    {children}
  </div>
);

// ─── camera: shake on impacts/slams (whole frame) ────────────────────────
export const shake = (f: number, amp = 26) => {
  const a = accentPulse(f, ["impact", "slam", "stamp"]);
  const k = kickPulse(f) * 0.25;
  const m = (a + k) * amp;
  return { x: noise1(f * 0.9, 3) * m, y: noise1(f * 0.9, 7) * m, r: noise1(f * 0.7, 11) * (a * 0.6) };
};

// ─── global overlays: grain, scanlines, vignette ─────────────────────────
export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(random(`grain-${Math.floor(f / 2)}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.09, mixBlendMode: "screen" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.18) 0px, rgba(0,0,0,0.18) 1px, transparent 1px, transparent 4px)",
          opacity: 0.5,
        }}
      />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(0,0,0,0.75) 100%)" }} />
    </AbsoluteFill>
  );
};

/** Full-bleed grid floor / HUD backdrop with a breathing colour glow */
export const Backdrop: React.FC<{ F: number; glow?: string; grid?: number; y?: number }> = ({ F, glow = "rgba(255,46,63,0.16)", grid = 0.07, y = 44 }) => {
  const k = kickPulse(F);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(rgba(244,242,238,${grid}) 1px, transparent 1px), linear-gradient(90deg, rgba(244,242,238,${grid}) 1px, transparent 1px)`,
          backgroundSize: "90px 90px",
          backgroundPosition: `0px ${(F * 1.2) % 90}px`,
          maskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 75%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 60% at 50% 45%, black 20%, transparent 75%)",
        }}
      />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% ${y}%, ${glow} 0%, transparent 70%)`, opacity: 0.85 + 0.25 * k }} />
    </AbsoluteFill>
  );
};

/** colour lerp between two #rrggbb */
const parse = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const lerpColor = (a: string, z: string, p: number) => {
  const pa = parse(a);
  const pz = parse(z);
  const c = pa.map((v, i) => Math.round(v + (pz[i] - v) * clamp(p)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

/** white flash frames on a hard hit */
export const Flash: React.FC<{ F: number; at: number; color?: string; dur?: number; max?: number }> = ({ F, at, color = "#fff", dur = 5, max = 0.85 }) => {
  if (F < at || F > at + dur) return null;
  return <AbsoluteFill style={{ background: color, opacity: max * (1 - (F - at) / dur), mixBlendMode: "screen", pointerEvents: "none" }} />;
};
