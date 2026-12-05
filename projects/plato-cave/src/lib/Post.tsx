import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { clamp, hash, impactPulse, kickAt } from "./util";

/** Beat camera: zoom punch from the KICK envelope + decaying shake on impacts. */
export const Camera: React.FC<{ f: number; amp: number; punch: number; children: React.ReactNode }> = ({ f, amp, punch, children }) => {
  const k = kickAt(f);
  const im = impactPulse(f, 10);
  const a = amp * im;
  const x = (hash(f * 1.31) - 0.5) * 2 * a;
  const y = (hash(f * 2.17 + 5) - 0.5) * 2 * a;
  const s = 1 + punch * k + 0.035 * im * (amp > 0 ? 1 : 0);
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Film grain — atlas:film-grain. Low-res per-frame noise, scaled up, overlay-blended. */
export const Grain: React.FC<{ f: number; opacity: number }> = ({ f, opacity }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const w = 270;
  const h = 480;
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(w, h);
    let s = (Math.floor(f / 2) * 9301 + 49297) % 233280;
    for (let i = 0; i < w * h; i++) {
      s = (s * 9301 + 49297) % 233280;
      const v = (s / 233280) * 255;
      img.data[i * 4] = v;
      img.data[i * 4 + 1] = v;
      img.data[i * 4 + 2] = v;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  if (opacity <= 0) return null;
  return (
    <canvas
      ref={ref}
      width={w}
      height={h}
      style={{ position: "absolute", inset: 0, width: 1080, height: 1920, opacity, mixBlendMode: "overlay", pointerEvents: "none" }}
    />
  );
};

export const Vignette: React.FC<{ opacity: number; color?: string }> = ({ opacity, color = "0,0,0" }) =>
  opacity <= 0 ? null : (
    <AbsoluteFill
      style={{ pointerEvents: "none", opacity, background: `radial-gradient(ellipse 75% 60% at 50% 45%, rgba(${color},0) 45%, rgba(${color},.85) 100%)` }}
    />
  );

/** Impact flash (white on dark, warm on fire scenes). */
export const Flash: React.FC<{ f: number; color: string; strength: number }> = ({ f, color, strength }) => {
  const im = f < 10 ? 0 : impactPulse(f, 4);
  if (im < 0.01 || strength <= 0) return null;
  return <AbsoluteFill style={{ background: color, opacity: clamp(im * strength), pointerEvents: "none", mixBlendMode: "screen" }} />;
};

/** Letterbox bars that breathe in on the cinematic beats. */
export const Letterbox: React.FC<{ amount: number }> = ({ amount }) =>
  amount <= 0 ? null : (
    <>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 150 * amount, background: "#000" }} />
      <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 150 * amount, background: "#000" }} />
    </>
  );
