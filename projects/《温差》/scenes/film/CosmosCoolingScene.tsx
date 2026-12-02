import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { CosmicNoiseCursorScene } from "../CosmicNoiseCursorScene";

/**
 * Act 1 — 宇宙 (shots 1–3, 12s, scene-local frames 0–360). Reuses the v2 sample opening.
 *  1  0–120   nebula surfaces from black; the gold cursor is now a temperature needle lying dormant
 *  2  120–240 light arrives from deep in the frame; the needle swings upright
 *  3  240–360 light recedes, the nebula greys and thins, the needle falls; slow pull-back
 */
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const CosmosCoolingScene: React.FC = () => {
  const frame = useCurrentFrame();

  const fromBlack = interpolate(frame, [0, 70], [1, 0], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const needleAngle = interpolate(frame, [0, 120, 150, 240, 345], [-88, -88, 0, 0, -82], {
    ...clamp,
    easing: Easing.inOut(Easing.cubic),
  });

  // shot 2: the light burst
  const burst = interpolate(frame, [120, 136, 200, 240], [0, 1, 0.35, 0.12], { ...clamp, easing: Easing.out(Easing.quad) });
  const burstR = interpolate(frame, [120, 200], [40, 900], { ...clamp, easing: Easing.out(Easing.cubic) });

  // shot 3: cooling — colour drains, everything dims and slows
  const cool = interpolate(frame, [240, 350], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const sat = 1 - cool * 0.7;
  const bright = 1 + burst * 0.25 - cool * 0.42;
  const pullBack = interpolate(frame, [240, 360], [1, 0.9], { ...clamp, easing: Easing.inOut(Easing.quad) });

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: `saturate(${sat}) brightness(${bright})`, transform: `scale(${pullBack})` }}>
        <CosmicNoiseCursorScene voiceWindow={[4.4, 7.6]} needleAngle={needleAngle} zoomTo={1.12} zoomFrames={360} />
      </AbsoluteFill>

      {burst > 0.001 && (
        <AbsoluteFill
          style={{
            background: `radial-gradient(circle at 50% 45%, rgba(255,246,214,${0.85 * burst}) 0px, rgba(245,185,81,${0.35 * burst}) ${burstR * 0.35}px, rgba(42,59,255,${0.12 * burst}) ${burstR}px, rgba(7,8,13,0) ${burstR * 1.4}px)`,
            mixBlendMode: "screen",
          }}
        />
      )}

      {fromBlack > 0.001 && <AbsoluteFill style={{ backgroundColor: "#07080D", opacity: fromBlack }} />}
    </AbsoluteFill>
  );
};
