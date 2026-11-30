import React from "react";
import { AbsoluteFill, staticFile } from "remotion";
import { FPB, FPBAR, clamp, easeInExpo, easeOutExpo } from "./timeline";
import { CJK_HEAVY, CJK_LIGHT, LATIN_DISPLAY, MONO } from "./fonts";

// Palette — Swiss poster / risograph. Red is the dot; everything else serves it.
export const C = {
  paper: "#ECE8DE",
  paperDeep: "#E2DDD0",
  ink: "#121212",
  night: "#0A0A0A",
  red: "#E5341D",
  cobalt: "#2A45D8",
  grey: "#B8B2A4",
};

export type Tone = "paper" | "night";
export const fg = (t: Tone) => (t === "paper" ? C.ink : C.paper);

// ---------------------------------------------------------------- grain
/** Risograph/paper tooth. 4 pre-baked tiles, re-dealt every 2 frames. */
export const Grain: React.FC<{ f: number; tone: Tone; strength?: number }> = ({ f, tone, strength = 1 }) => {
  const k = Math.floor(f / 2) % 4;
  const ox = ((Math.floor(f / 2) * 173) % 512) | 0;
  const oy = ((Math.floor(f / 2) * 311) % 512) | 0;
  return (
    <AbsoluteFill
      style={{
        backgroundImage: `url(${staticFile(`grain_${k}.png`)})`,
        backgroundPosition: `${ox}px ${oy}px`,
        backgroundSize: "512px 512px",
        mixBlendMode: tone === "paper" ? "multiply" : "screen",
        opacity: (tone === "paper" ? 0.55 : 0.22) * strength,
        pointerEvents: "none",
      }}
    />
  );
};

/** Soft vignette, keeps the eye centered. */
export const Vignette: React.FC<{ tone: Tone }> = ({ tone }) => (
  <AbsoluteFill
    style={{
      background:
        tone === "paper"
          ? "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(60,45,20,0.16) 100%)"
          : "radial-gradient(ellipse at center, rgba(0,0,0,0) 45%, rgba(0,0,0,0.55) 100%)",
      pointerEvents: "none",
    }}
  />
);

// ---------------------------------------------------------------- captions
/**
 * Kinetic caption. Chinese characters rise out of a mask with an expo ease,
 * staggered 2 frames apart so the line "types" in time with the 16th grid;
 * English sub-line types in monospace one glyph per frame.
 */
export const Caption: React.FC<{
  f: number;
  a: number; // in-frame (lands on a beat)
  b: number; // out-frame
  zh: string;
  en?: string;
  tone: Tone;
  x?: number;
  y?: number;
  size?: number;
  align?: "left" | "center";
  accentLast?: boolean; // last glyph in red
  plate?: boolean; // solid label block behind the text (legible over busy fields)
}> = ({ f, a, b, zh, en, tone, x = 120, y = 780, size = 84, align = "left", accentLast = false, plate = false }) => {
  if (f < a - 2 || f > b + 14) return null;
  const chars = Array.from(zh);
  const col = fg(tone);
  const plateIn = easeOutExpo(clamp((f - a + 2) / 8));
  const plateOut = easeInExpo(clamp((f - b - 4) / 8));
  const plateEl = plate ? (
    <div
      style={{
        position: "absolute",
        left: -28,
        top: -18,
        width: chars.length * size * 1.02 + 56,
        height: size * 1.1 + (en ? 66 : 30),
        background: tone === "paper" ? C.paper : C.night,
        transformOrigin: plateOut > 0 ? "100% 50%" : "0% 50%",
        transform: `scaleX(${plateIn * (1 - plateOut)})`,
      }}
    />
  ) : null;
  return (
    <div
      style={{
        position: "absolute",
        left: align === "left" ? x : 0,
        width: align === "center" ? "100%" : undefined,
        top: y,
        textAlign: align,
        pointerEvents: "none",
      }}
    >
      {plateEl}
      <div style={{ position: "relative", display: "inline-flex", overflow: "hidden", paddingBottom: 8, paddingTop: 4 }}>
        {chars.map((ch, i) => {
          const tin = easeOutExpo(clamp((f - a - i * 2) / 10));
          const tout = easeInExpo(clamp((f - b - i * 1.5) / 8));
          const yy = (1 - tin) * 110 - tout * 110;
          const isAccent = accentLast && i === chars.length - 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                transform: `translateY(${yy}%)`,
                fontFamily: CJK_HEAVY,
                fontWeight: 900,
                fontSize: size,
                lineHeight: 1.1,
                letterSpacing: "0.02em",
                color: isAccent ? C.red : col,
              }}
            >
              {ch}
            </span>
          );
        })}
      </div>
      {en ? (
        <div
          style={{
            position: "relative",
            marginTop: 10,
            fontFamily: MONO,
            fontWeight: 500,
            fontSize: 20,
            letterSpacing: "0.32em",
            color: col,
            opacity: 0.72 * (1 - clamp((f - b) / 8)),
          }}
        >
          {en.slice(0, Math.max(0, Math.floor((f - a - 4) * 1.2)))}
          <span style={{ opacity: (Math.floor(f / 8) % 2 === 0 && f < b) ? 1 : 0 }}>_</span>
        </div>
      ) : null}
    </div>
  );
};

// ---------------------------------------------------------------- HUD
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Swiss-print meta layer: chapter, title, bar counter, beat squares, timecode. */
export const HUD: React.FC<{
  f: number;
  tone: Tone;
  chapter: string; // e.g. "01"
  name: string; // e.g. "点 POINT"
  opacity?: number;
}> = ({ f, tone, chapter, name, opacity = 1 }) => {
  const col = fg(tone);
  const barN = Math.floor(f / FPBAR) + 1;
  const beat = Math.floor((f % FPBAR) / FPB);
  const s = Math.floor(f / 30);
  const ff = f % 30;
  const common: React.CSSProperties = {
    position: "absolute",
    fontFamily: MONO,
    fontWeight: 500,
    fontSize: 17,
    letterSpacing: "0.22em",
    color: col,
    opacity: 0.78 * opacity,
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {/* top-left: chapter */}
      <div style={{ ...common, left: 120, top: 84, display: "flex", alignItems: "baseline", gap: 18, opacity: opacity }}>
        <span style={{ fontFamily: LATIN_DISPLAY, fontSize: 34, letterSpacing: 0, color: col }}>{chapter}</span>
        <span style={{ fontFamily: CJK_LIGHT, fontWeight: 400, fontSize: 18, letterSpacing: "0.3em", color: col, opacity: 0.85 }}>
          {name}
        </span>
      </div>
      {/* top-right: title */}
      <div style={{ ...common, right: 120, top: 92, textAlign: "right" }}>
        ONE DOT <span style={{ color: C.red }}>●</span> 一个点
      </div>
      {/* hairline rules */}
      <div style={{ position: "absolute", left: 120, right: 120, top: 140, height: 1, background: col, opacity: 0.18 * opacity }} />
      <div style={{ position: "absolute", left: 120, right: 120, bottom: 140, height: 1, background: col, opacity: 0.18 * opacity }} />
      {/* bottom-right: bar counter + beat squares + timecode */}
      <div style={{ ...common, right: 120, bottom: 92, display: "flex", alignItems: "center", gap: 22 }}>
        <span>BAR {pad2(barN)}/37</span>
        <span style={{ display: "inline-flex", gap: 6 }}>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              style={{
                width: 10,
                height: 10,
                display: "inline-block",
                border: `1.5px solid ${i === beat ? C.red : col}`,
                background: i === beat ? C.red : "transparent",
              }}
            />
          ))}
        </span>
        <span>
          00:{pad2(s)}:{pad2(ff)}
        </span>
        <span>120 BPM</span>
      </div>
    </AbsoluteFill>
  );
};

/** Print registration mark (crosshair in a circle). */
export const RegMark: React.FC<{ x: number; y: number; r?: number; color: string; opacity?: number }> = ({
  x,
  y,
  r = 22,
  color,
  opacity = 1,
}) => (
  <svg
    style={{ position: "absolute", left: x - r * 1.6, top: y - r * 1.6, opacity }}
    width={r * 3.2}
    height={r * 3.2}
    viewBox={`${-r * 1.6} ${-r * 1.6} ${r * 3.2} ${r * 3.2}`}
  >
    <circle r={r} fill="none" stroke={color} strokeWidth={1.4} />
    <line x1={-r * 1.6} x2={r * 1.6} y1={0} y2={0} stroke={color} strokeWidth={1.4} />
    <line y1={-r * 1.6} y2={r * 1.6} x1={0} x2={0} stroke={color} strokeWidth={1.4} />
  </svg>
);

