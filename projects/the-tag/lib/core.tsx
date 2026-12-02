import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame, random, interpolate } from "remotion";
import { DATA } from "./data.gen";
import { FONT_DATA } from "./fonts.gen";

// ---------------------------------------------------------------------------
// Engine plumbing for 《别等以后》: canvas, beat grid, palette, envelopes, FX.
// Everything time-based reads the 70 BPM grid generated from timeline.json.
// ---------------------------------------------------------------------------

export const TL = DATA.timeline;
export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const BEAT = TL.beat_s;
export const BAR = TL.bar_s;

/** seconds -> frame */
export const sec = (s: number) => Math.round(s * FPS);
/** film time of bar/beat */
export const HOOK = (TL as any).hook_bars ?? 0;
/** film time of an absolute bar/beat (new opening uses these) */
export const tbAbs = (bar: number, beat = 0) => bar * BAR + beat * BEAT;
/** film time of a story bar/beat — story bars are numbered from the old cut and shifted by HOOK */
export const tb = (bar: number, beat = 0) => tbAbs(bar + HOOK, beat);
/** frame of bar/beat */
export const fb = (bar: number, beat = 0) => sec(tb(bar, beat));

export const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(t)));
export const easeInOutSine = (t: number) => -(Math.cos(Math.PI * clamp(t)) - 1) / 2;
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const easeInCubic = (t: number) => Math.pow(clamp(t), 3);
export const easeOutBack = (t: number, s = 1.6) => {
  const x = clamp(t) - 1;
  return 1 + (s + 1) * x * x * x + s * x * x;
};
/** 0..1 progress of time t (s) within [a, a+d] */
export const prog = (t: number, a: number, d: number) => clamp((t - a) / d);

export const seeded = (k: string) => random(k);

// ---------------------------------------------------------------------------
// Palette: night (lamplight in a dead room) -> dawn (cream paper)
// ---------------------------------------------------------------------------
export const NIGHT = { bg: "#14100C", lift: "#241B13", line: "#EEE5D1", gold: "#D4A964", muted: "#7A6C5A", seal: "#B4432F" };
export const DAWN = { bg: "#F1E8D8", lift: "#F7D9A6", line: "#2B241C", gold: "#C8923F", muted: "#9C8B74", seal: "#B4432F" };

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mixHex = (a: string, b: string, t: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(t)))).join(",")})`;
};
/** dawn amount at film time t: 0 until s17 + 1 bar, 1 by s18 */
/** dawn floods in on 而是每一天 (story bar 23, beat 2) — a fast burst, not a grey crossfade */
export const dawnAt = (t: number) => easeInOutSine(prog(t, tb(23, 2.0), 0.9));
export const pal = (t: number) => {
  const m = dawnAt(t);
  const o: Record<string, string> = {};
  (Object.keys(NIGHT) as (keyof typeof NIGHT)[]).forEach((k) => (o[k] = mixHex(NIGHT[k], DAWN[k], m)));
  return o as typeof NIGHT;
};

// ---------------------------------------------------------------------------
// Beat envelopes (drive the micro-motion)
// ---------------------------------------------------------------------------
const KICKS = DATA.kicks.map((k) => k[0]);
const SNARES = DATA.snares.filter((s) => s[1] > 0.55).map((s) => s[0]);
const decayFrom = (list: readonly number[], t: number, tau: number) => {
  let v = 0;
  for (const x of list) {
    if (x > t) break;
    const d = t - x;
    if (d < tau * 5) v = Math.max(v, Math.exp(-d / tau));
  }
  return v;
};
/** 0..1 kick envelope (measured from the track), 180 ms decay */
/** 808 hits: measured kicks + the trap grid (beats 0 and 2.5) in the sections where drums play */
const DRUM_SECTIONS = (TL as any).music.sections.filter((x: any) => /808|return/.test(x.name)).map((x: any) => [x.from_bar, x.to_bar]);
const GRID_KICKS = DRUM_SECTIONS.flatMap(([a, b]: number[]) => {
  const o: number[] = [];
  for (let k = a; k < b; k++) o.push(tbAbs(k, 0), tbAbs(k, 2.5));
  return o;
});
const ALL_KICKS = [...KICKS, ...GRID_KICKS].sort((a, b) => a - b);
export const kickEnv = (t: number) => decayFrom(ALL_KICKS, t, 0.18);
/** 0..1 snare/hat envelope (measured), 120 ms decay */
export const snareEnv = (t: number) => decayFrom(SNARES, t, 0.12);
/** grid backbeat envelope (beats 1 & 3 of every bar) */
export const backbeatEnv = (t: number) => {
  const b = t / BEAT;
  const k = Math.floor(b);
  if (k % 2 === 0) return 0;
  return Math.exp(-((b - k) * BEAT) / 0.16);
};
/** the drumless breakdown (bars 18–22): beat motion switches off */
export const inBreakdown = (t: number) => t >= tb(18) - 0.05 && t < tb(22);
/** list of grid times inside [a,b) at the given beat positions */
export const gridTimes = (fromBar: number, toBar: number, beats: number[]) => {
  const out: number[] = [];
  for (let b = fromBar; b < toBar; b++) for (const x of beats) out.push(tb(b, x));
  return out;
};

// ---------------------------------------------------------------------------
// Fonts — bundled subsets in public/fonts (no network at render time)
// ---------------------------------------------------------------------------
export const SERIF = "'TagSerif', 'Noto Serif SC', 'Songti SC', serif";
export const HAND = "'TagHand', 'LXGW WenKai TC', 'Kaiti SC', cursive";
export const SANS = "'TagSans', 'Noto Sans SC', 'PingFang SC', sans-serif";
const FONTS: [string, string, string][] = [
  ["TagSerif", "serif-900", "900"],
  ["TagSerif", "serif-600", "600"],
  ["TagHand", "hand-400", "400"],
  ["TagSans", "sans-400", "400"],
];
const b64ToBuf = (b64: string) => {
  const bin = atob(b64);
  const u8 = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
  return u8.buffer;
};
let fontsRequested = false;
/**
 * Registers the font subsets embedded in the bundle (lib/fonts.gen.ts) the moment the module
 * loads — synchronously, with NO delayRender: nothing can hold a render lock, so nothing can
 * time out. Two independent paths: FontFace(ArrayBuffer) added to document.fonts, plus an
 * inline @font-face <style> with data: URLs. If both somehow fail, the CSS stacks fall back to
 * system CJK fonts (Songti SC / PingFang SC) and a "[the-tag] font" warning is logged.
 */
export const ensureFonts = () => {
  if (fontsRequested || typeof document === "undefined") return;
  fontsRequested = true;
  const css: string[] = [];
  for (const [fam, key, weight] of FONTS) {
    try {
      (document as any).fonts.add(new FontFace(fam, b64ToBuf(FONT_DATA[key]), { weight }));
    } catch (e) {
      console.warn(`[the-tag] font FontFace failed: ${key}`, e);
    }
    css.push(`@font-face{font-family:'${fam}';font-weight:${weight};font-style:normal;font-display:block;src:url(data:font/woff2;base64,${FONT_DATA[key]}) format('woff2');}`);
  }
  try {
    const st = document.createElement("style");
    st.setAttribute("data-the-tag-fonts", "1");
    st.textContent = css.join("\n");
    document.head.appendChild(st);
  } catch (e) {
    console.warn("[the-tag] font style failed", e);
  }
};

// ---------------------------------------------------------------------------
// Shared FX
// ---------------------------------------------------------------------------
/** animated film grain (LetzAI 胶片颗粒), seeded tile + offset per frame */
export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.09 }) => {
  const f = useCurrentFrame();
  const i = Math.floor(seeded(`g${f}`) * 8);
  const ox = Math.floor(seeded(`gx${f}`) * 512), oy = Math.floor(seeded(`gy${f}`) * 512);
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`grain/g${i}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: "512px 512px",
        opacity,
        mixBlendMode: "overlay",
        pointerEvents: "none",
      }}
    />
  );
};

/** soft portrait vignette */
export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.62 }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse 75% 70% at 50% 48%, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
      pointerEvents: "none",
    }}
  />
);

/** warm light leak (LetzAI 漏光) — flash shape that sweeps across */
export const LightLeak: React.FC<{ t: number; at: number; dur?: number; color?: string }> = ({ t, at, dur = 0.9, color = "255,190,110" }) => {
  const p = prog(t, at - dur * 0.35, dur);
  if (p <= 0 || p >= 1) return null;
  const a = Math.sin(p * Math.PI);
  const x = lerp(-20, 120, p);
  return (
    <AbsoluteFill
      style={{
        background: `radial-gradient(ellipse 60% 110% at ${x}% 40%, rgba(${color},${0.42 * a}) 0%, rgba(${color},${0.14 * a}) 40%, rgba(0,0,0,0) 75%)`,
        mixBlendMode: "screen",
        pointerEvents: "none",
      }}
    />
  );
};

/** background with a warm radial lift around (cx,cy) */
export const Room: React.FC<{ t: number; cx?: number; cy?: number; glow?: number; children?: React.ReactNode }> = ({ t, cx = 50, cy = 45, glow = 1, children }) => {
  const P = pal(t);
  return (
    <AbsoluteFill style={{ background: P.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 55% 60% at ${cx}% ${cy}%, ${P.lift} 0%, rgba(0,0,0,0) 70%)`, opacity: glow }} />
      {children}
    </AbsoluteFill>
  );
};

/** dust motes drifting in a light beam (night rooms) */
export const Dust: React.FC<{ t: number; n?: number; x0?: number; x1?: number; color?: string; seed?: string }> = ({ t, n = 40, x0 = 0, x1 = W, color, seed = "d" }) => (
  <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: n }).map((_, i) => {
      const r = (k: string) => seeded(`${seed}${i}${k}`);
      const x = lerp(x0, x1, r("x")) + Math.sin(t * (0.3 + r("w")) + r("p") * 6) * 30;
      const y = ((r("y") * H - t * (8 + r("v") * 16)) % H + H) % H;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.6 + r("f")) + r("q") * 9));
      return <circle key={i} cx={x} cy={y} r={0.8 + r("s") * 2.2} fill={color ?? "#F2D9A8"} opacity={0.5 * tw} />;
    })}
  </svg>
);

/** camera: slow push across a scene + optional punch */
export const Cam: React.FC<{ s: number; e: number; t: number; from?: number; to?: number; ox?: number; oy?: number; children: React.ReactNode; punch?: number }> = ({ s, e, t, from = 1, to = 1.045, ox = 50, oy = 50, children, punch = 0 }) => {
  const p = easeInOutSine(prog(t, s, e - s));
  const sc = lerp(from, to, p) * (1 + punch);
  return <AbsoluteFill style={{ transform: `scale(${sc})`, transformOrigin: `${ox}% ${oy}%` }}>{children}</AbsoluteFill>;
};

export const fadeIn = (t: number, a: number, d = 0.35) => easeOutCubic(prog(t, a, d));
export const fadeOut = (t: number, a: number, d = 0.35) => 1 - easeInCubic(prog(t, a, d));
export { interpolate };

/** add alpha to an rgb()/hex colour */
export const alpha = (c: string, a: number) => {
  if (c.startsWith("#")) { const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return `rgba(${r},${g},${b},${a})`; }
  return c.replace("rgb(", "rgba(").replace(")", `,${a})`);
};
