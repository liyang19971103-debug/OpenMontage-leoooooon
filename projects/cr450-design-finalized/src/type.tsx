import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, FPS } from "./theme";

// Typographic system (art-direction §11). Four layers, each with its own face and motion:
//  L1 HeroNumber — Inter Tight ExtraLight, odometer roll, the single focal point of a shot
//  L2 Headline   — Noto Serif SC Heavy, line-by-line mask rise
//  L3 Captions   — Noto Sans SC Medium (see Captions.tsx), soft rise
//  L4 Kicker / Label — IBM Plex Mono caps typed on a growing hairline; Noto Sans SC labels

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const useT = () => useCurrentFrame() / FPS;

export const Kicker: React.FC<{ text: string; at?: number; color?: string; marker?: boolean; style?: React.CSSProperties }> = ({ text, at = 0, color = C.steel, marker, style }) => {
  const t = useT();
  const rule = interpolate(t, [at, at + 0.35], [0, 36], { ...clamp, easing: EASE.data });
  const n = Math.floor(Math.max(0, (t - at - 0.15) * FPS) * 1.4);
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, fontFamily: F.mono, fontWeight: 500, fontSize: 21, letterSpacing: "0.24em", color, textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>
      {marker ? <span style={{ width: 9, height: 9, borderRadius: 9, background: C.signal, boxShadow: `0 0 14px ${C.signalGlow}`, opacity: rule / 36 }} />
        : <span style={{ width: rule, height: 1.5, background: color }} />}
      <span>{text.slice(0, n)}</span>
    </div>
  );
};

export const Headline: React.FC<{ lines: React.ReactNode[]; at?: number; size?: number; static?: boolean; style?: React.CSSProperties }> = ({ lines, at = 0, size = 68, static: still, style }) => {
  const t = useT();
  return (
    <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: size, lineHeight: 1.24, letterSpacing: "0.01em", color: C.white, ...style }}>
      {lines.map((l, i) => {
        const p = still ? 1 : interpolate(t, [at + i * 0.12, at + i * 0.12 + 0.55], [0, 1], { ...clamp, easing: EASE.data });
        return (
          <div key={i} style={still ? undefined : { overflow: "hidden", paddingBottom: "0.08em", marginBottom: "-0.08em" }}>
            <div style={{ transform: `translateY(${(1 - p) * 105}%)` }}>{l}</div>
          </div>
        );
      })}
    </div>
  );
};

// Odometer: each digit column scrolls continuously with the value, so a rising
// value reads as mechanical counting; fast columns get motion blur.
export const HeroNumber: React.FC<{ value: number; decimals?: number; size?: number; unit?: string; color?: string; weight?: number; minDigits?: number; style?: React.CSSProperties; prev?: number }> = ({
  value, decimals = 0, size = 220, unit, color = C.white, weight = 200, minDigits = 1, style, prev,
}) => {
  const scaled = Math.round(value * 10 ** decimals * 1e4) / 1e4;
  const intDigits = Math.max(minDigits + decimals, String(Math.floor(Math.abs(scaled))).length);
  const vel = prev === undefined ? 0 : Math.abs(value - prev) * 10 ** decimals;
  const cols: React.ReactNode[] = [];
  for (let i = intDigits - 1; i >= 0; i--) {
    const raw = scaled / 10 ** i;
    // carry only in the last 15% of the lower digit's turn (mechanical odometer)
    const below = i === 0 ? 0 : (scaled % 10 ** i) / 10 ** i;
    const whole = Math.floor(raw % 10);
    const roll = i === 0 ? (raw % 10) : whole + Math.max(0, (below - 0.85) / 0.15);
    const blur = Math.min(10, (vel / 10 ** i) * 0.9);
    const hidden = i > decimals && Math.floor(scaled / 10 ** i) === 0 && i >= minDigits + decimals;
    cols.push(
      <span key={i} style={{ display: "inline-block", width: "0.56em", height: "1em", overflow: "hidden", position: "relative", opacity: hidden ? 0 : 1 }}>
        <span style={{ position: "absolute", left: 0, right: 0, top: 0, textAlign: "center", transform: `translateY(${-roll}em)`, filter: blur > 0.3 ? `blur(${blur}px)` : undefined }}>
          {Array.from({ length: 11 }, (_, d) => <div key={d} style={{ height: "1em", lineHeight: "1em" }}>{d % 10}</div>)}
        </span>
      </span>,
    );
    if (i === decimals && decimals > 0) cols.push(<span key="dot" style={{ display: "inline-block", width: "0.24em", textAlign: "center" }}>.</span>);
  }
  return (
    <div style={{ display: "flex", alignItems: "flex-start", fontFamily: F.num, fontWeight: weight, fontSize: size, lineHeight: 1, letterSpacing: "-0.02em", color, fontVariantNumeric: "tabular-nums", ...style }}>
      {cols}
      {unit && <span style={{ fontFamily: F.num, fontWeight: 400, fontSize: size * 0.17, letterSpacing: "0.02em", marginLeft: size * 0.06, marginTop: size * 0.14, color: C.label }}>{unit}</span>}
    </div>
  );
};

export const Label: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({ children, color = C.label, size = 26, style }) => (
  <div style={{ fontFamily: F.cn, fontWeight: 400, fontSize: size, letterSpacing: "0.06em", color, ...style }}>{children}</div>
);

// Red as light: a short glowing bar used to mark the one "problem" element.
export const Marker: React.FC<{ w?: number; opacity?: number }> = ({ w = 28, opacity = 1 }) => (
  <span style={{ display: "inline-block", width: w, height: 4, background: C.signal, boxShadow: `0 0 12px ${C.signalGlow}`, opacity, verticalAlign: "middle" }} />
);
