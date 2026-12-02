import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BEATS } from "../lib/data.gen";
import { BrushTitle, CanvasLayer, FPS, H, Paper, PAPER, W, ease, kickPulse, lerp, prog, stonePulse } from "../lib/core";
import { applyCam, board, ring, stone } from "../lib/ink";
import { BCX, BCY, CELL, PAIR, T_A, T_B, crowd } from "./S02_Board";

// 36–56 s 事在人为 (drop): black and white stones alternate on every beat, spiralling
// out from the pair; a vermilion line links each new stone to the last — the red
// thread rebuilt move by move. 约 / 让 / 等 / 改 hit on the bars.
// 56–62 s (s06_reverse, same component): nobody moves. The line un-draws two
// stones per beat, stones grey out, the crowd rains back in and the pair is lost.

// an opening spiral from the pair, snapped to the grid, ~2 cells per move — the
// red thread grows outward like the ensō of the meeting scene
export const PATH: [number, number][] = (() => {
  const pts: [number, number][] = [PAIR.a, PAIR.b];
  const seen = new Set(pts.map((p) => p.join(",")));
  const cx = 9.5, cy = 9;
  let ang = 0.3, i = 0;
  while (pts.length < 2 + BEATS.stone.length && i < 4000) {
    i++;
    const r = 1.5 + ang * 0.5;
    const x = Math.round(cx + Math.cos(ang) * r), y = Math.round(cy + Math.sin(ang) * r);
    const last = pts[pts.length - 1];
    const d = Math.hypot(x - last[0], y - last[1]);
    if (d >= 1.6 && !seen.has(`${x},${y}`) && x >= 0 && x <= 18 && y >= 0 && y <= 18) {
      pts.push([x, y]);
      seen.add(`${x},${y}`);
    }
    ang += 0.02;
  }
  return pts;
})();
const LAND = [T_A, T_B, ...BEATS.stone];

const UNDRAW_T0 = 56.5;
const undrawCount = (t: number) => Math.max(0, Math.floor((t - UNDRAW_T0) / 0.5) + 1) * (LAND.length / 10);

export const S05Moves: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const lf = (s: number) => Math.round(s * FPS) - at;
  const k = kickPulse(at + f);
  const sp = stonePulse(at + f);

  const draw = (ctx: CanvasRenderingContext2D) => {
    const placed = LAND.filter((x) => x <= t).length;
    const grow = prog(t, 38, 55.5, ease.soft);
    const reveal = prog(t, 54.0, 55.8, ease.inOut);
    const lost = prog(t, 59.0, 61.8, ease.inOut);
    const cx = BCX + CELL * 0.5, cy = BCY;
    const cam = {
      x: cx,
      y: cy + CELL * 0.4,
      z: lerp(2.0, 0.98, Math.pow(grow, 0.55)) * lerp(1, 0.86, reveal) * lerp(1, 0.86, lost) + k * 0.012,
      rot: lerp(0.04, -0.02, grow) + lost * 0.04,
    };
    applyCam(ctx, cam, W, H);
    board(ctx, BCX, BCY, CELL, t < 37 ? prog(t, 36.0, 37.0, ease.out) : 1);
    const pos = (i: number) => {
      const p = PATH[Math.min(i, PATH.length - 1)];
      return { x: BCX - CELL * 9 + p[0] * CELL, y: BCY - CELL * 9 + p[1] * CELL };
    };
    const gone = t >= UNDRAW_T0 ? undrawCount(t) : 0;
    const alive = Math.max(0, LAND.length - gone);
    // red line
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#C2311F";
    ctx.shadowColor = "rgba(230,72,44,0.55)";
    ctx.shadowBlur = 10 + sp * 12;
    ctx.lineWidth = 7;
    ctx.beginPath();
    for (let i = 0; i < Math.min(placed, alive); i++) {
      const P = pos(i);
      if (i === 0) ctx.moveTo(P.x, P.y);
      else ctx.lineTo(P.x, P.y);
    }
    // brush lead toward the next stone (draws in during the 0.25 s before it lands)
    if (placed >= 2 && placed < LAND.length && t < UNDRAW_T0) {
      const nt = LAND[placed];
      const lead = prog(t, nt - 0.3, nt, ease.inOut);
      if (lead > 0) {
        const A = pos(placed - 1), B = pos(placed);
        ctx.lineTo(lerp(A.x, B.x, lead), lerp(A.y, B.y, lead));
      }
    }
    ctx.stroke();
    ctx.restore();
    // stones
    const r = CELL * 0.45;
    for (let i = 0; i < LAND.length; i++) {
      const tl = LAND[i];
      const land = prog(t, tl - 0.14, tl, ease.in);
      if (land <= 0) continue;
      const P = pos(i);
      const fade = i >= alive ? 0.28 : 1;
      const lostDim = lerp(1, 0.5, lost);
      stone(ctx, P.x, P.y, r, i % 2 === 0, land, fade * lostDim);
      const age = t - tl;
      if (age > 0 && age < 0.9 && i >= 2) ring(ctx, P.x, P.y, r + age * 70, (1 - age / 0.9) * 0.45, "22,20,15", 2);
    }
    if (t > 59.0) crowd(ctx, t, 59.0, 61.3, 0.85, 700);
  };

  const labels = [
    { c: "约", t: 40.0 },
    { c: "让", t: 44.0 },
    { c: "等", t: 48.0 },
    { c: "改", t: 49.5 },
  ];
  const mistA = prog(t, 59.5, 62, ease.in);
  return (
    <AbsoluteFill>
      <Paper />
      <CanvasLayer draw={draw} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 50% 50%, ${PAPER(0.5 * mistA)} 0%, ${PAPER(0.85 * mistA)} 100%)` }} />
      <BrushTitle text="每一步" vertical start={lf(36.6)} dur={10} size={92} out={lf(39.6)} style={{ left: 200, top: 220 }} />
      {labels.map((l, i) => {
        const next = labels[i + 1]?.t ?? 51.0;
        return (
          <div key={l.c} style={{ position: "absolute", left: 140 + (i % 2) * 1360, top: 260, transform: `scale(${1 + 0.18 * Math.exp(-Math.max(0, t - l.t) * 6)})` }}>
            <BrushTitle text={l.c} start={lf(l.t)} dur={4} size={280} out={lf(next - 0.25)} style={{ position: "relative" }} />
          </div>
        );
      })}
      <BrushTitle text="长久" vertical start={lf(50.6)} dur={8} size={120} out={lf(51.9)} style={{ left: 200, top: 260 }} />
      <BrushTitle text="你一步" vertical start={lf(52.05)} dur={6} size={110} out={lf(55.6)} style={{ left: 200, top: 220 }} />
      <BrushTitle text="我一步" vertical start={lf(53.0)} dur={6} size={110} out={lf(55.6)} style={{ left: 1610, top: 220 }} />
      <BrushTitle text="一个不回" vertical start={lf(56.4)} dur={10} size={84} out={lf(61.5)} style={{ left: 1660, top: 180 }} />
      <BrushTitle text="一个不问" vertical start={lf(57.6)} dur={10} size={84} out={lf(61.5)} style={{ left: 1550, top: 180 }} />
    </AbsoluteFill>
  );
};
