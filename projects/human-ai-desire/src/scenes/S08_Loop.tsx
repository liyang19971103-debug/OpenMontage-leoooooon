import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { DROSTE } from "../lib/shaders";
import { GlitchText, Center, ZH, MONO, Hud } from "../lib/Type";
import { kickAt, snareAt, clamp } from "../lib/util";
import { COLORS } from "../timeline";

// The feedback loop. Lap period halves every bar (60 → 30 → 15 frames …),
// riding the accelerating snare roll. Background: Droste recursion tunnel.
export const lapsAt = (f: number) => (Math.pow(2, (f - 720) / 60) - 1) / Math.LN2;
const rateAt = (f: number) => Math.pow(2, (f - 720) / 60) / 60; // laps per frame

const NODES = [
  { a: -Math.PI / 2, text: "你想要", c: COLORS.red },
  { a: 0, text: "AI 给你", c: COLORS.cyan },
  { a: Math.PI / 2, text: "你想要更多", c: COLORS.red },
  { a: Math.PI, text: "AI 更强", c: COLORS.cyan },
];

export const S08_Loop: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const sn = snareAt(f);
  const laps = lapsAt(f);
  const rate = rateAt(f);
  const theta = -Math.PI / 2 + laps * Math.PI * 2;
  const cx = 540;
  const cy = 980;
  const R = 330;
  const trail = Math.min(Math.PI * 1.7, 0.35 + rate * 40);
  const dots = 40;
  const heat = clamp((f - 720) / 180);
  const round = Math.floor(laps) + 1;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={DROSTE} time={f / 30} uniforms={{ uPhase: laps * 1.6, uSpin: laps * 0.2, uKick: k, uHeat: heat }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 51%, rgba(4,5,10,.95) 0%, rgba(4,5,10,.82) 30%, rgba(4,5,10,.35) 62%)` }} />
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(244,246,250,.25)" strokeWidth={2} strokeDasharray="6 10" />
        {/* arrowheads on the ring */}
        {NODES.map((n, i) => {
          const a = n.a + Math.PI / 4;
          const x = cx + R * Math.cos(a);
          const y = cy + R * Math.sin(a);
          const rot = (a * 180) / Math.PI + 90;
          return <path key={i} d="M -12 -10 L 10 0 L -12 10 Z" fill="rgba(244,246,250,.6)" transform={`translate(${x} ${y}) rotate(${rot - 90})`} />;
        })}
        {Array.from({ length: dots }).map((_, i) => {
          const a = theta - (i / dots) * trail;
          const o = 1 - i / dots;
          const col = Math.cos(a) > 0 ? COLORS.cyan : COLORS.red;
          return <circle key={i} cx={cx + R * Math.cos(a)} cy={cy + R * Math.sin(a)} r={14 * o + 2} fill={col} opacity={o * 0.9} />;
        })}
        <circle cx={cx + R * Math.cos(theta)} cy={cy + R * Math.sin(theta)} r={22} fill="#fff" style={{ filter: "blur(2px)" }} />
      </svg>
      {NODES.map((n, i) => {
        // highlight when the comet passes
        let d = Math.abs(((theta - n.a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
        const hl = Math.exp(-(d * d) / 0.08);
        const x = cx + (R + 0) * Math.cos(n.a);
        const y = cy + (R + 0) * Math.sin(n.a);
        const horiz = Math.abs(Math.cos(n.a)) > 0.5;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: horiz ? (Math.cos(n.a) > 0 ? x - 160 : x - 30) : x - 170,
              width: horiz ? 190 : 340,
              top: y + (horiz ? -36 : Math.sin(n.a) < 0 ? -110 : 40),
              textAlign: "center",
              fontFamily: ZH,
              fontWeight: 900,
              fontSize: horiz ? 46 : 58,
              color: hl > 0.3 ? "#fff" : n.c,
              textShadow: `0 0 ${10 + hl * 40}px ${n.c}`,
              transform: `scale(${1 + hl * 0.25})`,
              background: "rgba(4,5,10,.82)",
              padding: "6px 0",
            }}
          >
            {n.text}
          </div>
        );
      })}
      <Center y={cy}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontFamily: MONO, fontSize: 24, color: "rgba(244,246,250,.6)", letterSpacing: 6 }}>LOOP</div>
          <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 96, color: COLORS.white, transform: `scale(${1 + sn * 0.12})` }}>
            第{round}轮
          </div>
        </div>
      </Center>
      <Hud style={{ position: "absolute", top: 300, left: 90 }} color={COLORS.white}>
        {`speed x${(rate * 60).toFixed(1)}`}
      </Hud>
      <Center y={390}>
        <GlitchText text={f < 840 ? "于是——" : "越转越快"} size={84} age={f < 840 ? f - 722 : f - 840} seed={f} glitch={sn * 0.3} />
      </Center>
    </AbsoluteFill>
  );
};
