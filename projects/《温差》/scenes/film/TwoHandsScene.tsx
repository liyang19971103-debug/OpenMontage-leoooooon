import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShaderCanvas } from "../../ShaderCanvas";
import { GLSL_HAND, GLSL_HEADER, GLSL_NOISE, GLSL_SDF, GLSL_THERMAL_LUT } from "../../glsl/common";
import { heartbeat } from "./ThermalHandScene";

/**
 * Act 5 — 流向 (shots 10–13, 14s, scene-local frames 0–420).
 *  10  0–120   a cold, near-invisible hand enters from lower left
 *  11  120–270 fingertips touch; warmth flows from the warm hand into the cold one like ink in water
 *  12  270–360 the hands close together; both settle on one colour
 *  13  360–420 pull far back: the joined hands become the only warm star in the cosmos
 */
export const TWO_HANDS_FRAGMENT =
  GLSL_HEADER +
  `
uniform float uEnter;
uniform float uApproach;
uniform float uFlow;
uniform float uMerge;
uniform float uZoom;
uniform float uHeart;
` +
  GLSL_THERMAL_LUT +
  GLSL_NOISE +
  GLSL_SDF +
  GLSL_HAND +
  `
vec2 rotateCCW(vec2 v, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

const float ANG = 0.92;              // ~53° lean toward each other
const vec2  CONTACT = vec2(0.0, 0.06);
const float TIP = 0.318;             // middle fingertip height in hand space

void main() {
  vec2 uv0 = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;

  // shot 13: pull back far — the pair shrinks to a single point of warmth
  float zoom = mix(1.0, 11.0, uZoom * uZoom);
  vec2 centre = vec2(0.0, -0.05);
  vec2 uv = centre + (uv0 - centre) * zoom;

  float breath = 0.5 + 0.5 * sin(iTime * 1.65 - 0.6);
  float conv = fbm2(uv * 4.0 - vec2(0.0, iTime * 0.40));
  vec2 w = uv + vec2((conv - 0.5) * 0.012, 0.0);

  // contact pose: middle fingertips meet at CONTACT. approach > 1 slides palms together.
  vec2 tipA = rotateCCW(vec2(0.0, TIP), ANG);
  vec2 tipB = vec2(-tipA.x, tipA.y);
  float gap = 1.0 - uApproach;                    // 1 = apart, 0 = touching, <0 = overlapping
  vec2 posA = CONTACT - tipA + vec2(0.42, -0.20) * gap;
  vec2 posB = CONTACT - tipB + vec2(-0.42, -0.20) * gap;
  posB += vec2(-1.30, -0.75) * (1.0 - uEnter);      // B slides in from lower left

  // warm hand A (right side, leaning left)
  vec2 pA = rotateCCW(w - posA, -ANG);
  pA.y -= breath * 0.006;
  float dA = sdHand(pA);
  // cold hand B (left side, mirrored, leaning right)
  vec2 pB = rotateCCW(w - posB, ANG);
  pB.x = -pB.x;
  float dB = sdHand(pB);

  // --- heat ---
  float heatA = handInteriorHeat(pA, dA) * mix(1.0, 0.94, uFlow);

  // flow front spreads through B from the contact point, edge broken up like ink
  float ink = fbm2(uv * 5.5 + vec2(iTime * 0.25, -iTime * 0.18));
  float dc = length(uv - CONTACT) + (ink - 0.5) * 0.22;
  float R = uFlow * 1.25;
  float warmed = smoothstep(R, R - 0.22, dc);
  float insideB = smoothstep(0.010, -0.012, dB);
  float softB = smoothstep(0.030, -0.030, dB);     // the cold hand has no crisp rim
  float coldLevel = 0.19 + 0.04 * fbm2(pB * 9.0);
  float warmLevel = handInteriorHeat(pB, dB) / max(insideB, 1e-3) * 0.95;
  float heatB = mix(softB * coldLevel, insideB * warmLevel, warmed);

  // merge: one shared colour
  float shared = 0.80 + 0.04 * (1.0 - handPalmDist(pA));
  heatA = mix(heatA, step(dA, 0.0) * shared, uMerge * 0.6);
  heatB = mix(heatB, insideB * shared, uMerge);

  // heartbeat swells from the palm centre of A, later from both
  heatA += uHeart * 0.05 * exp(-handPalmDist(pA) * 5.0) * step(dA, 0.0);
  heatB += uHeart * 0.05 * uMerge * exp(-handPalmDist(pB) * 5.0) * insideB;

  float glowB = mix(0.10, 1.0, max(warmed * 0.8, uMerge));
  // forearms cool with distance from the palm, so the pull-back leaves only the hands glowing
  float armA = smoothstep(-1.5, -0.45, pA.y);
  float armB = smoothstep(-1.5, -0.45, pB.y);
  float keepA = mix(mix(0.55, 1.0, armA) * smoothstep(-3.4, -1.8, pA.y), armA, uZoom);
  float keepB = mix(mix(0.55, 1.0, armB) * smoothstep(-3.4, -1.8, pB.y), armB, uZoom);
  heatA *= keepA;
  heatB *= keepB;
  float haloA = (exp(-max(0.0, dA) * 9.0) * 0.46 + exp(-max(0.0, dA) * 2.6) * (0.20 + breath * 0.04)) * mix(0.35, 1.0, armA) * keepA;
  float haloB = (exp(-max(0.0, dB) * 9.0) * 0.46 + exp(-max(0.0, dB) * 2.6) * 0.20) * glowB * mix(0.35, 1.0, armB) * keepB;

  // a bright seam where the fingertips touch while heat is moving
  float seam = exp(-length(uv - CONTACT) * 16.0) * sin(3.14159 * clamp(uFlow, 0.0, 1.0)) * 0.22;

  float temp = max(max(heatA, heatB), max(haloA, haloB)) + seam;
  temp += (conv - 0.5) * 0.04 * max(haloA, haloB);
  temp *= mix(0.72, 1.0, smoothstep(-0.98, -0.42, uv0.y) + uZoom);

  vec3 col = thermalLUT(temp);

  // shot 13: the cosmos returns around the warm point
  if (uZoom > 0.0) {
    float neb = fbm2(uv0 * 1.6 + vec2(iTime * 0.03, 0.0));
    vec3 indigo = vec3(0.115, 0.095, 0.34);
    col += indigo * pow(neb, 1.6) * exp(-dot(uv0, uv0) * 0.9) * 1.4 * uZoom;
    vec2 g = floor(uv0 * 60.0);
    float h = hash21(g);
    float star = step(0.985, h) * smoothstep(0.08, 0.0, length(fract(uv0 * 60.0) - 0.5));
    col += vec3(0.62, 0.70, 1.0) * star * 0.7 * uZoom;
    float warmStar = exp(-length(uv0 - centre) * 22.0) * uZoom;
    col += vec3(1.0, 0.62, 0.30) * warmStar * 0.9;
  }

  float grain = (hash21(gl_FragCoord.xy + floor(iTime * 30.0) * vec2(17.3, 9.7)) - 0.5) * 0.03;
  col += grain * (0.45 + 0.55 * temp);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const io = Easing.inOut(Easing.cubic);

export function twoHandsUniforms(frame: number) {
  const t = frame / 30;
  const uEnter = interpolate(frame, [10, 110], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const uApproach = interpolate(frame, [0, 120, 175, 270, 330], [0.3, 0.3, 1.0, 1.0, 1.16], { ...clamp, easing: io });
  const uFlow = interpolate(frame, [175, 270], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const uMerge = interpolate(frame, [280, 350], [0, 1], { ...clamp, easing: io });
  const uZoom = interpolate(frame, [360, 420], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  // one heart until they hold hands; then the second joins and they fall into step
  const h1 = heartbeat(t, 0, interpolate(frame, [175, 270], [60, 54], clamp));
  const h2 = heartbeat(t + 0.17 * (1 - interpolate(frame, [300, 400], [0, 1], clamp)), 9.3, 54);
  const uHeart = Math.min(1, h1 * (frame < 120 ? 0.6 : 1) + (frame > 280 ? h2 : 0));
  return { uEnter, uApproach, uFlow, uMerge, uZoom, uHeart };
}

export const TwoHandsScene: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      <ShaderCanvas fragmentShader={TWO_HANDS_FRAGMENT} uniforms={twoHandsUniforms(frame)} />
    </AbsoluteFill>
  );
};
