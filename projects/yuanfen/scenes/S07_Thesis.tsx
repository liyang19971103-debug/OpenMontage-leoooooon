import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { BrushTitle, C, CanvasLayer, FPS, INK, Paper, Seal, clamp, ease, kickPulse, lerp, prog } from "../lib/core";
import { paintBridgeScene } from "../lib/landscape";

// 62–76 s. A 宣纸手卷 unrolls (素材库 motion:394243): the left half is painted —
// the two figures on the bridge (缘分让你们相遇); the right half is blank paper.
// 剩下的，— the camera moves onto the blank part, a brush hovers, and on the 68 s
// downbeat it writes 事在人为 there. Seal on 69.6; 70.8 pull back to the whole scroll (后来的故事…).
const SX = 110, SY = 250, SW = 1700, SH = 580;
const PAINT_W = 930;

const Brush: React.FC<{ x: number; y: number; rot: number; o: number }> = ({ x, y, rot, o }) => (
  <svg width={60} height={520} viewBox="0 0 60 520" style={{ position: "absolute", left: x - 30, top: y - 500, transform: `rotate(${rot}deg)`, transformOrigin: "30px 500px", opacity: o }}>
    <defs>
      <linearGradient id="bamboo" x1="0" x2="1">
        <stop offset="0" stopColor="#5a4630" />
        <stop offset="0.45" stopColor="#a68a5e" />
        <stop offset="1" stopColor="#4a3824" />
      </linearGradient>
    </defs>
    <rect x="21" y="0" width="18" height="400" rx="6" fill="url(#bamboo)" />
    <rect x="19" y="130" width="22" height="6" fill="#3b2c1c" opacity="0.6" />
    <rect x="18" y="392" width="24" height="26" rx="4" fill="#2a2119" />
    <path d="M18 416 C 14 450, 22 488, 30 512 C 38 488, 46 450, 42 416 Z" fill={C.ink} />
  </svg>
);

export const S07Thesis: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = (at + f) / FPS;
  const lf = (s: number) => Math.round(s * FPS) - at;
  const k = kickPulse(at + f);
  const unroll = prog(t, 62.1, 63.5, ease.inOut);
  const toBlank = prog(t, 65.4, 67.2, ease.inOut) * (1 - prog(t, 70.8, 73.6, ease.inOut));
  const hit = t >= 68 ? Math.exp(-(t - 68) / 0.2) : 0;

  const draw = (ctx: CanvasRenderingContext2D) => {
    paintBridgeScene(ctx, {
      t, cam: { x: 960, y: 600, z: 0.64 + prog(t, 62, 76, ease.soft) * 0.06 }, ax: 931, bx: 985, walkA: 0, walkB: 0.4,
      W: PAINT_W, H: SH, thread: "none",
    });
  };

  // camera: whole scroll → blank right half
  const camS = lerp(1, 1.32, toBlank) + hit * 0.04 + k * 0.01;
  const camX = lerp(0, -380, toBlank);
  const revealW = SW * unroll;
  const brushIn = prog(t, 66.2, 67.4, ease.out) * (1 - prog(t, 69.6, 70.3, ease.in));
  const writeP = prog(t, 68.0, 69.3, ease.inOut);
  const bx = lerp(1180, 1700, writeP) + Math.sin(writeP * Math.PI * 4) * 30;
  const by = lerp(470, 560, writeP) + Math.sin(writeP * Math.PI * 8) * 40 - (1 - prog(t, 66.2, 67.4)) * 200;

  return (
    <AbsoluteFill style={{ background: "#2A241C" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, #4A3F31 0%, #1E1A14 100%)" }} />
      <AbsoluteFill style={{ transform: `translateX(${camX}px) scale(${camS})`, transformOrigin: "1425px 540px" }}>
        {/* scroll paper */}
        <div
          style={{
            position: "absolute",
            left: SX,
            top: SY,
            width: SW,
            height: SH,
            clipPath: `inset(0 ${(SW - revealW) / 2}px 0 ${(SW - revealW) / 2}px)`,
            boxShadow: `0 30px 60px rgba(0,0,0,0.45)`,
            overflow: "hidden",
          }}
        >
          <div style={{ position: "absolute", inset: 0 }}>
            <Paper tone={C.paper} />
          </div>
          <div style={{ position: "absolute", left: 30, top: 0, width: PAINT_W, height: SH, WebkitMaskImage: "linear-gradient(90deg, #000 85%, transparent 100%)" }}>
            <CanvasLayer draw={draw} width={PAINT_W} height={SH} />
          </div>
          {/* mounting borders */}
          <div style={{ position: "absolute", inset: 0, border: `14px solid ${INK(0.07)}`, outline: `2px solid ${INK(0.15)}`, outlineOffset: -18 }} />
        </div>
        {/* rollers */}
        {[-1, 1].map((s) => (
          <div
            key={s}
            style={{
              position: "absolute",
              left: SX + SW / 2 + (s * revealW) / 2 - 18,
              top: SY - 34,
              width: 36,
              height: SH + 68,
              borderRadius: 18,
              background: "linear-gradient(90deg, #2b1f14, #7a5b3a 45%, #3a2a1a)",
              boxShadow: "0 10px 24px rgba(0,0,0,0.5)",
            }}
          />
        ))}
        {/* 事在人为 written into the blank half */}
        <BrushTitle text="事在人为" start={lf(68.0)} dur={22} size={170} letterSpacing={0.05} line
          style={{ left: 1075, top: 455, transform: `scale(${1 + hit * 0.06})` }} />
        <Seal text="人为" start={lf(69.6)} size={84} style={{ left: 1690, top: 690 }} />
        <Brush x={bx} y={by} rot={lerp(-14, 10, writeP)} o={brushIn} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: `rgba(255,240,220,${clamp(hit * 0.35)})`, mixBlendMode: "screen" }} />
    </AbsoluteFill>
  );
};
