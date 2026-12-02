import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShaderCanvas } from "../../ShaderCanvas";
import { GLSL_HAND, GLSL_HEADER, GLSL_NOISE, GLSL_SDF, GLSL_THERMAL_LUT } from "../../glsl/common";

/**
 * Shots 8–9 (12s): the palm print rises into a full thermal hand, then a very
 * slow push-in toward the palm while "307°" is spoken.
 * Uniforms: uWarm 0..1 (warm-up from 30° to 37°), uPush 0..1 (zoom), uHeart (heartbeat pulse 0..1)
 */
export const THERMAL_HAND_FRAGMENT =
  GLSL_HEADER +
  `
uniform float uWarm;
uniform float uPush;
uniform float uHeart;
` +
  GLSL_THERMAL_LUT +
  GLSL_NOISE +
  GLSL_SDF +
  GLSL_HAND +
  `
void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;
  // slow push-in toward the palm centre
  vec2 focus = vec2(0.0, -0.06);
  uv = focus + (uv - focus) / mix(1.0, 1.32, uPush);

  float breath = 0.5 + 0.5 * sin(iTime * 1.65 - 0.6);
  float conv = fbm2(uv * 4.4 - vec2(0.0, iTime * 0.42));
  float fine = noise2(uv * 11.0 - vec2(0.0, iTime * 0.85));
  vec2 w = uv + vec2((conv - 0.5) * 0.014, (fine - 0.5) * 0.010);

  vec2 hp = w - vec2(0.0, 0.02 + breath * 0.008);
  float d = sdHand(hp);

  float interior = handInteriorHeat(hp, d);
  interior += fbm2(uv * 7.5 + vec2(0.0, iTime * 0.08)) * 0.06 * step(d, 0.0);
  interior += uHeart * 0.05 * exp(-handPalmDist(hp) * 5.0) * step(d, 0.0);

  float nearHalo = exp(-max(0.0, d) * (9.0 - breath * 1.0)) * 0.50;
  float farHalo  = exp(-max(0.0, d) * 2.6) * (0.22 + breath * 0.04 + uHeart * 0.03);
  float temp = max(interior, nearHalo + farHalo);
  temp += (conv - 0.5) * 0.05 * farHalo;

  // 30° -> 37°: overall heat lifts as the scene warms up
  temp *= mix(0.62, 1.0, uWarm);

  // subtitle-side vignette
  temp *= mix(0.70, 1.0, smoothstep(-0.98, -0.42, uv.y));

  vec3 col = thermalLUT(temp);
  float grain = (hash21(gl_FragCoord.xy + floor(iTime * 30.0) * vec2(17.3, 9.7)) - 0.5) * 0.03;
  col += grain * (0.45 + 0.55 * temp);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Heartbeat envelope: lub-dub at ~1 Hz, starting `startSec` into the scene. */
export function heartbeat(t: number, startSec: number, bpm = 60): number {
  if (t < startSec) return 0;
  const period = 60 / bpm;
  const ph = ((t - startSec) % period) / period;
  const lub = Math.exp(-Math.pow((ph - 0.02) / 0.035, 2));
  const dub = 0.6 * Math.exp(-Math.pow((ph - 0.2) / 0.035, 2));
  return lub + dub;
}

export const ThermalHandScene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  const uWarm = interpolate(frame, [0, 100, 140], [0, 0.85, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const uPush = interpolate(frame, [150, 360], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const uHeart = heartbeat(t, 140 / 30);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      <ShaderCanvas fragmentShader={THERMAL_HAND_FRAGMENT} uniforms={{ uWarm, uPush, uHeart }} />
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 340,
          background: "linear-gradient(to top, rgba(7,8,13,0.78) 0%, rgba(7,8,13,0.35) 55%, rgba(7,8,13,0) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
