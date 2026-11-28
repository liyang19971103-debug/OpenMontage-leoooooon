import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ShaderCanvas } from "../ShaderCanvas";

/**
 * Prototype C (v2): 307° Thermal False-Color Shader
 * - Anatomically refined open hand whose wrist/forearm extends naturally past the bottom edge (no cartoon stub)
 * - Realistic physical thermal distribution: white-hot (#FFF6D6) palm core & inner wrist vessels,
 *   attenuating smoothly through molten orange (#FF6B1A) to cooler magenta/crimson (#9B1D64) fingertips
 * - Subtle IR thermal sensor grain + continuous slow breathing halo & rising heat convection across full 5s
 * - Right vertical temperature ruler (-270° to 37°), readout strictly clamped <= 37.0°C, zero top-left HUD labels
 */
const THERMAL_PALM_FRAGMENT = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;

// Exact locked thermal false-color LUT: #14062E -> #9B1D64 -> #FF6B1A -> #FFF6D6
vec3 thermalLUT(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 cVoid    = vec3(0.027, 0.031, 0.051); // #07080D outer cold
  vec3 cViolet  = vec3(0.078, 0.024, 0.180); // #14062E
  vec3 cMagenta = vec3(0.608, 0.114, 0.392); // #9B1D64
  vec3 cOrange  = vec3(1.000, 0.420, 0.102); // #FF6B1A
  vec3 cWhite   = vec3(1.000, 0.965, 0.839); // #FFF6D6

  if (t < 0.16) return mix(cVoid, cViolet, t / 0.16);
  if (t < 0.45) return mix(cViolet, cMagenta, (t - 0.16) / 0.29);
  if (t < 0.78) return mix(cMagenta, cOrange, (t - 0.45) / 0.33);
  return mix(cOrange, cWhite, (t - 0.78) / 0.22);
}

// Tapered capsule SDF (allows organic tapering from base to fingertip / forearm)
float sdTaperedCapsule(vec2 p, vec2 a, vec2 b, float r1, float r2) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  float r = mix(r1, r2, h);
  return length(pa - ba * h) - r;
}

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  v += 0.50 * noise2(p); p *= 2.03;
  v += 0.25 * noise2(p); p *= 2.01;
  v += 0.125 * noise2(p);
  return v;
}

// Anatomically proportioned hand with forearm extending continuously past bottom edge (y = -1.25)
float sdRealisticHand(vec2 p, float breath) {
  // Subtle micro-lift breathing motion across the full 5s
  p.y -= 0.02 + breath * 0.012;

  // Forearm extending continuously below frame bottom (y = -1.25) -> zero rounded bottom cap
  float forearm = sdTaperedCapsule(p, vec2(0.015, -1.25), vec2(0.0, -0.26), 0.108, 0.074);

  // Palm body: metacarpal core + thenar (thumb) muscle mound + hypothenar (outer) edge
  float palmCore = sdTaperedCapsule(p, vec2(0.0, -0.24), vec2(0.005, 0.03), 0.088, 0.128);
  float thenar   = length((p - vec2(-0.082, -0.14)) * vec2(1.15, 0.92)) - 0.072;
  float knuckleArch = sdTaperedCapsule(p, vec2(-0.105, 0.03), vec2(0.115, -0.01), 0.044, 0.038);

  // Five anatomically tapered fingers with natural slight spread & phalanx curvature
  // Thumb (2 segments from lower left)
  float thumb1 = sdTaperedCapsule(p, vec2(-0.11, -0.15), vec2(-0.195, -0.06), 0.036, 0.026);
  float thumb2 = sdTaperedCapsule(p, vec2(-0.195, -0.06), vec2(-0.255, 0.035), 0.025, 0.017);

  // Index finger
  float idx1 = sdTaperedCapsule(p, vec2(-0.095, 0.035), vec2(-0.125, 0.19), 0.025, 0.020);
  float idx2 = sdTaperedCapsule(p, vec2(-0.125, 0.19), vec2(-0.142, 0.325), 0.019, 0.013);

  // Middle finger (tallest)
  float mid1 = sdTaperedCapsule(p, vec2(-0.022, 0.055), vec2(-0.028, 0.235), 0.026, 0.020);
  float mid2 = sdTaperedCapsule(p, vec2(-0.028, 0.235), vec2(-0.030, 0.385), 0.019, 0.013);

  // Ring finger
  float rng1 = sdTaperedCapsule(p, vec2(0.050, 0.035), vec2(0.068, 0.205), 0.024, 0.019);
  float rng2 = sdTaperedCapsule(p, vec2(0.068, 0.205), vec2(0.082, 0.340), 0.018, 0.012);

  // Pinky finger (shorter, angled slightly outward)
  float pnk1 = sdTaperedCapsule(p, vec2(0.112, -0.010), vec2(0.155, 0.125), 0.021, 0.016);
  float pnk2 = sdTaperedCapsule(p, vec2(0.155, 0.125), vec2(0.188, 0.232), 0.015, 0.010);

  float d = smin(forearm, palmCore, 0.065);
  d = smin(d, thenar, 0.055);
  d = smin(d, knuckleArch, 0.045);

  float thumb = smin(thumb1, thumb2, 0.02);
  float indexF = smin(idx1, idx2, 0.016);
  float midF = smin(mid1, mid2, 0.016);
  float ringF = smin(rng1, rng2, 0.016);
  float pinkyF = smin(pnk1, pnk2, 0.015);

  d = smin(d, thumb, 0.045);
  d = smin(d, indexF, 0.026);
  d = smin(d, midF, 0.026);
  d = smin(d, ringF, 0.026);
  d = smin(d, pinkyF, 0.028);
  return d;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;

  // Slow continuous physiological breathing cycle (never static in final 3s)
  float breath = 0.5 + 0.5 * sin(iTime * 1.65 - 0.6);
  float slowDrift = sin(iTime * 0.7) * 0.012;

  // Rising thermal convection plume around hand
  float conv = fbm2(uv * 4.4 - vec2(slowDrift * 4.0, iTime * 0.42));
  float fineConv = noise2(uv * 11.0 - vec2(0.0, iTime * 0.85));
  vec2 warpedUV = uv + vec2((conv - 0.5) * 0.018, (fineConv - 0.5) * 0.014);

  float d = sdRealisticHand(warpedUV, breath);

  // Physical heat attenuation: palm center & inner wrist are warmest (white-hot 37°C),
  // while fingertips & distal phalanges cool down smoothly to molten orange / crimson
  float distFromPalmCore = length((uv - vec2(-0.005, -0.07)) * vec2(1.05, 0.85));
  float anatomicalHeat = 1.0 - smoothstep(0.11, 0.52, distFromPalmCore) * 0.36;

  // Subtle internal palm vascular warmth variation
  float vascular = fbm2(uv * 7.5 + vec2(0.0, iTime * 0.08)) * 0.085;

  // Core interior vs soft radiant atmospheric halo
  float insideMask = smoothstep(0.024, -0.032, d);
  float rimFalloff = smoothstep(0.018, -0.065, d); // cooler near skin boundary
  float nearHalo = exp(-max(0.0, d) * (5.6 - breath * 0.75)) * (0.58 + breath * 0.08);
  float farHalo  = exp(-max(0.0, d) * (2.15 - breath * 0.25)) * (0.28 + breath * 0.06);

  // Combine interior heat (white-hot palm -> orange/magenta fingertips) + breathing thermal aura
  float interiorTemp = insideMask * (0.54 + 0.44 * anatomicalHeat * (0.72 + 0.28 * rimFalloff) + vascular);
  float pulseCore = exp(-distFromPalmCore * 4.2) * (0.10 + 0.07 * breath) * insideMask;

  float temp = max(interiorTemp + pulseCore, nearHalo * anatomicalHeat + farHalo);
  temp += (conv - 0.5) * 0.065 * farHalo;

  // Gentle thermal fade-in at scene start (0..0.7s)
  float warmup = smoothstep(0.0, 0.72, iTime);
  temp *= mix(0.32, 1.0, warmup);

  // Fade bottom forearm gently right at the very bottom edge (subtle dark vignette for subtitle legibility)
  float bottomSubtleFade = smoothstep(-0.98, -0.42, uv.y);
  temp *= mix(0.68, 1.0, bottomSubtleFade);

  vec3 col = thermalLUT(temp);

  // Authentic micro IR sensor noise grain (deterministic per pixel + frame)
  float irGrain = (hash21(gl_FragCoord.xy + vec2(floor(iTime * 30.0) * 17.3, floor(iTime * 30.0) * 9.7)) - 0.5) * 0.032;
  col += irGrain * (0.45 + 0.55 * temp);

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export const ThermalSpectrumScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const reveal = interpolate(frame, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Live temperature readout rises smoothly and strictly clamps <= 37.0°C (never exceeds ruler max 37°)
  const rampTemp = interpolate(frame, [0, 52], [-14.2, 37.0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  // Gentle living fluctuation strictly between 36.8°C and 37.0°C after settling
  const liveTemp =
    frame > 52 ? Math.min(37.0, 36.9 + Math.sin(t * 1.65) * 0.1) : Math.min(37.0, rampTemp);
  const displayTemp = liveTemp.toFixed(1);

  // Right minimalist vertical temperature ruler (-270° to 37°)
  const rulerTop = 210;
  const rulerHeight = 560;
  const normalizedTemp = Math.max(0, Math.min(1, (liveTemp + 270) / (37 + 270)));
  const needleY = rulerTop + rulerHeight * (1 - normalizedTemp);

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      {/* WebGL Realistic Thermal Hand Shader */}
      <ShaderCanvas fragmentShader={THERMAL_PALM_FRAGMENT} timeScale={1.0} />

      {/* Subtle bottom vignette so subtitle remains effortlessly legible over forearm */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 340,
          background:
            "linear-gradient(to top, rgba(7, 8, 13, 0.78) 0%, rgba(7, 8, 13, 0.35) 55%, rgba(7, 8, 13, 0) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Minimalist Right Vertical Temperature Ruler ONLY (zero top-left HUD label) */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: reveal }}
      >
        <defs>
          <linearGradient id="thermalBarGrad" x1="0" y1="1" x2="0" y2="0">
            <stop offset="0%" stopColor="#14062E" />
            <stop offset="35%" stopColor="#9B1D64" />
            <stop offset="72%" stopColor="#FF6B1A" />
            <stop offset="100%" stopColor="#FFF6D6" />
          </linearGradient>
        </defs>

        <g transform="translate(1708, 0)">
          {/* Top label: 37° */}
          <text
            x={8}
            y={rulerTop - 22}
            fill="#FFF6D6"
            fillOpacity={0.92}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize={17}
            fontWeight={600}
            textAnchor="middle"
          >
            37°
          </text>

          {/* Vertical gradient spectrum bar */}
          <rect
            x={0}
            y={rulerTop}
            width={16}
            height={rulerHeight}
            rx={2}
            fill="url(#thermalBarGrad)"
            stroke="#FFF6D6"
            strokeOpacity={0.22}
            strokeWidth={1}
          />

          {/* Fine tick marks */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
            const y = rulerTop + rulerHeight * frac;
            return (
              <line
                key={idx}
                x1={-12}
                y1={y}
                x2={-3}
                y2={y}
                stroke="#FFF6D6"
                strokeOpacity={idx === 0 || idx === 4 ? 0.65 : 0.28}
                strokeWidth={1}
              />
            );
          })}

          {/* Live needle & readout (strictly <= 37.0°C) */}
          <g transform={`translate(0, ${needleY})`}>
            <polygon points="-16,0 -6,-5 -6,5" fill="#FFF6D6" />
            <text
              x={-26}
              y={5}
              fill="#FFF6D6"
              fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
              fontSize={16}
              fontWeight={600}
              textAnchor="end"
            >
              {displayTemp}°C
            </text>
          </g>

          {/* Bottom label: -270° */}
          <text
            x={8}
            y={rulerTop + rulerHeight + 30}
            fill="#FFF6D6"
            fillOpacity={0.55}
            fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
            fontSize={16}
            textAnchor="middle"
          >
            -270°
          </text>
        </g>
      </svg>
    </AbsoluteFill>
  );
};
