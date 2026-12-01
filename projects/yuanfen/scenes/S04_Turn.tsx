import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BRUSH, BrushTitle, C, CanvasLayer, FPS, H, Paper, Seal, W, ease, lerp, prog, shake } from "../lib/core";
import { dryBrush } from "../lib/ink";
import { paintBridgeScene } from "../lib/landscape";
import { drawEmbers } from "./S01_Hook";

// 28–36 s. 我们管这叫：缘分尽了 → the calligraphy 缘尽 is struck out by a vermilion
// brush (30.5). Flashback in pale ink: the bridge, the thread burning at the
// meeting (33.5) — 缘分在相遇那天就用完了.
const FLASH_T = 33.5;

export const S04Turn: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const lf = (s: number) => Math.round(s * FPS) - at;
  const strike = prog(t, 30.5, 30.75, ease.out);
  const hit = t >= 30.5 ? Math.exp(-(t - 30.5) / 0.15) : 0;
  const toFlash = prog(t, 32.3, 32.8, ease.inOut);
  const sh = shake(at + f, hit * 10);

  const drawStrike = (ctx: CanvasRenderingContext2D) => {
    if (strike <= 0) return;
    const pts: [number, number][] = [];
    for (let k = 0; k <= 50; k++) {
      const u = k / 50;
      pts.push([lerp(620, 1330, u), lerp(640, 360, u) + Math.sin(u * 3) * 14]);
    }
    dryBrush(ctx, pts, 46, "rgba(194,49,31,0.95)", 21, strike);
  };

  const drawFlash = (ctx: CanvasRenderingContext2D) => {
    const burn = prog(t, FLASH_T, FLASH_T + 0.7, ease.out);
    const cam = { x: 960, y: 600, z: lerp(1.9, 1.5, prog(t, 32.5, 36, ease.soft)) };
    const res = paintBridgeScene(ctx, {
      t, cam, ax: 931, bx: 985, walkA: 0, walkB: 0.4, W, H,
      thread: t < FLASH_T ? "slack" : "burn", threadLen: 660, burn, glow: 18, inkAlpha: 0.55,
    });
    if (t >= FLASH_T && res.P) drawEmbers(ctx, res.P, t, FLASH_T, 0.7);
  };

  return (
    <AbsoluteFill>
      <Paper />
      <AbsoluteFill style={{ opacity: 1 - toFlash, transform: `translate(${sh.x}px, ${sh.y}px) scale(${1 + prog(t, 28, 32.3, ease.soft) * 0.05})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 250, display: "flex", justifyContent: "center", gap: 40 }}>
          <div style={{ position: "relative", width: 640, height: 320 }}>
            <BrushTitle text="缘尽" start={lf(28.3)} dur={12} size={300} letterSpacing={0.06}
              style={{ left: 0, top: 0, opacity: 1 - prog(t, 30.5, 32.0) * 0.7, filter: `blur(${prog(t, 30.7, 32.2) * 3}px)` }} />
          </div>
        </div>
        <CanvasLayer draw={drawStrike} />
        <div style={{ position: "absolute", left: 1320, top: 640, fontFamily: BRUSH, fontSize: 64, color: C.vermilion, opacity: prog(t, 30.9, 31.3), transform: `rotate(-8deg)` }}>不是</div>
      </AbsoluteFill>
      <AbsoluteFill style={{ opacity: toFlash }}>
        <Paper tone={C.paperWarm} dark={0.12} />
        <CanvasLayer draw={drawFlash} style={{ filter: "sepia(0.25) contrast(0.95)" }} />
        <BrushTitle text="相遇即止" vertical start={lf(34.0)} dur={14} size={96} style={{ left: 1560, top: 170 }} />
        <Seal text="缘" start={lf(35.0)} size={70} style={{ left: 1574, top: 610 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
