import React, { useEffect, useRef } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ShaderCanvas } from "../ShaderCanvas";

/**
 * Prototype A: Cursor Voiceprint & Cosmic Noise Field (v2 — boosted luminance/contrast + voice-reactive concentric rings, zero HUD labels)
 * Grounded in:
 * - shadertoy:4ddXW4 (revers · Noise 3D — hash, 3D value noise, fBm volumetric field)
 * - threejs:webgl_points_waves (MIT source in local/素材库(motion)/assets/threejs-source/webgl_points_waves.html.txt)
 */
const COSMIC_NOISE_3D_FRAGMENT = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
uniform float uVoicePulse;

// --- Adapted directly from shadertoy:4ddXW4 (Kamil Kolaczynski / revers) ---
float hash(float h) {
  return fract(sin(h) * 43758.5453123);
}

float noise(vec3 x) {
  vec3 p = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  float n = p.x + p.y * 157.0 + 113.0 * p.z;
  return mix(
    mix(mix(hash(n + 0.0), hash(n + 1.0), f.x),
        mix(hash(n + 157.0), hash(n + 158.0), f.x), f.y),
    mix(mix(hash(n + 113.0), hash(n + 114.0), f.x),
        mix(hash(n + 270.0), hash(n + 271.0), f.x), f.y),
    f.z
  );
}

float fbm(vec3 p) {
  float f = 0.0;
  f += 0.5000 * noise(p); p *= 2.02;
  f += 0.2500 * noise(p); p *= 2.03;
  f += 0.1250 * noise(p); p *= 2.01;
  f += 0.0625 * noise(p);
  return f;
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;
  float r = length(uv);

  // Slow cosmic drift
  float angle = 0.18 * iTime - r * 0.38;
  mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
  vec2 p = rot * uv;

  // Domain-warped 3D fBm noise field
  vec3 q = vec3(p * 1.9, iTime * 0.21);
  float n1 = fbm(q);
  float n2 = fbm(q + vec3(n1 * 1.45, -n1 * 1.15, iTime * 0.14));

  // Crisp topographic isolines inside the indigo/blue noise field
  float isoline = smoothstep(0.042, 0.0, abs(fract(n2 * 7.2) - 0.5));

  // Locked palette with +35-40% luminance & contrast lift for H.264 resilience
  vec3 voidCol = vec3(0.027, 0.031, 0.051);        // #07080D
  vec3 deepViolet = vec3(0.115, 0.095, 0.34);      // rich cosmic indigo-violet
  vec3 electricBlue = vec3(0.20, 0.31, 1.0);       // #2A3BFF lifted for clarity
  vec3 moltenGold = vec3(0.961, 0.725, 0.318);     // #F5B951

  // Keep >50% dark breathing periphery while making the central cosmic veil unmistakable
  float radialMask = exp(-r * r * 1.05);
  float haloMask = exp(-pow(r - 0.44, 2.0) * 5.0);

  vec3 col = voidCol;
  col += deepViolet * pow(n2, 1.45) * radialMask * 2.15;
  col += electricBlue * pow(max(0.0, n2 - 0.30), 1.85) * radialMask * 2.15;
  col += electricBlue * isoline * haloMask * (0.44 + uVoicePulse * 0.18);
  col += moltenGold * pow(max(0.0, n1 * n2 - 0.28), 2.5) * exp(-r * r * 3.1) * (1.65 + uVoicePulse * 0.45);

  // Subtle deterministic film grain
  float grain = (hash(gl_FragCoord.x * 12.9898 + gl_FragCoord.y * 78.233 + floor(iTime * 30.0)) - 0.5) * 0.018;
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

/**
 * Deterministic 2D projection of Three.js webgl_points_waves.html.txt wave equations (v2 boosted visibility)
 */
const PointsWaveOverlay: React.FC<{ voicePulse: number }> = ({ voicePulse }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);
    const t = frame / fps;
    const count = t * 2.35;

    const AMOUNTX = 40;
    const AMOUNTY = 26;
    const SEP = 70;
    const fov = 960;
    const camY = 330;
    const camZ = 1420;

    for (let ix = 0; ix < AMOUNTX; ix++) {
      for (let iy = 0; iy < AMOUNTY; iy++) {
        const x = ix * SEP - (AMOUNTX * SEP) / 2;
        const z = iy * SEP - (AMOUNTY * SEP) / 2;
        const waveAmp = 44 + voicePulse * 14;
        const y =
          Math.sin((ix + count) * 0.3) * waveAmp +
          Math.sin((iy + count) * 0.5) * waveAmp -
          165;

        const dz = camZ - z;
        if (dz <= 80) continue;
        const persp = fov / dz;
        const sx = width / 2 + x * persp;
        const sy = height / 2 - (y - camY) * persp * 0.62 + 125;

        const rawScale =
          (Math.sin((ix + count) * 0.3) + 1) * 0.5 +
          (Math.sin((iy + count) * 0.5) + 1) * 0.5;
        const radius = Math.max(1.0, rawScale * 1.95 * persp);

        const distFromCenter = Math.hypot(sx - width / 2, sy - height / 2);
        const edgeFade = Math.max(0, 1 - distFromCenter / 940);
        const alpha = Math.min(0.85, edgeFade * (0.24 + rawScale * 0.38));
        if (alpha <= 0.015) continue;

        ctx.fillStyle =
          rawScale > 1.55
            ? `rgba(245, 185, 81, ${alpha})`
            : `rgba(135, 165, 255, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }, [frame, fps, width, height, voicePulse]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
    />
  );
};

export const CosmicNoiseCursorScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Deterministic voice-envelope pulse matching s1.mp3 narration cadence (0.80s .. 3.30s)
  const voiceGate =
    interpolate(t, [0.75, 1.05, 3.05, 3.45], [0, 1, 1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
  // Two-clause vocal swell: "在一切开始之前" (0.8..2.0s) + pause + "光先抵达" (2.2..3.3s)
  const clauseMod =
    0.55 +
    0.45 * Math.sin((t - 0.8) * Math.PI * 1.9) * Math.sin((t - 0.8) * Math.PI * 0.85);
  const voicePulse = Math.max(0, voiceGate * clauseMod);

  // Breathing molten-gold cursor `|`
  const cursorBreath = 0.48 + 0.52 * (0.5 + 0.5 * Math.cos(t * Math.PI * 2.2));
  const introReveal = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const zoomScale = interpolate(frame, [0, 149], [1.0, 1.08], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Concentric centered contour rings
  const ringRadii = [110, 178, 255, 345, 450];

  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
      {/* Layer 1: WebGL 3D Noise Field (4ddXW4) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          transform: `scale(${zoomScale})`,
          opacity: introReveal,
        }}
      >
        <ShaderCanvas
          fragmentShader={COSMIC_NOISE_3D_FRAGMENT}
          timeScale={1.0}
          uniforms={{ uVoicePulse: voicePulse }}
        />
      </div>

      {/* Layer 2: Deterministic Three.js webgl_points_waves particle field */}
      <div style={{ position: "absolute", inset: 0, opacity: introReveal }}>
        <PointsWaveOverlay voicePulse={voicePulse} />
      </div>

      {/* Layer 3: Centered Concentric Topographic Contours (voice-reactive breathing pulse) + Molten-Gold Cursor */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter id="goldGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g transform="translate(960, 485)" opacity={introReveal}>
          {ringRadii.map((baseR, idx) => {
            // Noticeable harmonic + voice-driven radial expansion
            const baseBreathe = Math.sin(t * 1.35 - idx * 0.5) * 9;
            const voiceExpand = voicePulse * (22 + idx * 7);
            const r = baseR + baseBreathe + voiceExpand + t * 4.5;
            const baseAlpha = idx === 0 ? 0.52 : 0.34 - idx * 0.045;
            const strokeAlpha = Math.min(0.85, baseAlpha + voicePulse * 0.28);
            const isGold = idx === 0 || idx === 2;
            return (
              <circle
                key={idx}
                cx={0}
                cy={0}
                r={r}
                fill="none"
                stroke={isGold ? "#F5B951" : "#4E6BFF"}
                strokeWidth={idx === 0 ? 1.8 + voicePulse * 0.8 : 1.15 + voicePulse * 0.4}
                strokeOpacity={Math.max(0.1, strokeAlpha)}
                strokeDasharray={idx % 2 === 1 ? "5 11" : undefined}
              />
            );
          })}

          {/* Subtle horizontal hairline axis */}
          <line
            x1={-240 - voicePulse * 28}
            y1={0}
            x2={-36}
            y2={0}
            stroke="#F5B951"
            strokeOpacity={0.28 + voicePulse * 0.22}
            strokeWidth={1.1}
          />
          <line
            x1={36}
            y1={0}
            x2={240 + voicePulse * 28}
            y2={0}
            stroke="#F5B951"
            strokeOpacity={0.28 + voicePulse * 0.22}
            strokeWidth={1.1}
          />

          {/* Breathing Molten-Gold Cursor `|` */}
          <rect
            x={-3.5}
            y={-48 - voicePulse * 8}
            width={7}
            height={96 + voicePulse * 16}
            rx={1}
            fill="#F5B951"
            opacity={cursorBreath}
            filter="url(#goldGlow)"
          />
        </g>
      </svg>
    </AbsoluteFill>
  );
};
