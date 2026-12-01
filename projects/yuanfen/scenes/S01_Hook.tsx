import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrushTitle, C, CanvasLayer, FPS, H, Paper, PAPER, W, clamp, ease, kickPulse, lerp, prog, shake } from "../lib/core";
import { hash, splat } from "../lib/ink";
import { paintBridgeScene } from "../lib/landscape";

// 0–6 s. Two figures walk toward each other on the bridge; the red thread between
// them goes slack and droops. They touch at 3.0 s → the thread burns out from the
// middle, embers rise. 缘分 用完了 slams in on the drum.
export const MEET_T = 3.0;
export const walkPos = (t: number) => {
  const p = prog(t, -0.6, MEET_T, ease.soft);
  return { ax: lerp(650, 931, p), bx: lerp(1270, 985, p), walk: p * 7.2 };
};

export const drawEmbers = (ctx: CanvasRenderingContext2D, P: (u: number) => number[], t: number, t0: number, burnDur: number, n = 160) => {
  for (let i = 0; i < n; i++) {
    const u = hash(i, 5);
    const born = t0 + Math.abs(u - 0.5) * 2 * burnDur;
    const age = t - born;
    const life = 0.9 + hash(i, 6) * 1.4;
    if (age < 0 || age > life) continue;
    const k = age / life;
    const [x0, y0] = P(u);
    const x = x0 + (hash(i, 7) - 0.5) * 80 * k + Math.sin(age * 5 + i) * 6;
    const y = y0 - (40 + hash(i, 8) * 160) * k;
    const r = (1.2 + hash(i, 9) * 2.6) * (1 - k * 0.6);
    const hot = Math.max(0, 1 - k * 2.2);
    ctx.fillStyle = hot > 0 ? `rgba(255,${120 + 80 * hot},${50 + 40 * hot},${(1 - k) * 0.95})` : `rgba(40,36,30,${(1 - k) * 0.6})`;
    if (hot > 0.3) {
      ctx.shadowColor = "rgba(255,120,50,0.9)";
      ctx.shadowBlur = 10;
    } else ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
};

export const S01Hook: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const burn = prog(t, MEET_T, MEET_T + 0.7, ease.out);
  const punch = Math.exp(-Math.max(0, t - MEET_T) / 0.18) * (t >= MEET_T ? 1 : 0);
  const k = kickPulse(at + f);

  const draw = (ctx: CanvasRenderingContext2D) => {
    const { ax, bx, walk } = walkPos(t);
    // slow push toward the meeting, punch on contact, pull back to reveal the title
    const push = prog(t, 0, MEET_T, ease.inOut);
    const back = prog(t, MEET_T + 0.25, 5.2, ease.inOut);
    const sh = shake(at + f, punch * 9);
    const cam = {
      x: lerp(lerp(900, 958, push), 960, back) + sh.x,
      y: lerp(lerp(600, 640, push), 520, back) + sh.y,
      z: lerp(lerp(1.35, 2.35, push), 1.08, back) + punch * 0.08 + k * 0.006,
    };
    const res = paintBridgeScene(ctx, {
      t, cam, ax, bx, walkA: walk, walkB: walk + 0.4, W, H,
      thread: t < MEET_T ? "slack" : "burn",
      threadLen: 660,
      burn,
      glow: 14 + 10 * prog(t, 2.0, MEET_T),
    });
    if (t >= MEET_T && res.P) {
      // ember front at both burning ends
      if (burn < 1) {
        for (const u of [0.5 - burn * 0.5, 0.5 + burn * 0.5]) {
          const [x, y] = res.P(u);
          const g = ctx.createRadialGradient(x, y, 0, x, y, 26);
          g.addColorStop(0, "rgba(255,190,90,0.95)");
          g.addColorStop(1, "rgba(255,90,40,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, 26, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawEmbers(ctx, res.P, t, MEET_T, 0.7);
    }
  };

  const flash = clamp(punch * 0.6);
  return (
    <AbsoluteFill>
      <Paper />
      <CanvasLayer draw={draw} />
      <AbsoluteFill style={{ background: PAPER(flash), mixBlendMode: "screen" }} />
      <BrushTitle text="缘分用完了" start={Math.round(MEET_T * FPS - at) + 1} dur={12} size={200} out={sec2f(5.6) - at} letterSpacing={0.04}
        style={{ left: 0, right: 0, top: 80, justifyContent: "center" }} />
    </AbsoluteFill>
  );
};
const sec2f = (s: number) => Math.round(s * FPS);
