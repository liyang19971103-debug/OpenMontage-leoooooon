import React from "react";
import { useCurrentFrame } from "remotion";
import { C, FONT_CN, FONT_MONO, W, H, SAFE } from "./theme";

export const Subtitle: React.FC<{ lines: React.ReactNode[]; y?: number }> = ({ lines, y = 1352 }) => (
  <div style={{ position: "absolute", left: SAFE.left, width: SAFE.right - SAFE.left + 116, top: y, textAlign: "center" }}>
    {lines.map((l, i) => (
      <div key={i} style={{
        fontFamily: FONT_CN, fontWeight: 900, fontSize: 60, lineHeight: 1.28, color: C.text, letterSpacing: "0.02em",
        textShadow: "0 2px 3px rgba(0,0,0,0.85), 0 0 28px rgba(0,0,0,0.7)",
      }}>{l}</div>
    ))}
  </div>
);

export const Hi: React.FC<{ children: React.ReactNode }> = ({ children }) => <span style={{ color: C.accent }}>{children}</span>;

export const TopTag: React.FC = () => (
  <div style={{ position: "absolute", left: SAFE.left, top: SAFE.top + 8, display: "flex", alignItems: "center", gap: 18 }}>
    <div style={{ width: 14, height: 14, background: C.accent, boxShadow: `0 0 16px ${C.accent}` }} />
    <div style={{ fontFamily: FONT_CN, fontWeight: 700, fontSize: 32, color: C.text, letterSpacing: "0.08em" }}>天问二号 · 小行星采样</div>
    <div style={{ fontFamily: FONT_MONO, fontWeight: 400, fontSize: 24, color: C.textDim, letterSpacing: "0.06em" }}>2026.12.05 11:59 BJT</div>
  </div>
);

// Label with a hairline leader to a point in the picture.
export const Callout: React.FC<{
  anchor: { x: number; y: number }; at: { x: number; y: number }; title: string; value: string; sub?: string;
  accent?: boolean; align?: "left" | "right"; index?: string; titleSize?: number; rule?: { dy: number; len: number };
}> = ({ anchor, at, title, value, sub, accent, align = "left", index, titleSize = 30, rule }) => {
  const col = accent ? C.accent : C.text;
  const elbowX = at.x + (align === "left" ? -14 : 14);
  return (
    <>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polyline points={rule
          ? `${at.x},${at.y + rule.dy} ${at.x + rule.len},${at.y + rule.dy} ${anchor.x},${anchor.y}`
          : `${anchor.x},${anchor.y} ${elbowX},${at.y + 22} ${at.x},${at.y + 22}`} fill="none"
          stroke={accent ? C.accent : C.hair} strokeWidth={1.6} />
        <circle cx={anchor.x} cy={anchor.y} r={4} fill={col} />
      </svg>
      <div style={{ position: "absolute", left: align === "left" ? at.x : undefined, right: align === "right" ? W - at.x : undefined, top: at.y, textAlign: align }}>
        <div style={{ display: "flex", gap: 12, alignItems: "baseline", justifyContent: align === "left" ? "flex-start" : "flex-end" }}>
          {index && <span style={{ fontFamily: FONT_MONO, fontWeight: 500, fontSize: 24, color: C.accent }}>{index}</span>}
          <span style={{ fontFamily: FONT_CN, fontWeight: 700, fontSize: titleSize, color: col, letterSpacing: "0.06em" }}>{title}</span>
        </div>
        <div style={{ fontFamily: FONT_MONO, fontWeight: 300, fontSize: 54, color: col, letterSpacing: "-0.01em", lineHeight: 1.1, marginTop: 4 }}>{value}</div>
        {sub && <div style={{ fontFamily: FONT_MONO, fontWeight: 400, fontSize: 22, color: C.textDim, marginTop: 6, letterSpacing: "0.04em" }}>{sub}</div>}
      </div>
    </>
  );
};

export const Reticle: React.FC<{ x: number; y: number; size: number }> = ({ x, y, size }) => {
  const s = size / 2, k = size * 0.26;
  const corner = (sx: number, sy: number) => `M ${x + sx * s} ${y + sy * (s - k)} L ${x + sx * s} ${y + sy * s} L ${x + sx * (s - k)} ${y + sy * s}`;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
      <path d={[corner(-1, -1), corner(1, -1), corner(-1, 1), corner(1, 1)].join(" ")} stroke={C.accent} strokeWidth={2.4} fill="none"
        style={{ filter: `drop-shadow(0 0 6px ${C.accent})` }} />
      <line x1={x - s - 26} y1={y} x2={x - s - 8} y2={y} stroke={C.accent} strokeWidth={1.6} />
      <line x1={x + s + 8} y1={y} x2={x + s + 26} y2={y} stroke={C.accent} strokeWidth={1.6} />
    </svg>
  );
};

// Grain + vignette: one film finish shared by 3D and live footage.
export const FilmFinish: React.FC<{ vignette?: number; grain?: number }> = ({ vignette = 0.6, grain = 0.07 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 62% at 50% 46%, rgba(0,0,0,0) 52%, rgba(0,0,0,${vignette}) 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay" }}>
        <filter id={`gr${f % 6}`}><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={f % 6} /></filter>
        <rect width={W} height={H} filter={`url(#gr${f % 6})`} />
      </svg>
    </>
  );
};
