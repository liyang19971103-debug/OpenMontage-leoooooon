import React from "react";
import { interpolate, useCurrentFrame } from "remotion";

export interface BilingualSubtitleProps {
  zh: string;
  en: string;
  startFrame: number;
  endFrame: number;
  tone?: "dark" | "crimson" | "thermal";
}

/**
 * Minimalist bilingual poetic subtitle.
 * - Zero rounded black boxes / SaaS pills
 * - Strict safe area: bottom >= 18% (200px on 1080p), left/right >= 8% (160px)
 * - Centered high-contrast serif Chinese + smaller italic English beneath
 */
export const BilingualSubtitle: React.FC<BilingualSubtitleProps> = ({
  zh,
  en,
  startFrame,
  endFrame,
  tone = "dark",
}) => {
  const frame = useCurrentFrame();
  if (frame < startFrame || frame > endFrame) return null;

  const fadeIn = interpolate(frame, [startFrame, startFrame + 10], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const fadeOut = interpolate(frame, [endFrame - 10, endFrame], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const opacity = Math.min(fadeIn, fadeOut);
  const translateY = interpolate(frame, [startFrame, startFrame + 12], [10, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const zhColor = tone === "crimson" ? "#FFF8F0" : "#F5F3EE";
  const enColor =
    tone === "crimson"
      ? "rgba(255, 240, 224, 0.82)"
      : "rgba(245, 243, 238, 0.68)";
  const shadow =
    tone === "crimson"
      ? "0 2px 18px rgba(40, 0, 0, 0.55)"
      : "0 2px 24px rgba(7, 8, 13, 0.85)";

  return (
    <div
      style={{
        position: "absolute",
        left: 160,
        right: 160,
        bottom: 196, // >= 18% safe area on 1080p (194.4px)
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        pointerEvents: "none",
        opacity,
        transform: `translateY(${translateY}px)`,
      }}
    >
      <div
        style={{
          fontFamily:
            '"Songti SC", "STSong", "Noto Serif SC", "PingFang SC", serif',
          fontSize: 44,
          fontWeight: 600,
          letterSpacing: "0.18em",
          color: zhColor,
          textShadow: shadow,
          lineHeight: 1.35,
        }}
      >
        {zh}
      </div>
      <div
        style={{
          marginTop: 10,
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontStyle: "italic",
          fontSize: 20,
          fontWeight: 400,
          letterSpacing: "0.08em",
          color: enColor,
          textShadow: shadow,
        }}
      >
        {en}
      </div>
    </div>
  );
};
