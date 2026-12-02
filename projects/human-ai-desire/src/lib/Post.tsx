import React, { useLayoutEffect, useRef } from "react";
import { AbsoluteFill } from "remotion";
import { hash, kickAt, sinceImpact, pulse, clamp } from "./util";

/** Beat-driven camera shake wrapper. */
export const Shake: React.FC<{ f: number; amp: number; children: React.ReactNode }> = ({ f, amp, children }) => {
  const k = kickAt(f);
  const im = pulse(sinceImpact(f), 10);
  const a = amp * (k * 0.6 + im * 1.6);
  const x = (hash(f * 1.7) - 0.5) * 2 * a;
  const y = (hash(f * 2.9 + 3) - 0.5) * 2 * a;
  const s = 1 + 0.025 * k * (amp > 0 ? 1 : 0) + 0.05 * im;
  return <AbsoluteFill style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}>{children}</AbsoluteFill>;
};

/** Film grain (atlas:film-grain) — seeded per frame, drawn at quarter res. */
const Grain: React.FC<{ f: number; amount: number }> = ({ f, amount }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    const img = ctx.createImageData(c.width, c.height);
    let seed = (f * 9301 + 49297) % 233280;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 9301 + 49297) % 233280;
      const v = (seed / 233280) * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  });
  return (
    <canvas
      ref={ref}
      width={270}
      height={480}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity: amount, mixBlendMode: "overlay", imageRendering: "pixelated" }}
    />
  );
};

/** Global finishing layer: impact flash, CRT scanlines (atlas:crt-scanlines), grain, vignette. */
export const Post: React.FC<{ f: number; flash?: number; scan?: number; grain?: number }> = ({ f, flash = 1, scan = 0.12, grain = 0.12 }) => {
  const im = pulse(sinceImpact(f), 5);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: "#fff", opacity: clamp(im * 0.75 * flash) }} />
      <AbsoluteFill
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.55) 0px, rgba(0,0,0,.55) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)",
          opacity: scan,
        }}
      />
      <Grain f={f} amount={grain} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,.65) 100%)" }} />
    </AbsoluteFill>
  );
};
