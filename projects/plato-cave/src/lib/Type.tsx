import React from "react";
import { C, F } from "../timeline";
import { Tone } from "../subs";
import { clamp, easeOut, fit, inv, prog, spr } from "./util";

const TONE: Record<Tone, string> = { fire: C.fire, cold: C.screen, gold: C.sunGold, red: "#FF5A3C", plain: C.text };

/** Narrator subtitle: fixed band, rise + de-blur in, quick fade out. One keyword coloured. */
export const NarratorLine: React.FC<{ f: number; at: number; end: number; text: string; keyword?: string; tone?: Tone; light?: boolean }> = ({
  f,
  at,
  end,
  text,
  keyword,
  tone = "plain",
  light,
}) => {
  const i = prog(f, at, 7);
  const o = 1 - clamp(inv(end - 5, end, f));
  const size = fit(text, 58, 960);
  const kc = TONE[tone];
  const parts = keyword && text.includes(keyword) ? text.split(keyword) : [text];
  const base = light ? C.ink : C.text;
  const keyStyle: React.CSSProperties = light
    ? { color: C.ink, background: `linear-gradient(transparent 55%, ${kc}aa 55%)` }
    : { color: kc, textShadow: "0 0 3px #000, 0 0 3px #000, 0 2px 14px rgba(0,0,0,.95)" };
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        width: 1080,
        top: 1262,
        textAlign: "center",
        fontFamily: F.sans,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.02em",
        color: base,
        opacity: i * o,
        transform: `translateY(${(1 - i) * 18}px)`,
        filter: `blur(${(1 - i) * 6}px)`,
        textShadow: light ? "0 0 3px #F6EEDD, 0 0 3px #F6EEDD, 0 0 16px rgba(246,238,221,.95)" : "0 0 3px rgba(0,0,0,.9), 0 2px 18px rgba(0,0,0,.9)",
        whiteSpace: "pre",
      }}
    >
      {parts.length === 1 ? (
        text
      ) : (
        <>
          {parts[0]}
          <span style={keyStyle}>{keyword}</span>
          {parts.slice(1).join(keyword)}
        </>
      )}
    </div>
  );
};

/** Serif slam that lands on a cue: spring scale-down + motion-blur ghost (atlas:linear-motion-blur). */
export const Slam: React.FC<{
  f: number;
  at: number;
  out?: number;
  children: React.ReactNode;
  size: number;
  color?: string;
  from?: number;
  glow?: string;
  style?: React.CSSProperties;
  weight?: number;
  font?: string;
  spacing?: string;
}> = ({ f, at, out, children, size, color = C.text, from = 1.5, glow, style, weight = 900, font = F.serif, spacing = "0.04em" }) => {
  if (f < at) return null;
  const s = spr(f, at, { damping: 14, stiffness: 200, mass: 0.9 });
  const scale = from + (1 - from) * s;
  const leave = out !== undefined ? prog(f, out, 8) : 0;
  const op = clamp(inv(at, at + 3, f)) * (1 - leave);
  const blur = clamp(1 - s) * 10 + leave * 8;
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.2,
        color,
        letterSpacing: spacing,
        transform: `scale(${scale * (1 + leave * 0.06)})`,
        opacity: op,
        filter: `blur(${blur}px)`,
        textShadow: glow ? `0 0 40px ${glow}, 0 0 90px ${glow}` : "0 4px 30px rgba(0,0,0,.7)",
        whiteSpace: "pre",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Calm rise-in for labels. */
export const Rise: React.FC<{ f: number; at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; dy?: number; dur?: number }> = ({
  f,
  at,
  out,
  children,
  style,
  dy = 24,
  dur = 12,
}) => {
  if (f < at) return null;
  const i = easeOut(clamp(inv(at, at + dur, f)));
  const o = out !== undefined ? 1 - clamp(inv(out, out + 8, f)) : 1;
  return <div style={{ opacity: i * o, transform: `translateY(${(1 - i) * dy}px)`, filter: `blur(${(1 - i) * 5}px)`, ...style }}>{children}</div>;
};

/** Centered block helper. */
export const Center: React.FC<{ top: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ top, children, style }) => (
  <div style={{ position: "absolute", left: 0, width: 1080, top, display: "flex", flexDirection: "column", alignItems: "center", ...style }}>{children}</div>
);
