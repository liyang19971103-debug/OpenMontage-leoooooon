import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShaderCanvas } from "../../ShaderCanvas";
import { GLSL_HAND, GLSL_HEADER, GLSL_NOISE, GLSL_SDF, GLSL_THERMAL_LUT } from "../../glsl/common";

/**
 * Act 3 — 生命 (shots 6–7, 10s, scene-local frames 0–300).
 *  6  0–150   camera passes into the droplet; the v2 Voronoi cells divide; one cell at the centre glows warm first
 *  7  150–300 warmth spreads, cold blue retreats to the edge; the network pulls back and gathers into the
 *             outline of a hand — the "palm print" — then hands off to the thermal palette of shot 8
 * Uniforms: uEnter, uWarmR (warm radius), uGather (→ hand outline), uThermal (→ thermal LUT)
 */
export const CELL_WARMING_FRAGMENT =
  GLSL_HEADER +
  `
uniform float uEnter;
uniform float uWarmR;
uniform float uGather;
uniform float uThermal;
` +
  GLSL_THERMAL_LUT +
  GLSL_NOISE +
  GLSL_SDF +
  GLSL_HAND +
  `
void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;
  float r = length(uv);
  float t = iTime;

  // cell density: divides over time, then the pull-back packs more cells in
  float scale = mix(3.0, 5.2, smoothstep(0.0, 5.0, t)) * mix(1.0, 2.4, uGather);
  vec2 st = uv * scale;
  vec2 ist = floor(st);
  vec2 fst = fract(st);

  float m1 = 8.0, m2 = 8.0;
  vec2 cellPt = vec2(0.0);
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 nb = vec2(float(x), float(y));
      vec2 pt = hash22(ist + nb);
      pt = 0.5 + 0.42 * sin(t * 1.6 + 6.2831 * pt);
      vec2 diff = nb + pt - fst;
      float d = length(diff);
      if (d < m1) { m2 = m1; m1 = d; cellPt = (ist + nb + pt) / scale; }
      else if (d < m2) { m2 = d; }
    }
  }
  float edge = m2 - m1;
  float membrane = smoothstep(0.10, 0.015, edge);
  float nucleus = smoothstep(0.24, 0.04, m1);

  // warmth spreads cell by cell from the centre
  float warm = smoothstep(uWarmR + 0.02, uWarmR - 0.20, length(cellPt));
  float pulse = 0.85 + 0.15 * sin(t * 2.4 - length(cellPt) * 6.0);

  vec3 voidCol = vec3(0.027, 0.031, 0.051);
  vec3 blue = vec3(0.165, 0.231, 1.0);
  vec3 violet = vec3(0.40, 0.14, 0.62);
  vec3 orange = vec3(1.0, 0.42, 0.10);
  vec3 gold = vec3(0.961, 0.725, 0.318);
  vec3 cream = vec3(1.0, 0.92, 0.80);

  vec3 edgeCol = mix(blue, mix(violet, orange, 0.55), warm);
  vec3 coreCol = mix(gold * 0.8, cream, warm);

  // masks: inside the droplet (shot 6) -> inside the hand outline (end of shot 7)
  float dropR = mix(0.36, 2.6, uEnter);
  float dropMask = smoothstep(dropR + 0.02, dropR - 0.02, r);
  vec2 hp = uv - vec2(0.0, 0.02);
  float dh = sdHand(hp);
  float handMask = smoothstep(0.035, -0.035, dh);
  float mask = mix(dropMask * smoothstep(1.55, 0.6, r * (1.0 - uEnter * 0.5)), handMask, uGather);

  vec3 col = voidCol;
  col += edgeCol * membrane * mask * (0.80 + 0.4 * warm) * pulse;
  col += coreCol * nucleus * mask * (0.45 + 0.45 * warm);
  col += mix(blue, orange, warm) * (1.0 - m1) * mask * 0.12;
  // soft warm bloom around the first living cells
  col += orange * exp(-r * 3.2) * smoothstep(0.0, 0.2, uWarmR) * (1.0 - uGather) * 0.18 * mask;
  // droplet rim on the way in
  col += vec3(0.30, 0.85, 0.95) * exp(-abs(r - dropR) * 60.0) * (1.0 - uEnter) * 0.9;

  // hand-off: blend into the exact thermal look shot 8 starts with (uWarm = 0 -> x0.62)
  float interior = handInteriorHeat(hp, dh);
  float halo = exp(-max(0.0, dh) * 9.0) * 0.50 + exp(-max(0.0, dh) * 2.6) * 0.22;
  float temp = max(interior, halo) * 0.62;
  temp *= mix(0.70, 1.0, smoothstep(-0.98, -0.42, uv.y));
  vec3 thermal = thermalLUT(temp);
  // the cell lines linger as a palm print inside the thermal hand
  thermal += cream * membrane * handMask * 0.10 * (1.0 - uThermal * 0.6);
  col = mix(col, thermal, uThermal);

  float grain = (hash21(gl_FragCoord.xy + floor(t * 30.0) * vec2(17.3, 9.7)) - 0.5) * 0.02;
  col += grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const CellWarmingScene: React.FC = () => {
  const frame = useCurrentFrame();
  const uEnter = interpolate(frame, [0, 50], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const uWarmR = interpolate(frame, [50, 90, 150, 280], [0.0, 0.14, 0.34, 2.2], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const uGather = interpolate(frame, [160, 268], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const uThermal = interpolate(frame, [236, 300], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      <ShaderCanvas fragmentShader={CELL_WARMING_FRAGMENT} uniforms={{ uEnter, uWarmR, uGather, uThermal }} />
      {/* bottom vignette so the subtitle stays readable over the cell field (as in the v2 sample) */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 410,
          opacity: 1 - uGather,
          background: "linear-gradient(to top, rgba(7,8,13,0.92) 0%, rgba(7,8,13,0.62) 52%, rgba(7,8,13,0) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};
