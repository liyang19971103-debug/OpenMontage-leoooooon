import React, { useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, interpolate, random, staticFile, useCurrentFrame } from "remotion";
import { BEATS, TIMELINE } from "./data.gen";

// ─── palette ── 宣纸 / 墨 / 朱砂. Vermilion is reserved for the thread of fate,
// the ensō, the strike-out and seals (selective colour: atlas:selective-color).
export const C = {
  paper: "#EEE7D8",
  paperWarm: "#E9DFC9",
  paperDeep: "#D9CDB3",
  ink: "#16140F",
  ink2: "#2B2822",
  inkGrey: "rgba(22,20,15,0.55)",
  vermilion: "#C2311F",
  vermilionHi: "#E0482C",
  seal: "#B5271B",
  ember: "#FF8A3D",
  night: "#0E0D0B",
};
export const INK = (a: number) => `rgba(22,20,15,${a})`;
export const PAPER = (a: number) => `rgba(238,231,216,${a})`;
export const RED = (a: number) => `rgba(194,49,31,${a})`;

export const BRUSH = '"MaShanZheng","Ma Shan Zheng","STKaiti","KaiTi",serif';
export const CURSIVE = '"ZhiMangXing","Zhi Mang Xing","STXingkai",cursive';
export const SERIF = '"NotoSerifSC","Noto Serif SC","Songti SC","STSong",serif';

export const FPS = TIMELINE.fps;
export const W = TIMELINE.width;
export const H = TIMELINE.height;
export const BEAT = 60 / TIMELINE.bpm;
export const sec = (s: number) => Math.round(s * FPS);

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
  soft: Easing.bezier(0.33, 0, 0.2, 1),
};
/** 0→1 over [a,b] (any unit) with easing */
export const prog = (x: number, a: number, b: number, e: (t: number) => number = ease.out) =>
  interpolate(x, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

/** absolute time in seconds for a scene-local frame */
export const T = (at: number, f: number) => (at + f) / FPS;

// ─── beat-reactive envelopes (absolute frame) ────────────────────────────
const decay = (f: number, times: { t: number; s?: number }[], tauF: number) => {
  let v = 0;
  for (const k of times) {
    const kf = k.t * FPS;
    if (kf > f) break;
    const d = f - kf;
    if (d < tauF * 6) v = Math.max(v, (k.s ?? 1) * Math.exp(-d / tauF));
  }
  return v;
};
const STONES = BEATS.stone.map((t) => ({ t, s: 1 }));
export const kickPulse = (f: number) => decay(f, BEATS.kick, 3.5);
export const clapPulse = (f: number) => decay(f, BEATS.clap, 3);
export const stonePulse = (f: number) => decay(f, STONES, 4);
export const accentPulse = (f: number, type?: string) =>
  decay(f, BEATS.accent.filter((a) => !type || a.type === type).map((a) => ({ t: a.t, s: 1 })), 6);

export const seeded = (k: string) => random(k);

// ─── fonts (subset TTFs in public/fonts) ─────────────────────────────────
const FONTS: [string, string][] = [
  ["MaShanZheng", "fonts/MaShanZheng.ttf"],
  ["ZhiMangXing", "fonts/ZhiMangXing.ttf"],
  ["NotoSerifSC", "fonts/NotoSerifSC.ttf"],
];
let fontsPromise: Promise<unknown> | null = null;
export const useFonts = () => {
  const [handle] = useState(() => delayRender("fonts"));
  useLayoutEffect(() => {
    if (!fontsPromise) {
      fontsPromise = Promise.all(
        FONTS.map(([name, file]) => {
          const ff = new FontFace(name, `url(${staticFile(file)})`, { weight: name === "NotoSerifSC" ? "200 900" : "400" });
          return ff.load().then((x) => (document as any).fonts.add(x)).catch(() => null);
        }),
      );
    }
    fontsPromise.then(() => continueRender(handle));
  }, [handle]);
};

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
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.filter = "none";
    ctx.clearRect(0, 0, width, height);
    draw(ctx, f);
  });
  return <canvas ref={ref} width={width} height={height} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }} />;
};

// ─── 宣纸 paper ground ───────────────────────────────────────────────────
export const Paper: React.FC<{ tone?: string; dark?: number }> = ({ tone = C.paper, dark = 0 }) => (
  <AbsoluteFill style={{ background: tone }}>
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <filter id="paperFib">
        <feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="3" seed="7" />
        <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.26  0 0 0 0.9 -0.35" />
      </filter>
      <filter id="paperGrain">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
        <feColorMatrix values="0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0 0.2  0 0 0 0.6 -0.22" />
      </filter>
      <rect width={W} height={H} filter="url(#paperFib)" opacity={0.35} />
      <rect width={W} height={H} filter="url(#paperGrain)" opacity={0.5} />
    </svg>
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(80,60,30,${0.22 + dark}) 100%)`,
      }}
    />
  </AbsoluteFill>
);

// ─── global film overlay: grain + vignette + light leak breathing ────────
export const Overlays: React.FC = () => {
  const f = useCurrentFrame();
  const seed = Math.floor(seeded(`grain-${Math.floor(f / 2)}`) * 1000);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.11, mixBlendMode: "multiply" }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.75" numOctaves="2" seed={seed} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width={W} height={H} filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 90% 85% at 50% 50%, rgba(0,0,0,0) 62%, rgba(10,8,5,0.32) 100%)" }} />
    </AbsoluteFill>
  );
};

// ─── calligraphy title: brush sweep → mask reveal → vermilion hairline → seal
// (technique ported from 素材库 motion:112052 水墨书法标题卡)
export const BrushTitle: React.FC<{
  text: string;
  start: number; // local frame
  size?: number;
  color?: string;
  dur?: number; // frames for full reveal
  font?: string;
  vertical?: boolean;
  letterSpacing?: number;
  line?: boolean;
  out?: number; // local frame to start fading
  style?: React.CSSProperties;
}> = ({ text, start, size = 180, color = C.ink, dur = 18, font = BRUSH, vertical = false, letterSpacing = 0.08, line = false, out, style }) => {
  const f = useCurrentFrame();
  const chars = [...text];
  const per = dur / Math.max(1, chars.length);
  const fade = out === undefined ? 1 : 1 - prog(f, out, out + 10, ease.in);
  if (f < start - 2 || fade <= 0) return null;
  const lineP = prog(f, start + dur * 0.6, start + dur + 14, ease.out);
  return (
    <div
      style={{
        position: "absolute",
        display: "flex",
        flexDirection: vertical ? "column" : "row",
        alignItems: "center",
        fontFamily: font,
        fontSize: size,
        lineHeight: 1,
        color,
        opacity: fade,
        gap: size * letterSpacing,
        ...style,
      }}
    >
      {chars.map((ch, i) => {
        const p = prog(f, start + i * per, start + i * per + per * 2.2, ease.out);
        const wipe = p * 140 - 20;
        const mask = vertical
          ? `linear-gradient(180deg, #000 ${wipe - 25}%, transparent ${wipe + 10}%)`
          : `linear-gradient(100deg, #000 ${wipe - 25}%, transparent ${wipe + 10}%)`;
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              WebkitMaskImage: mask,
              maskImage: mask,
              filter: `blur(${(1 - p) * 6}px)`,
              transform: `scale(${1.12 - 0.12 * p}) translateY(${(1 - p) * (vertical ? -10 : 6)}px)`,
              textShadow: `0 0 ${2 + (1 - p) * 10}px ${INK(0.18)}`,
            }}
          >
            {ch}
          </span>
        );
      })}
      {line && (
        <div
          style={{
            position: "absolute",
            [vertical ? "right" : "bottom"]: -size * 0.28,
            [vertical ? "top" : "left"]: "5%",
            [vertical ? "height" : "width"]: `${90 * lineP}%`,
            [vertical ? "width" : "height"]: 3,
            background: `linear-gradient(${vertical ? 180 : 90}deg, ${C.vermilion}, ${RED(0.2)})`,
          }}
        />
      )}
    </div>
  );
};

// ─── seal / 印章 (随形印, slightly irregular, white text on red) ─────────
export const Seal: React.FC<{ text: string; start: number; size?: number; style?: React.CSSProperties; round?: boolean }> = ({
  text, start, size = 110, style, round = false,
}) => {
  const f = useCurrentFrame();
  if (f < start) return null;
  const p = prog(f, start, start + 7, ease.out);
  const s = 1.6 - 0.6 * p;
  const chars = [...text];
  const cols = chars.length > 2 ? 2 : 1;
  return (
    <div
      style={{
        position: "absolute",
        width: size,
        height: size,
        transform: `scale(${s}) rotate(${-3 + 3 * p}deg)`,
        opacity: clamp(p * 1.6),
        ...style,
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <filter id={`sealRough-${text}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.08" numOctaves="2" seed={text.length * 7} />
            <feDisplacementMap in="SourceGraphic" scale="5" />
          </filter>
          <filter id={`sealWear-${text}`}>
            <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="11" />
            <feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 -2.2 1.25" />
            <feComposite in2="SourceGraphic" operator="in" />
          </filter>
        </defs>
        <g filter={`url(#sealRough-${text})`}>
          {round ? <circle cx="50" cy="50" r="46" fill={C.seal} /> : <rect x="4" y="4" width="92" height="92" rx="7" fill={C.seal} />}
        </g>
      </svg>
      <div
        style={{
          position: "absolute",
          inset: "10%",
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridAutoFlow: "column",
          gridTemplateRows: `repeat(${Math.ceil(chars.length / cols)}, 1fr)`,
          direction: "rtl",
          placeItems: "center",
          fontFamily: BRUSH,
          color: "#F6EBDD",
          fontSize: (size * 0.78) / Math.ceil(chars.length / cols),
          lineHeight: 1,
        }}
      >
        {chars.map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
    </div>
  );
};

// ─── vertical poetic label (竖排) ─────────────────────────────────────────
export const VText: React.FC<{ text: string; start: number; size?: number; color?: string; out?: number; style?: React.CSSProperties; font?: string }> = ({
  text, start, size = 44, color = C.ink, out, style, font = SERIF,
}) => {
  const f = useCurrentFrame();
  const chars = [...text];
  const o = out === undefined ? 1 : 1 - prog(f, out, out + 8);
  if (f < start || o <= 0) return null;
  return (
    <div style={{ position: "absolute", display: "flex", flexDirection: "column", alignItems: "center", fontFamily: font, fontSize: size, color, lineHeight: 1.12, opacity: o, ...style }}>
      {chars.map((ch, i) => {
        const p = prog(f, start + i * 2, start + i * 2 + 10);
        return (
          <span key={i} style={{ opacity: p, transform: `translateY(${(1 - p) * -14}px)`, filter: `blur(${(1 - p) * 4}px)` }}>
            {ch}
          </span>
        );
      })}
    </div>
  );
};

/** camera shake from an envelope */
export const shake = (f: number, amt: number) => ({
  x: (seeded(`sx-${f}`) - 0.5) * amt * 2,
  y: (seeded(`sy-${f}`) - 0.5) * amt * 2,
});
