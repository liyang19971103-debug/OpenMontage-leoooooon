import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { C } from "../timeline";
import { clamp, hash, impactPulse, kickAt } from "./util";

/**
 * Beat-driven camera. Zoom punch follows the KICK envelope frame by frame;
 * impact cues add a decaying shake. `amp` is set per section by the film —
 * and it is part of the subtraction: it goes to 0 in the quiet half.
 */
export const Camera: React.FC<{ f: number; amp: number; punch: number; children: React.ReactNode }> = ({ f, amp, punch, children }) => {
  const k = kickAt(f);
  const im = impactPulse(f, 10);
  const a = amp * im;
  const x = (hash(f * 1.31) - 0.5) * 2 * a;
  const y = (hash(f * 2.17 + 5) - 0.5) * 2 * a;
  const s = 1 + punch * k + 0.045 * im * (amp > 0 ? 1 : 0.4);
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Impact flash. Color flips with the palette arc (white on dark, ink on paper). */
export const Flash: React.FC<{ f: number; color: string; strength: number }> = ({ f, color, strength }) => {
  const im = impactPulse(f, 4);
  if (im < 0.01 || strength <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: clamp(im * strength), pointerEvents: "none" }} />;
};

/**
 * LCD sub-pixel grid (atlas:bayer-cfa-mosaic, simplified to a 2-axis cell grid):
 * makes the dark half read as "a screen". Removed in the paper half.
 */
export const PixelGrid: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        opacity,
        backgroundImage:
          "repeating-linear-gradient(90deg, rgba(0,0,0,.5) 0 1px, transparent 1px 4px), repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0 1px, transparent 1px 4px)",
      }}
    />
  );

export const Vignette: React.FC<{ opacity: number }> = ({ opacity }) =>
  opacity <= 0 ? null : (
    <AbsoluteFill style={{ pointerEvents: "none", opacity, background: "radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 100%)" }} />
  );

/** Chromatic split for the error beat (atlas:chromatic-aberration via text-shadow). */
export const chroma = (amt: number) => (amt <= 0.01 ? "none" : `${-6 * amt}px 0 0 rgba(255,60,60,.8), ${6 * amt}px 0 0 rgba(60,220,255,.8)`);

/** Section-level finishing parameters — the visual half of the subtraction arc. */
export const finish = (f: number) => {
  const paper = f >= CUE.drop;
  return {
    bg: paper ? C.paper : C.bg,
    grid: paper ? 0 : f >= CUE.silence ? 0.25 : 0.55,
    vignette: paper ? 0 : f >= CUE.full && f < CUE.del ? 0.9 : 0.6,
    flash: paper ? C.ink : "#FFFFFF",
    flashStrength: paper ? 0.08 : f < CUE.full ? 0.55 : 0.4,
  };
};

/**
 * Glitch bars — port of 素材库 animations/effects.js `glitch` (offset colour
 * slabs + flickering scan bars), keyed to the hardest score hits only.
 */
export const GlitchBars: React.FC<{ f: number; cues: number[]; colors: string[] }> = ({ f, cues, colors }) => {
  let t = -1;
  for (const c of cues) if (f >= c && f - c < 9) t = f - c;
  if (t < 0) return null;
  const n = 6;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      {Array.from({ length: n }).map((_, i) => {
        if ((Math.floor(f / 2) + i * 3) % 4 === 0) return null;
        const y = hash(i * 13 + cues.indexOf(f - t) * 7 + Math.floor(t / 2)) * 1920;
        const h = 6 + hash(i + t) * 44;
        const x = (hash(i * 5 + t) - 0.5) * 300;
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 1080, height: h, background: colors[i % colors.length], opacity: 0.38 * (1 - t / 9) }} />;
      })}
    </AbsoluteFill>
  );
};
