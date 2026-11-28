import React from "react";
import { AbsoluteFill } from "remotion";
import { ParticleField, infinity } from "../lib/Particles";
import { GlitchText, Center, ZH, MONO, typed } from "../lib/Type";
import { clamp, prog, pulse, sinceKick, easeOutCubic } from "../lib/util";
import { COLORS } from "../timeline";

// f1140–1199: total silence, then 「够了」 on a single heartbeat.
export const S11_Enough: React.FC<{ f: number }> = ({ f }) => {
  const age = f - 1150;
  const beat = f >= 1155 ? f - 1155 : -1;
  const ring = beat >= 0 ? beat / 40 : 0;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {beat >= 0 && (
        <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
          <circle cx={540} cy={960} r={120 + ring * 700} fill="none" stroke={COLORS.red} strokeWidth={3} opacity={clamp(1 - ring)} />
          <circle cx={540} cy={960} r={100 + ring * 520} fill="none" stroke={COLORS.cyan} strokeWidth={2} opacity={clamp(1 - ring) * 0.8} />
        </svg>
      )}
      {age >= 0 && (
        <Center y={960}>
          <div
            style={{
              fontFamily: ZH,
              fontWeight: 900,
              fontSize: 150,
              color: COLORS.white,
              letterSpacing: 8,
              opacity: easeOutCubic(clamp(age / 6)),
              transform: `scale(${1.04 - 0.04 * clamp(age / 20) + (beat >= 0 ? 0.05 * Math.exp(-beat / 4) : 0)})`,
              textShadow: "0 0 40px rgba(244,246,250,.35)",
            }}
          >
            「够了」
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};

export const S12_Outro: React.FC<{ f: number }> = ({ f }) => {
  const hb = pulse(sinceKick(f), 10);
  const partA = f < 1295;
  const fadeA = 1 - prog(f, 1284, 1295);
  const endFade = 1 - prog(f, 1372, 1380) * 0.6;
  return (
    <AbsoluteFill style={{ background: "#000", opacity: endFade }}>
      <div style={{ position: "absolute", inset: 0, opacity: 0.6 + hb * 0.3, transform: `scale(${1 + hb * 0.03})` }}>
        <ParticleField f={f} start={1190} converge={40} count={1000} curve={infinity(380, 540, 1500)} colors={[COLORS.red, COLORS.cyan, COLORS.white]} flow={0.012} spread={30} size={3.2} opacity={1} />
      </div>
      {partA && (
        <div style={{ opacity: fadeA }}>
          <Center y={820}>
            <GlitchText text="能对欲望说「够了」的，" size={70} age={f - 1200} seed={f} slam={false} color="rgba(244,246,250,.85)" />
          </Center>
          {f >= 1230 && (
            <Center y={990}>
              <GlitchText text="只剩你自己。" size={128} age={f - 1230} seed={f + 1} color={COLORS.white} glitch={hb * 0.15} />
            </Center>
          )}
        </div>
      )}
      {!partA && (
        <>
          <Center y={820}>
            <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 62, color: "rgba(244,246,250,.7)", opacity: clamp((f - 1295) / 6) }}>所以——</div>
          </Center>
          <Center y={990}>
            <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 128, color: COLORS.white, whiteSpace: "pre" }}>
              {typed("你，想要什么？", f - 1305, 2.6)}
              <span style={{ color: COLORS.cyan, opacity: Math.floor(f / 9) % 2 === 0 ? 1 : 0.1, fontFamily: MONO }}>▌</span>
            </div>
          </Center>
          {f >= 1335 && (
            <Center y={1240}>
              <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: COLORS.warmHi, opacity: clamp((f - 1335) / 8) }}>
                ↓ 在评论区写下你的答案
              </div>
            </Center>
          )}
        </>
      )}
    </AbsoluteFill>
  );
};
