import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRUSH, BrushTitle, C, CanvasLayer, FPS, H, Paper, Seal, W, ease, lerp, prog } from "../lib/core";
import { applyCam, board, dryBrush, hash, ring, stone } from "../lib/ink";

// 6–20 s. Ash becomes ink rain on a Go board = 八十亿人. Camera dives to the
// centre: one black, one white stone land side by side (10.0 / 10.5). 同一年 /
// 同一座城 / 同一个路口 stamp in on beats; a vermilion ensō circles the pair.
export const CELL = 54;
export const BCX = 960, BCY = 540;
export const PAIR = { a: [9, 9] as [number, number], b: [10, 9] as [number, number] };
export const T_A = 8.5, T_B = 9.0;

/** the crowd: ink dots raining onto the board */
export const crowd = (ctx: CanvasRenderingContext2D, t: number, t0: number, t1: number, alpha: number, n = 520) => {
  for (let i = 0; i < n; i++) {
    const tl = t0 + hash(i, 41) * (t1 - t0);
    if (t < tl) continue;
    const p = Math.min(1, (t - tl) / 0.18);
    const x = BCX + (hash(i, 42) - 0.5) * CELL * 19.5;
    const y = BCY + (hash(i, 43) - 0.5) * CELL * 19.5;
    const r = 3 + hash(i, 44) * 7;
    if (Math.hypot(x - BCX - CELL * 0.5, y - BCY) < CELL * 1.6) continue; // keep the pair's spot clear
    const white = hash(i, 45) > 0.62;
    ctx.fillStyle = white ? `rgba(250,247,240,${alpha * p})` : `rgba(22,20,15,${alpha * p * (0.55 + 0.45 * hash(i, 46))})`;
    ctx.beginPath();
    ctx.arc(x, y, r * (1.6 - 0.6 * p), 0, Math.PI * 2);
    ctx.fill();
    if (white) {
      ctx.strokeStyle = `rgba(60,50,40,${alpha * p * 0.5})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (p < 1) ring(ctx, x, y, r + 26 * p, (1 - p) * 0.35 * alpha);
  }
};

export const ensoPts = (cx: number, cy: number, r: number, seed = 3): [number, number][] => {
  const pts: [number, number][] = [];
  for (let k = 0; k <= 90; k++) {
    const a = -Math.PI * 0.62 + (k / 90) * Math.PI * 1.88;
    const rr = r * (1 + 0.05 * Math.sin(k * 0.21 + seed) + (k / 90) * 0.06);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  return pts;
};

export const S02Board: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;

  const draw = (ctx: CanvasRenderingContext2D) => {
    const dive = prog(t, 7.5, 8.5, ease.inOut);
    const drift = prog(t, 9.0, 18, ease.soft);
    // punch-in on every beat hit: 同一年 / 同一座城 / 同一个路口 / ensō
    const punch = [9.5, 10.5, 11.5, 13.0].reduce((v, h) => v + prog(t, h, h + 0.22, ease.out) * 0.1, 0);
    const cam = {
      x: lerp(960, BCX + CELL * 0.5, dive),
      y: lerp(560, BCY, dive),
      z: lerp(0.92, 2.1, dive) + drift * 0.25 + punch + prog(t, 6, 7.5, ease.soft) * 0.05,
      rot: lerp(-0.03, 0, dive),
    };
    applyCam(ctx, cam, W, H);
    const pos = board(ctx, BCX, BCY, CELL, prog(t, 6.0, 7.4, ease.out));
    const dim = lerp(0.95, 0.16, prog(t, 7.6, 8.6));
    crowd(ctx, t, 6.1, 7.6, dim);
    const A = pos(...PAIR.a), B = pos(...PAIR.b);
    const r = CELL * 0.47;
    for (const [P, tl, black] of [[A, T_A, true], [B, T_B, false]] as const) {
      const land = prog(t, tl - 0.16, tl, ease.in);
      stone(ctx, P.x, P.y, r, black, land);
      const age = t - tl;
      if (age > 0 && age < 1.2) {
        ring(ctx, P.x, P.y, r + age * 90, (1 - age / 1.2) * 0.5, "22,20,15", 2.5);
        ring(ctx, P.x, P.y, r + age * 50, (1 - age / 1.2) * 0.3, "22,20,15", 1.2);
      }
    }
    // vermilion ensō around the pair (13.0 →)
    const ep = prog(t, 12.9, 13.6, ease.inOut);
    if (ep > 0) dryBrush(ctx, ensoPts((A.x + B.x) / 2, A.y, CELL * 1.75), 16, "rgba(194,49,31,0.92)", 9, ep);
  };

  const lf = (s: number) => Math.round(s * FPS) - at;
  return (
    <AbsoluteFill>
      <Paper />
      <CanvasLayer draw={draw} />
      <BrushTitle text="八十亿人" vertical start={lf(6.25)} dur={10} size={118} out={lf(8.4)} style={{ left: 150, top: 150 }} />
      {[
        { text: "同一年", t: 9.5, x: 1590 },
        { text: "同一座城", t: 10.5, x: 1480 },
        { text: "同一个路口", t: 11.5, x: 1370 },
      ].map((c) => (
        <BrushTitle key={c.text} text={c.text} vertical start={lf(c.t)} dur={6} size={74} out={lf(17.4)} style={{ left: c.x, top: 150 }} />
      ))}
      <Seal text="缘" start={lf(13.6)} size={86} style={{ left: 1210, top: 640 }} />
      <BrushTitle text="遇见" vertical start={lf(16.9)} dur={10} size={150} style={{ left: 250, top: 250 }} color={C.ink} />
    </AbsoluteFill>
  );
};
