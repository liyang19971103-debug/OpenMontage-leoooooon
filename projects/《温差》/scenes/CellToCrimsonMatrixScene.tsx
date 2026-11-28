import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ShaderCanvas } from "../ShaderCanvas";

/**
 * Prototype B (v2):
 * - Frames 0..65 (0.0s..2.2s): Organic Voronoi Cellular Mitosis on #07080D + subtle bottom vignette for subtitle legibility, zero HUD labels
 * - Frames 66..149 (2.2s..5.0s): Instant HARD CUT to #C92A2A crimson + obsessive single-motif high-pressure scrolling wall + monumental center punch (no duplicate bottom subtitle, no tech HUD)
 */
const VORONOI_MITOSIS_FRAGMENT = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

void main() {
  vec2 uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y;
  float r = length(uv);

  float splitProgress = clamp(iTime / 2.2, 0.0, 1.0);
  float scale = 3.2 + splitProgress * 3.8;
  vec2 st = uv * scale;

  vec2 i_st = floor(st);
  vec2 f_st = fract(st);

  float m_dist = 8.0;
  float m_dist2 = 8.0;

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 pt = hash2(i_st + neighbor);
      pt = 0.5 + 0.42 * sin(iTime * 2.1 + 6.2831 * pt);
      vec2 diff = neighbor + pt - f_st;
      float d = length(diff);
      if (d < m_dist) {
        m_dist2 = m_dist;
        m_dist = d;
      } else if (d < m_dist2) {
        m_dist2 = d;
      }
    }
  }

  float edge = m_dist2 - m_dist;
  float membrane = smoothstep(0.11, 0.015, edge);
  float nucleus = smoothstep(0.24, 0.04, m_dist);

  float clusterRadius = 0.62 + splitProgress * 0.45;
  float mask = smoothstep(clusterRadius + 0.25, clusterRadius - 0.15, r);

  vec3 voidCol = vec3(0.027, 0.031, 0.051);
  vec3 electricBlue = vec3(0.165, 0.231, 1.0);
  vec3 moltenGold = vec3(0.961, 0.725, 0.318);
  vec3 crimson = vec3(0.788, 0.165, 0.165);

  float tension = smoothstep(1.35, 2.15, iTime);
  vec3 edgeColor = mix(electricBlue, crimson, tension * 0.85);
  vec3 coreColor = mix(moltenGold, vec3(1.0, 0.92, 0.78), tension * 0.5);

  vec3 col = voidCol;
  col += edgeColor * membrane * mask * 0.95;
  col += coreColor * nucleus * mask * 0.68;
  col += electricBlue * (1.0 - m_dist) * mask * 0.14;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

// Obsessive, singular poetic motif repetition — zero tech/resolution jargon
const OBSESSIVE_ROWS = [
  "苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   ",
  "WAKE   WAKE   WAKE   WAKE   WAKE   WAKE   WAKE   WAKE   ",
  "矩阵   矩阵   矩阵   矩阵   矩阵   矩阵   矩阵   矩阵   ",
  "苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   ",
  "PULSE   PULSE   PULSE   PULSE   PULSE   PULSE   PULSE   ",
  "苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   苏醒   ",
];

export const CellToCrimsonMatrixScene: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const HARD_CUT_FRAME = 66; // 2.2s into Act 2 (7.2s global)

  // Phase 1: Organic Voronoi Cellular Mitosis
  if (frame < HARD_CUT_FRAME) {
    const pulseScale = interpolate(frame, [0, HARD_CUT_FRAME - 1], [0.96, 1.12], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });

    return (
      <AbsoluteFill style={{ backgroundColor: "#07080D", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${pulseScale})`,
          }}
        >
          <ShaderCanvas fragmentShader={VORONOI_MITOSIS_FRAGMENT} timeScale={1.0} />
        </div>

        {/* Subtle bottom dark vignette so subtitle never collides with glowing cell nuclei */}
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 410,
            background:
              "linear-gradient(to top, rgba(7, 8, 13, 0.92) 0%, rgba(7, 8, 13, 0.62) 52%, rgba(7, 8, 13, 0) 100%)",
            pointerEvents: "none",
          }}
        />
      </AbsoluteFill>
    );
  }

  // Phase 2: Instant HARD CUT -> Full-Bleed Crimson (#C92A2A) + Obsessive High-Pressure Motif Wall
  const cutFrame = frame - HARD_CUT_FRAME;
  const cutTime = cutFrame / fps;

  const flashOpacity = interpolate(cutFrame, [0, 3], [0.42, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const totalRows = 13;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#C92A2A",
        overflow: "hidden",
      }}
    >
      {/* Obsessive single-motif high-pressure scrolling wall */}
      <div
        style={{
          position: "absolute",
          inset: "-30px -140px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          opacity: 0.25,
          userSelect: "none",
        }}
      >
        {Array.from({ length: totalRows }).map((_, rowIdx) => {
          const dir = rowIdx % 2 === 0 ? -1 : 1;
          const speed = 155 + (rowIdx % 3) * 60;
          const shift = ((cutTime * speed * dir) % 640) - 320;
          const baseText = OBSESSIVE_ROWS[rowIdx % OBSESSIVE_ROWS.length];
          const repeated = baseText.repeat(4);

          return (
            <div
              key={rowIdx}
              style={{
                whiteSpace: "nowrap",
                fontFamily: '"PingFang SC", "Noto Sans SC", sans-serif',
                fontSize: rowIdx % 2 === 0 ? 48 : 34,
                fontWeight: 900,
                letterSpacing: "0.22em",
                color: rowIdx % 5 === 0 ? "rgba(255, 246, 214, 0.42)" : "#1A0303",
                transform: `translateX(${shift}px)`,
                lineHeight: 1.08,
              }}
            >
              {repeated}
            </div>
          );
        })}
      </div>

      {/* Subtle dot-matrix halftone micro-texture */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "radial-gradient(rgba(10, 2, 2, 0.24) 1.4px, transparent 1.4px)",
          backgroundSize: "12px 12px",
          pointerEvents: "none",
        }}
      />

      {/* Radial subtle crimson vignette framing the centered monumental punch */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(circle at 50% 50%, rgba(165, 22, 22, 0.35) 0%, rgba(120, 12, 12, 0.15) 60%, rgba(60, 4, 4, 0.32) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Monumental centered typographic punch ONLY (zero duplicate bottom subtitle, zero HUD label) */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            fontFamily: '"PingFang SC", "Noto Sans SC", sans-serif',
            fontSize: 128,
            fontWeight: 900,
            letterSpacing: "0.24em",
            color: "#FFF8F0",
            textShadow: "0 14px 48px rgba(45, 0, 0, 0.62)",
            transform: `scale(${interpolate(cutFrame, [0, 8, 83], [1.14, 1.0, 1.05], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            })})`,
          }}
        >
          矩阵苏醒
        </div>
        <div
          style={{
            marginTop: 18,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontStyle: "italic",
            fontSize: 22,
            letterSpacing: "0.14em",
            color: "rgba(255, 244, 232, 0.86)",
            textShadow: "0 4px 20px rgba(45, 0, 0, 0.55)",
          }}
        >
          The matrix wakes.
        </div>
      </div>

      {/* 2-frame hard-cut impact flash */}
      {flashOpacity > 0.001 && (
        <AbsoluteFill
          style={{
            backgroundColor: "#FFF6D6",
            opacity: flashOpacity,
            pointerEvents: "none",
          }}
        />
      )}
    </AbsoluteFill>
  );
};
