import React, { useLayoutEffect, useRef } from "react";
import { hash, clamp, easeInOutCubic } from "./util";

export type CurveFn = (t: number) => [number, number];

/** Lemniscate of Bernoulli — the ∞. */
export const infinity = (a: number, cx: number, cy: number): CurveFn => (t) => {
  const s = Math.sin(t);
  const c = Math.cos(t);
  const d = 1 + s * s;
  return [cx + (a * c) / d, cy + (a * s * c) / d];
};

/** Ellipse — the 0. */
export const zero = (rx: number, ry: number, cx: number, cy: number): CurveFn => (t) => [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];

export interface ParticleFieldProps {
  /** global frame */
  f: number;
  /** frame the particles start converging */
  start: number;
  /** frames to converge */
  converge?: number;
  count?: number;
  curve: CurveFn;
  colors: string[];
  /** flow speed along curve (radians / frame) */
  flow?: number;
  spread?: number;
  /** 0..1 explosion / scatter amount */
  scatter?: number;
  /** extra jitter from audio */
  jitter?: number;
  size?: number;
  opacity?: number;
  width?: number;
  height?: number;
}

/**
 * Point-cloud that assembles into a curve (after threejs:webgl_points_waves /
 * atlas:point-cloud-rendering) with a blurred additive copy as bloom (atlas:bloom).
 * Stateless: every position is a pure function of the frame.
 */
export const ParticleField: React.FC<ParticleFieldProps> = ({
  f,
  start,
  converge = 24,
  count = 2400,
  curve,
  colors,
  flow = 0.02,
  spread = 26,
  scatter = 0,
  jitter = 0,
  size = 2.4,
  opacity = 1,
  width = 1080,
  height = 1920,
}) => {
  const a = useRef<HTMLCanvasElement>(null);
  const b = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const ca = a.current;
    const cb = b.current;
    if (!ca || !cb) return;
    const ctx = ca.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < count; i++) {
      const h1 = hash(i * 1.17);
      const h2 = hash(i * 2.31 + 4);
      const h3 = hash(i * 3.77 + 9);
      const delay = h1 * 0.45;
      const p = easeInOutCubic(clamp((f - start) / converge - delay));
      const t = h2 * Math.PI * 2 + (f - start) * flow * (0.6 + h3 * 0.8);
      const [tx, ty] = curve(t);
      const off = (h3 - 0.5) * spread + Math.sin(f * 0.2 + i) * jitter * 30;
      const ang = h1 * Math.PI * 2;
      const tx2 = tx + Math.cos(ang) * off;
      const ty2 = ty + Math.sin(ang) * off;
      // scattered origin
      const sx = h2 * width;
      const sy = hash(i * 5.3) * height;
      let x = sx + (tx2 - sx) * p;
      let y = sy + (ty2 - sy) * p;
      if (scatter > 0) {
        const dx = x - width / 2;
        const dy = y - height / 2;
        const m = 1 + scatter * (1.5 + h1 * 3);
        x = width / 2 + dx * m;
        y = height / 2 + dy * m;
      }
      ctx.fillStyle = colors[i % colors.length];
      ctx.globalAlpha = opacity * (0.35 + 0.65 * h3);
      const sz = size * (0.5 + h1);
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
    const cbx = cb.getContext("2d")!;
    cbx.clearRect(0, 0, width, height);
    cbx.drawImage(ca, 0, 0);
  });
  const st: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%" };
  return (
    <>
      <canvas ref={b} width={width} height={height} style={{ ...st, filter: "blur(14px) brightness(2.2)", mixBlendMode: "screen" }} />
      <canvas ref={a} width={width} height={height} style={{ ...st, mixBlendMode: "screen" }} />
    </>
  );
};
