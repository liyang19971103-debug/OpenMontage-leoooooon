import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { ShaderCanvas } from "../../ShaderCanvas";
import { GLSL_HEADER, GLSL_NOISE, GLSL_SDF } from "../../glsl/common";

/**
 * Act 2 — 水 (shots 4–5, 10s, scene-local frames 0–300).
 *  4  0–150   stardust drifts in and freezes into a six-fold ice crystal (macro push-in)
 *  5  150–300 the lowest arm's tip melts into a droplet that slides down; camera follows; grey-blue → cyan
 * Uniforms: uGather (dust → crystal), uGrow (dendrite growth), uMelt, uDrop (droplet travel), uPush
 */
export const ICE_WATER_FRAGMENT =
  GLSL_HEADER +
  `
uniform float uGather;
uniform float uGrow;
uniform float uMelt;
uniform float uDrop;
uniform float uPush;
` +
  GLSL_NOISE +
  GLSL_SDF +
  `
const float PI = 3.14159265;

// distance to a six-fold dendritic crystal; one arm points straight down (-y)
float sdCrystal(vec2 p, float grow) {
  float r = length(p);
  float a = atan(p.y, p.x) + PI * 0.5;          // arm 0 along -y
  float sector = PI / 3.0;
  a = mod(a + sector * 0.5, sector) - sector * 0.5;
  vec2 q = vec2(abs(a), 0.0);
  q = r * vec2(cos(q.x), sin(q.x));             // q.x along the arm, q.y across it (>= 0)

  float L = 0.62 * grow;
  float d = sdSegment(q, vec2(0.0), vec2(L, 0.0)) - mix(0.016, 0.006, clamp(q.x / max(L, 1e-3), 0.0, 1.0));
  // side branches at 60°, shorter toward the tip
  for (int k = 1; k <= 5; k++) {
    float fk = float(k);
    float x0 = 0.10 * fk;
    float len = (0.20 - 0.032 * fk) * smoothstep(x0 / 0.62, x0 / 0.62 + 0.25, grow);
    vec2 a0 = vec2(x0, 0.0);
    vec2 b0 = a0 + len * vec2(0.5, 0.8660);
    d = min(d, sdSegment(q, a0, b0) - 0.006);
  }
  // small plate at the centre
  d = min(d, length(p) - 0.075 * smoothstep(0.0, 0.3, grow));
  return d;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;
  // camera: macro push-in on the crystal, then lock onto the droplet and follow it down
  float tipY0 = -0.62 * uGrow;
  float dropY = tipY0 - 0.05 - uDrop * 1.05;
  float lock = smoothstep(0.0, 1.0, uMelt);
  vec2 cam = vec2(0.0, mix(0.08, dropY + 0.03, lock));
  float zoom = mix(1.0, 1.35, uPush) * mix(1.0, 2.1, lock);
  vec2 p = cam + uv / zoom;

  float t = iTime;
  vec3 voidCol = vec3(0.027, 0.031, 0.051);
  vec3 iceGrey = vec3(0.52, 0.62, 0.78);
  vec3 iceBlue = vec3(0.32, 0.52, 0.95);
  vec3 cyan = vec3(0.30, 0.85, 0.95);
  vec3 col = voidCol;

  // --- stardust converging into the crystal (the grid contracts toward the centre) ---
  float shrink = mix(1.0, 0.06, uGather * uGather);
  vec2 g = (p / shrink) * 9.0;
  vec2 gi = floor(g);
  vec2 rnd = hash22(gi);
  float tw = 0.5 + 0.5 * sin(t * 3.0 + rnd.x * 30.0);
  float dustMask = step(0.72, hash21(gi + 7.0)) * (1.0 - smoothstep(0.7, 1.0, uGather));
  float dustSize = 0.045 / max(shrink, 0.25);
  col += iceBlue * smoothstep(dustSize, 0.0, length(fract(g) - rnd)) * dustMask * tw * 0.9;

  // --- crystal ---
  float d = sdCrystal(p, uGrow);
  float melt = uMelt;
  float edgeW = mix(0.004, 0.030, melt);         // melting softens every edge
  float body = smoothstep(edgeW, -edgeW, d);
  float rim = exp(-abs(d) * mix(160.0, 40.0, melt));
  // refraction-like sparkle travelling along the arms
  float sparkle = pow(noise2(p * 38.0 + vec2(t * 0.6, -t * 0.4)), 6.0) * 3.0;
  vec3 iceCol = mix(iceGrey, cyan, melt * 0.8);
  float fade = 1.0 - melt * 0.55;
  col += iceCol * body * 0.28 * fade;
  col += mix(iceBlue, cyan, melt) * rim * 0.75 * fade;
  col += vec3(0.9, 0.97, 1.0) * sparkle * body * 0.35 * fade;
  col += iceBlue * exp(-max(d, 0.0) * 14.0) * 0.10 * uGrow;

  // --- droplet: forms at the lower arm tip, swells, then slides down ---
  float tipY = -0.62 * uGrow;
  float form = smoothstep(0.0, 0.45, melt);
  vec2 dropC = vec2(0.0, dropY);
  float rad = 0.068 * form + 0.012 * uDrop;
  vec2 dp = p - dropC;
  dp.y *= mix(1.0, 0.82, smoothstep(0.0, 0.2, uDrop));  // slight teardrop stretch when moving
  dp.y += max(0.0, dp.y) * 0.35 * uDrop;
  float dd = length(dp) - rad;
  float dropBody = smoothstep(0.004, -0.004, dd);
  float dropRim = exp(-abs(dd) * 120.0);
  float inner = clamp(1.0 - length(dp) / max(rad, 1e-3), 0.0, 1.0);
  vec3 dropCol = mix(iceBlue, cyan, 0.5 + 0.5 * melt);
  col = mix(col, voidCol + dropCol * (0.18 + 0.35 * inner * inner), dropBody * form);
  col += cyan * dropRim * 0.9 * form;
  col += vec3(1.0) * smoothstep(0.018, 0.0, length(dp - vec2(-0.35, 0.35) * rad)) * dropBody * form;
  // wet trail left behind
  float trail = smoothstep(0.012, 0.0, abs(p.x)) * step(dropC.y + rad * 1.2, p.y) * step(p.y, tipY) * uDrop * (1.0 - dropBody);
  col += cyan * trail * 0.25;

  float grain = (hash21(gl_FragCoord.xy + floor(t * 30.0) * vec2(17.3, 9.7)) - 0.5) * 0.018;
  col += grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const IceWaterScene: React.FC = () => {
  const frame = useCurrentFrame();
  const uGather = interpolate(frame, [0, 70], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const uGrow = interpolate(frame, [30, 150], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const uMelt = interpolate(frame, [150, 215], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  const uDrop = interpolate(frame, [215, 300], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const uPush = interpolate(frame, [0, 200], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      <ShaderCanvas fragmentShader={ICE_WATER_FRAGMENT} uniforms={{ uGather, uGrow, uMelt, uDrop, uPush }} />
    </AbsoluteFill>
  );
};
