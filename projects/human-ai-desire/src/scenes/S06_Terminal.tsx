import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { CYBER_GRID } from "../lib/shaders";
import { GlitchText, Center, MONO, typed } from "../lib/Type";
import { kickAt, clamp, easeOutCubic, hash } from "../lib/util";
import { COLORS } from "../timeline";

// ANSI terminal (atlas:ansi-16-color-terminal) + oscilloscope trace of the loss
// curve (atlas:oscilloscope-art) diving to zero on the blip at f585.
const lossAt = (x: number) => 0.97 * Math.exp(-x * 4.2) * (1 + 0.18 * Math.sin(x * 38) * (1 - x)) + 0.0;

export const S06_Terminal: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const local = f - 540;
  const draw = clamp((f - 552) / 33);
  const W = 840;
  const Hh = 300;
  const pts: string[] = [];
  const steps = 160;
  for (let i = 0; i <= steps * draw; i++) {
    const x = i / steps;
    const jit = (hash(i * 3 + Math.floor(f / 2)) - 0.5) * 6 * (1 - x);
    pts.push(`${(x * W).toFixed(1)},${(Hh - lossAt(x) * Hh * 0.92 + jit).toFixed(1)}`);
  }
  const lossVal = f >= 585 ? 0 : lossAt(draw);
  const zero = f >= 585;
  const zAge = f - 585;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={CYBER_GRID} time={f / 30} uniforms={{ uKick: k, uSpeed: 0.6, uHorizon: 0.2, uBright: 0.55 }} />
      <div
        style={{
          position: "absolute",
          left: 90,
          right: 90,
          top: 400,
          height: 660,
          border: `2px solid rgba(0,240,255,.55)`,
          background: "rgba(2,10,16,.82)",
          boxShadow: `0 0 40px rgba(0,240,255,.25), inset 0 0 60px rgba(0,240,255,.08)`,
          padding: "34px 40px",
          fontFamily: MONO,
          color: COLORS.coldHi,
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 22, color: "rgba(0,240,255,.7)", letterSpacing: 3 }}>
          <span>AI://objective</span>
          <span>{`epoch ${String(Math.floor(draw * 9999)).padStart(4, "0")}`}</span>
        </div>
        <div style={{ fontSize: 46, marginTop: 30, fontWeight: 800 }}>
          <span style={{ color: COLORS.cyan }}>{"> "}</span>
          {typed("ai.desire()", local, 1.1)}
        </div>
        <div style={{ fontSize: 46, marginTop: 8, fontWeight: 800, color: "#9FF8FF" }}>
          {typed("  return minimize(loss)", local - 12, 0.7)}
          <span style={{ opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: COLORS.cyan }}>▌</span>
        </div>
        <svg width={W} height={Hh} style={{ marginTop: 40, overflow: "visible" }}>
          {[0, 1, 2, 3].map((i) => (
            <line key={i} x1={0} x2={W} y1={(i * Hh) / 3} y2={(i * Hh) / 3} stroke="rgba(0,240,255,.12)" strokeWidth={1} />
          ))}
          <line x1={0} x2={W} y1={Hh} y2={Hh} stroke="rgba(0,240,255,.5)" strokeWidth={2} />
          <polyline points={pts.join(" ")} fill="none" stroke={COLORS.cyan} strokeWidth={10} opacity={0.25} style={{ filter: "blur(6px)" }} />
          <polyline points={pts.join(" ")} fill="none" stroke={COLORS.coldHi} strokeWidth={3.5} />
          {zero && <circle cx={W} cy={Hh} r={10 + 30 * Math.exp(-zAge / 6)} fill="none" stroke={COLORS.cyan} strokeWidth={3} />}
        </svg>
        <div style={{ fontSize: 30, marginTop: 18, color: zero ? COLORS.cyan : "rgba(230,253,255,.8)", fontWeight: 800 }}>
          {`loss = ${lossVal.toFixed(4)}`}
        </div>
      </div>
      {zero && (
        <>
          <Center y={1270}>
            <GlitchText text="loss → 0" size={150} font={MONO} weight={800} age={zAge} seed={f} color={COLORS.coldHi} glitch={k * 0.2} />
          </Center>
          <Center y={1440}>
            <GlitchText text="让误差，归零。" size={66} age={zAge - 3} seed={f + 2} color={COLORS.cyan} slam={false} />
          </Center>
        </>
      )}
      {!zero && (
        <Center y={1300}>
          <div style={{ fontFamily: MONO, fontSize: 30, color: "rgba(0,240,255,.6)", letterSpacing: 6, opacity: easeOutCubic(clamp(local / 10)) }}>
            OPTIMIZING ...
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};
