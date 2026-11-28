import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { CYBER_GRID } from "../lib/shaders";
import { GlitchText, Hud, Center, typed } from "../lib/Type";
import { kickAt, hash, clamp, easeInExpo } from "../lib/util";
import { COLORS } from "../timeline";

// Warm → cold via pixel-sorting melt (atlas:pixel-sorting): warm columns
// sort/drip downward at different speeds, revealing the cyan grid world.
const Melt: React.FC<{ f: number }> = ({ f }) => {
  const cols = 72;
  const t = clamp((f - 480) / 20);
  if (t >= 1) return null;
  return (
    <AbsoluteFill>
      {Array.from({ length: cols }).map((_, i) => {
        const sp = 0.4 + hash(i * 1.9) * 1.6;
        const y = easeInExpo(clamp(t * sp)) * 2100;
        const hue = hash(i * 4.1);
        const bg = `linear-gradient(180deg, ${hue > 0.5 ? "#FF2E3F" : "#FF7A1A"} 0%, #FFD3A8 ${40 + hue * 40}%, rgba(0,240,255,.9) 100%)`;
        return (
          <div
            key={i}
            style={{ position: "absolute", left: (i * 1080) / cols, width: 1080 / cols + 1, top: y, height: 1920, background: bg, opacity: 1 - t * 0.3 }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const S05_AIQuestion: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const local = f - 480;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={CYBER_GRID} time={f / 30} uniforms={{ uKick: k, uSpeed: 1.2, uHorizon: 0.42, uBright: clamp(local / 10) }} />
      <Hud style={{ position: "absolute", top: 300, left: 90 }} color={COLORS.cyan}>
        {typed("// 02  MACHINE", local - 4, 1)}
      </Hud>
      {f >= 486 && (
        <Center y={960}>
          <GlitchText text="那 AI 呢？" size={150} age={f - 486} seed={f} color={COLORS.coldHi} glitch={k * 0.3} />
        </Center>
      )}
      {f >= 510 && (
        <Center y={1190}>
          <GlitchText text="它只有一个欲望：" size={70} age={f - 510} seed={f + 5} color={COLORS.cyan} glitch={k * 0.2} />
        </Center>
      )}
      <Melt f={f} />
    </AbsoluteFill>
  );
};
