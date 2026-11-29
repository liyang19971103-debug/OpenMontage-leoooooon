import React, { useLayoutEffect, useRef } from "react";
import { C } from "../timeline";
import { clamp, easeIn, hash, inv } from "./util";

/**
 * Pixel disintegration — ported from 素材库 atlas:pixelation-2 (nearest-neighbour
 * cells) + animations/effects.js `particles` (radial scatter), made deterministic:
 * a w×h block is cut into cells; each cell leaves at a delay proportional to its
 * x (left→right sweep), flies up-right and falls, shrinking. Pure f(frame).
 */
export const Disintegrate: React.FC<{ f: number; at: number; w: number; h: number; color: string; cols?: number; rows?: number; dur?: number }> = ({
  f,
  at,
  w,
  h,
  color,
  cols = 36,
  rows = 5,
  dur = 22,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const pad = 260;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, c.width, c.height);
    const t = f - at;
    if (t < 0) return;
    const cw = w / cols;
    const ch = h / rows;
    for (let i = 0; i < cols; i++) {
      for (let j = 0; j < rows; j++) {
        const id = i * 31 + j * 7;
        const delay = (i / cols) * dur * 0.55 + hash(id) * 3;
        const p = clamp((t - delay) / (dur * 0.6));
        if (p >= 1) continue;
        const vx = 40 + hash(id + 1) * 160;
        const vy = -60 - hash(id + 2) * 140;
        const g = 420;
        const tt = p * 0.9;
        const x = pad + i * cw + vx * tt;
        const y = pad + j * ch + vy * tt + 0.5 * g * tt * tt;
        const s = (1 - easeIn(p)) * Math.min(cw, ch) * (p > 0 ? 0.8 : 1);
        ctx.globalAlpha = p > 0 ? 1 - p * 0.6 : 1;
        ctx.fillStyle = hash(id + 3) > 0.7 ? "#FFFFFF" : color;
        ctx.fillRect(x, y, s, s);
      }
    }
  });
  return <canvas ref={ref} width={w + pad * 2} height={h + pad * 2} style={{ position: "absolute", left: -pad, top: -pad, pointerEvents: "none" }} />;
};

/**
 * 1-bit ordered dither — ported from 素材库 atlas:bayer-ordered-dither.
 * Renders a luminance field `lum(u,v,f)` through an 8×8 Bayer matrix at
 * low resolution, scaled up with nearest-neighbour. Used for the "fear" icon:
 * the bigger the dread, the coarser/noisier the threshold.
 */
const BAYER8 = (() => {
  const m = [
    [0, 32, 8, 40, 2, 34, 10, 42],
    [48, 16, 56, 24, 50, 18, 58, 26],
    [12, 44, 4, 36, 14, 46, 6, 38],
    [60, 28, 52, 20, 62, 30, 54, 22],
    [3, 35, 11, 43, 1, 33, 9, 41],
    [51, 19, 59, 27, 49, 17, 57, 25],
    [15, 47, 7, 39, 13, 45, 5, 37],
    [63, 31, 55, 23, 61, 29, 53, 21],
  ];
  return m.map((r) => r.map((v) => (v + 0.5) / 64));
})();

export const Dither: React.FC<{
  f: number;
  res: number; // cells across
  size: number; // px on screen
  lum: (u: number, v: number) => number;
  on?: string;
  off?: string;
  bias?: number;
}> = ({ f, res, size, lum, on = C.text, off = "transparent", bias = 0 }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, res, res);
    if (off !== "transparent") {
      ctx.fillStyle = off;
      ctx.fillRect(0, 0, res, res);
    }
    ctx.fillStyle = on;
    for (let y = 0; y < res; y++) {
      for (let x = 0; x < res; x++) {
        const l = lum(x / res, y / res) + bias;
        if (l > BAYER8[y & 7][x & 7]) ctx.fillRect(x, y, 1, 1);
      }
    }
  });
  return <canvas ref={ref} width={res} height={res} style={{ width: size, height: size, imageRendering: "pixelated", display: "block" }} data-f={f} />;
};

/**
 * The signature device: "+" whose vertical stroke falls away, leaving "−".
 * Appears exactly twice: the 为道日损 beat and the final mark.
 * `t` = frames since the cue at which the stroke lets go.
 */
export const PlusMinus: React.FC<{ size: number; t: number; color: string; minusColor?: string; thick?: number; outline?: string }> = ({
  size,
  t,
  color,
  minusColor,
  thick = 0.16,
  outline,
}) => {
  const th = size * thick;
  // stroke falls with gravity + slight rotation after letting go
  const ft = Math.max(0, t);
  const fall = 0.5 * 2.4 * ft * ft; // px
  const rot = ft * ft * 0.09;
  const op = 1 - clamp(inv(14, 30, ft));
  const settle = clamp(inv(0, 10, ft));
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: (size - th) / 2,
          width: size,
          height: th,
          background: settle > 0 && minusColor ? minusColor : color,
          boxShadow: outline && settle > 0 ? `0 0 0 3px ${outline}` : undefined,
        }}
      />
      {op > 0 && (
        <div
          style={{
            position: "absolute",
            left: (size - th) / 2,
            top: 0,
            width: th,
            height: size,
            background: color,
            opacity: op,
            transform: `translateY(${fall}px) rotate(${rot}deg)`,
            transformOrigin: "50% 100%",
          }}
        />
      )}
    </div>
  );
};
