import React from "react";
import { AbsoluteFill } from "remotion";
import { ParticleField, infinity } from "../lib/Particles";
import { GlitchText, Hud, Center } from "../lib/Type";
import { kickAt, clamp } from "../lib/util";
import { COLORS } from "../timeline";

export const S04_Infinity: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const out = clamp((f - 468) / 12); // glitch-out toward the AI section
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 47%, rgba(255,46,63,.22) 0%, rgba(4,5,10,0) 55%)" }} />
      <ParticleField
        f={f}
        start={420}
        converge={22}
        curve={infinity(430, 540, 900)}
        colors={[COLORS.red, COLORS.ember, COLORS.warmHi, "#FF4D6D"]}
        flow={0.035}
        spread={34 + k * 40}
        jitter={out * 2}
        scatter={out * 0.6}
      />
      <Hud style={{ position: "absolute", top: 300, left: 90 }} color={COLORS.warmHi}>
        {"HUMAN.DESIRE  =  ∞"}
      </Hud>
      {f >= 432 && (
        <Center y={560}>
          <GlitchText text="人类的欲望" size={92} age={f - 432} seed={f} glitch={k * 0.2 + out} color={COLORS.white} />
        </Center>
      )}
      {f >= 444 && (
        <Center y={1290}>
          <GlitchText text="永远不够。" size={120} age={f - 444} seed={f + 7} glitch={k * 0.25 + out} color={COLORS.warmHi} />
        </Center>
      )}
    </AbsoluteFill>
  );
};
