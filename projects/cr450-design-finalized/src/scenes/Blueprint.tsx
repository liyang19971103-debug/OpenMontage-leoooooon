import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F } from "../theme";

// Blueprint paper: night blue + minor/major grid + drawing frame. Shared by B/C families.
export const BlueprintPaper: React.FC<{ frame?: boolean; tag?: string }> = ({ frame = true, tag }) => (
  <AbsoluteFill style={{ background: C.night }}>
    <svg width={1080} height={1920}>
      <defs>
        <pattern id="minor" width="18" height="18" patternUnits="userSpaceOnUse">
          <path d="M18 0H0V18" fill="none" stroke={C.gridMinor} strokeWidth="1" />
        </pattern>
        <pattern id="major" width="90" height="90" patternUnits="userSpaceOnUse">
          <rect width="90" height="90" fill="url(#minor)" />
          <path d="M90 0H0V90" fill="none" stroke={C.grid} strokeWidth="1" />
        </pattern>
        <radialGradient id="vig" cx="0.5" cy="0.45" r="0.75">
          <stop offset="0.6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.45" />
        </radialGradient>
      </defs>
      <rect width="1080" height="1920" fill="url(#major)" />
      {frame && (
        <g stroke={C.grid} fill="none" strokeWidth="1.5">
          <rect x="36" y="200" width="1008" height="1440" />
          <path d="M36 1640 V1600 M1044 1640 V1600" />
        </g>
      )}
      {tag && (
        <text x="1028" y="1628" textAnchor="end" fill={C.steel} opacity={0.7} fontFamily={F.mono} fontSize="20" letterSpacing="2">{tag}</text>
      )}
      <rect width="1080" height="1920" fill="url(#vig)" />
    </svg>
  </AbsoluteFill>
);

export const ChapterTag: React.FC<{ index: string; title: string; opacity?: number }> = ({ index, title, opacity = 1 }) => (
  <div style={{ position: "absolute", left: 72, top: 262, opacity, display: "flex", alignItems: "baseline", gap: 22 }}>
    <span style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 30, color: C.steel, letterSpacing: "0.1em" }}>{index}</span>
    <span style={{ fontFamily: F.cn, fontWeight: 900, fontSize: 60, color: C.white, letterSpacing: "-0.02em" }}>{title}</span>
  </div>
);
