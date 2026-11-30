import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, W, FPS, CanvasLayer, Mono, prog, ease, heartPulse, seeded } from "../lib/core";

// 84–92 s. Breakdown. Drums gone. A single ring breathes at a resting
// 4-second cycle (the pace the viewer should copy tonight). Soft instruction,
// then the paradoxical line in hollow outline type: 我偏不睡.
const L1 = 9; // 84.3
const L2 = 165; // ~89.5 "我偏不睡" (end of L08)

export const S08Permit: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const hp = heartPulse(F);
  const breath = 0.5 - 0.5 * Math.cos(((F / FPS) * Math.PI * 2) / 4); // 4s cycle
  const fadeIn = prog(f, 0, 20, ease.inOut);
  const l2 = prog(f, L2, L2 + 22, ease.out);

  const dust = (ctx: CanvasRenderingContext2D, lf: number) => {
    for (let i = 0; i < 140; i++) {
      const x = seeded(`dx${i}`) * W;
      const y = (seeded(`dy${i}`) * 1900 - lf * (0.3 + seeded(`dv${i}`) * 0.6) + 1900) % 1900;
      ctx.fillStyle = `rgba(57,243,255,${0.08 + 0.18 * seeded(`da${i}`)})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + seeded(`ds${i}`) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  const R = 230 + breath * 90;
  return (
    <AbsoluteFill style={{ background: "#020308", opacity: fadeIn }}>
      <CanvasLayer draw={dust} />
      {/* breathing ring */}
      <div
        style={{
          position: "absolute",
          left: W / 2 - R,
          top: 800 - R,
          width: R * 2,
          height: R * 2,
          borderRadius: "50%",
          border: `${2 + hp * 2}px solid rgba(57,243,255,${0.35 + 0.35 * breath})`,
          boxShadow: `0 0 ${40 + 60 * breath}px rgba(57,243,255,${0.15 + 0.2 * breath}), inset 0 0 ${60 * breath}px rgba(57,243,255,0.12)`,
        }}
      />
      <Mono style={{ position: "absolute", top: 800 + R + 26, width: W, textAlign: "center", fontSize: 22, color: C.cyanDim, letterSpacing: 6 }}>
        {breath > 0.5 ? "INHALE" : "EXHALE"}
      </Mono>

      <div style={{ position: "absolute", top: 300, width: W, textAlign: "center", fontFamily: SANS, color: C.white, opacity: prog(f, L1, L1 + 18) * (1 - 0.55 * l2) }}>
        <div style={{ fontSize: 70, fontWeight: 300, letterSpacing: 14 }}>今晚躺下</div>
        <div style={{ fontSize: 70, fontWeight: 300, letterSpacing: 14, marginTop: 18, opacity: prog(f, L1 + 30, L1 + 48) }}>别催自己</div>
      </div>

      {/* hollow outline whisper */}
      <div
        style={{
          position: "absolute",
          top: 690,
          width: W,
          textAlign: "center",
          fontFamily: SANS,
          fontSize: 190,
          fontWeight: 900,
          letterSpacing: 18 * (1 + (1 - l2) * 0.6),
          color: "transparent",
          WebkitTextStroke: `3px rgba(57,243,255,${0.6 + 0.4 * breath})`,
          textShadow: `0 0 ${30 + 30 * breath}px rgba(57,243,255,0.35)`,
          opacity: l2,
          filter: `blur(${(1 - l2) * 12}px)`,
          transform: `scale(${0.96 + 0.04 * breath})`,
        }}
      >
        我偏不睡
      </div>
      {/* Rx callback: this is the line the prescription promised */}
      <div
        style={{
          position: "absolute",
          right: 120,
          top: 960,
          border: `4px solid ${C.cyan}`,
          padding: "8px 18px",
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: 34,
          color: C.cyan,
          letterSpacing: 4,
          transform: `rotate(-8deg) scale(${1.6 - 0.6 * prog(f, L2 + 14, L2 + 20, ease.back)})`,
          opacity: prog(f, L2 + 14, L2 + 18),
        }}
      >
        <span style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}>Rx</span> 用法
      </div>
      <Mono style={{ position: "absolute", top: 1240, width: W, textAlign: "center", fontSize: 24, color: C.grey, opacity: prog(f, L2 + 24, L2 + 40) }}>
        {"// SLEEP_REQUEST: 已撤回"}
      </Mono>
    </AbsoluteFill>
  );
};
