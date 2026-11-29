import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, W, H, CanvasLayer, Mono, prog, ease, seeded } from "../lib/core";
import { GearShift } from "../lib/gear";

// 56–61 s. Release. The red override lines from S06 return — the cursor
// lets go and floats away, and the lines relax into one calm cyan wave.
// Final quote + the signature device's closing beat: 权限已归还.
const LINES = 14;
const RELAX = [8, 70];
const Q1 = 6;
const Q2 = 38;
const RET = 45; // 55.5 shimmer

const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export const S10Release: React.FC<{ at: number }> = () => {
  const f = useCurrentFrame();
  const relax = prog(f, RELAX[0], RELAX[1], ease.inOut);
  const letgo = prog(f, 4, 40, ease.in);

  const lines = (ctx: CanvasRenderingContext2D, lf: number) => {
    const r = prog(lf, RELAX[0], RELAX[1], ease.inOut);
    const [cr, cg, cb] = mix([255, 45, 85], [57, 243, 255], r);
    for (let L = 0; L < LINES; L++) {
      ctx.beginPath();
      ctx.strokeStyle = `rgba(${cr},${cg},${cb},${L === 0 ? 1 : 0.5 * (1 - r) + 0.12})`;
      ctx.lineWidth = L === 0 ? 5 : 2;
      ctx.shadowColor = `rgb(${cr},${cg},${cb})`;
      ctx.shadowBlur = 16;
      const off = (L - LINES / 2) * 26 * (1 - r);
      for (let x = 0; x <= W; x += 4) {
        const t = x * 0.01 + lf * 0.035;
        const calm = 1040 + Math.sin(t) * 60 + Math.sin(t * 0.5 + 2) * 20;
        const n = (seeded(`r${L}-${Math.floor(x / 10)}-${Math.floor(lf / 2)}`) - 0.5) * 320 * (1 - r);
        const y = calm + off + n;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  };

  // released cursor floats up and fades, outline only
  const cx = 540 + letgo * 120, cy = 1040 - letgo * 700;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 55%, rgba(57,243,255,${0.04 + 0.1 * relax}) 0%, ${C.void} 65%)` }}>
      <CanvasLayer draw={lines} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 1 - letgo }}>
        <g transform={`translate(${cx},${cy}) rotate(${letgo * 25})`}>
          <path d="M0 0 L0 64 L16 49 L28 76 L40 70 L28 44 L50 44 Z" fill={letgo > 0.05 ? "none" : C.red} stroke={C.white} strokeWidth={3} />
        </g>
      </svg>

      <div style={{ position: "absolute", top: 340, width: W, textAlign: "center", fontFamily: SANS, color: C.white }}>
        <div
          style={{
            fontSize: 200,
            fontWeight: 900,
            letterSpacing: 30,
            opacity: prog(f, Q1, Q1 + 14),
            filter: `blur(${(1 - prog(f, Q1, Q1 + 14)) * 14}px)`,
            textShadow: `0 0 60px rgba(57,243,255,${0.25 + 0.35 * relax})`,
          }}
        >
          放手，
        </div>
        <div style={{ fontSize: 92, fontWeight: 800, letterSpacing: 8, marginTop: 30, opacity: prog(f, Q2, Q2 + 16), transform: `translateY(${(1 - prog(f, Q2, Q2 + 16, ease.out)) * 30}px)` }}>
          才是<span style={{ color: C.cyan }}>最高级</span>的控制。
        </div>
      </div>

      {/* the lever goes back to AUTO (57.0 s, clunk_soft) */}
      <div style={{ position: "absolute", top: 1130, width: W, display: "flex", justifyContent: "center", opacity: prog(f, 18, 26) }}>
        <GearShift p={1 - prog(f, 30, 38, ease.back)} scale={0.5} />
      </div>
      {/* signature device closes */}
      <div style={{ position: "absolute", top: 1300, width: W, display: "flex", justifyContent: "center", opacity: prog(f, RET, RET + 10) }}>
        <div style={{ border: `3px solid ${C.cyan}`, padding: "12px 30px", transform: `rotate(-3deg) scale(${1.4 - 0.4 * prog(f, RET, RET + 8, ease.back)})` }}>
          <Mono style={{ fontSize: 30, letterSpacing: 6 }}>{"已切回 AUTO · 睡觉交还给身体"}</Mono>
        </div>
      </div>
    </AbsoluteFill>
  );
};
