import React from "react";
import { AbsoluteFill } from "remotion";
import { ParticleField, infinity, zero } from "../lib/Particles";
import { GlitchText, Center, MONO, Hud } from "../lib/Type";
import { kickAt, clamp, easeOutExpo, prog } from "../lib/util";
import { COLORS } from "../timeline";

// Signature beat: ∞ (human) × 0 (AI) = ?
// f945–959 is the pre-drop silence: the frame freezes (time stops), only "?" breathes.
export const S09_Clash: React.FC<{ f: number }> = ({ f }) => {
  const frozen = f >= 945;
  const vf = Math.min(f, 944);
  const k = frozen ? 0 : kickAt(f);
  const inL = easeOutExpo(prog(vf, 900, 912));
  const infX = -300 + (280 + 300) * inL;
  const zX = 1400 - (1400 - 760) * inL;
  return (
    <AbsoluteFill style={{ background: COLORS.void, filter: frozen ? "grayscale(.6) brightness(.75)" : undefined }}>
      <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(255,46,63,.18) 0%, rgba(4,5,10,0) 45%, rgba(4,5,10,0) 55%, rgba(0,240,255,.18) 100%)" }} />
      <ParticleField f={vf} start={898} converge={12} count={1600} curve={infinity(190, infX, 900)} colors={[COLORS.red, COLORS.ember, COLORS.warmHi]} flow={0.06} spread={22 + k * 30} />
      <ParticleField f={vf} start={898} converge={12} count={1100} curve={zero(100, 150, zX, 900)} colors={[COLORS.cyan, COLORS.ion, COLORS.coldHi]} flow={0.07} spread={18 + k * 24} />
      <Hud style={{ position: "absolute", top: 640, left: 150 }} color={COLORS.warmHi} size={26}>
        {"HUMAN"}
      </Hud>
      <Hud style={{ position: "absolute", top: 640, right: 150 }} color={COLORS.cyan} size={26}>
        {"AI"}
      </Hud>
      {vf >= 915 && (
        <Center y={900}>
          <GlitchText text="×" size={140} font={MONO} weight={800} age={vf - 915} seed={vf} color={COLORS.white} />
        </Center>
      )}
      {vf >= 930 && (
        <Center y={1250}>
          <div style={{ transform: frozen ? `scale(${1 + 0.06 * Math.sin((f - 945) * 0.9)})` : undefined }}>
            <GlitchText text="= ?" size={220} font={MONO} weight={800} age={vf - 930} seed={vf} color={COLORS.white} glitch={k * 0.3} />
          </div>
        </Center>
      )}
      {vf >= 905 && (
        <Center y={1480}>
          <div style={{ fontFamily: MONO, fontSize: 30, letterSpacing: 6, color: "rgba(244,246,250,.65)", opacity: clamp((vf - 905) / 8) }}>
            {"∞ DESIRE  ×  0 LOSS"}
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};
