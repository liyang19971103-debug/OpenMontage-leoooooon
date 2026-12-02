import React from "react";
import { C, F } from "../timeline";
import { backOut, clamp, easeOut, inv, prog, spr } from "./util";

type Style = React.CSSProperties;

/**
 * Word slam, landing exactly on a score cue.
 * Motion: drops in from scale `from` with a spring + a short directional
 * ghost trail (ported from 素材库 atlas:linear-motion-blur — the trail is
 * N copies offset along the motion vector, alpha falling off).
 */
export const Slam: React.FC<{
  f: number;
  at: number;
  children: React.ReactNode;
  size: number;
  color?: string;
  weight?: number;
  font?: string;
  from?: number;
  ghost?: string;
  out?: number; // frame at which it leaves (fades/compresses)
  style?: Style;
  letterSpacing?: string;
}> = ({ f, at, children, size, color = C.text, weight = 900, font = F.sans, from = 1.6, ghost, out, style, letterSpacing = "-0.02em" }) => {
  if (f < at) return null;
  const s = spr(f, at, { damping: 13, stiffness: 220, mass: 0.8 });
  const scale = from + (1 - from) * s;
  const blur = clamp(1 - s) * 1;
  const leave = out !== undefined ? prog(f, out, 8) : 0;
  const op = clamp(inv(at, at + 3, f)) * (1 - leave);
  const g = ghost ?? color;
  const trail = blur > 0.04 ? [1, 2, 3, 4].map((k) => `0 ${-k * 14 * blur}px 0 ${hexA(g, 0.22 / k)}`).join(",") : "none";
  return (
    <div
      style={{
        fontFamily: font,
        fontWeight: weight,
        fontSize: size,
        lineHeight: 1.12,
        color,
        letterSpacing,
        transform: `scale(${scale * (1 - leave * 0.15)})`,
        opacity: op,
        textShadow: trail,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Character-by-character reveal (one glyph per `per` frames), with caret. */
export const TypeOn: React.FC<{ f: number; at: number; text: string; per?: number; caret?: boolean; style?: Style; caretColor?: string }> = ({
  f,
  at,
  text,
  per = 2,
  caret = false,
  style,
  caretColor = C.lime,
}) => {
  if (f < at) return null;
  const chars = Array.from(text);
  const n = Math.min(chars.length, Math.floor((f - at) / per) + 1);
  const blink = Math.floor((f - at) / 15) % 2 === 0;
  return (
    <div style={{ whiteSpace: "pre", ...style }}>
      {chars.slice(0, n).join("")}
      {caret && <span style={{ color: caretColor, opacity: n < chars.length || blink ? 1 : 0 }}>▍</span>}
    </div>
  );
};

/** Rise-in for calm lines (no spring overshoot) — used in the quiet half. */
export const Rise: React.FC<{ f: number; at: number; children: React.ReactNode; style?: Style; dur?: number; dy?: number; out?: number }> = ({
  f,
  at,
  children,
  style,
  dur = 14,
  dy = 26,
  out,
}) => {
  if (f < at) return null;
  const p = prog(f, at, dur, easeOut);
  const leave = out !== undefined ? prog(f, out, 10) : 0;
  return (
    <div style={{ opacity: p * (1 - leave), transform: `translateY(${(1 - p) * dy - leave * 14}px)`, filter: `blur(${(1 - p) * 8}px)`, ...style }}>
      {children}
    </div>
  );
};

/** Strike-through line drawn across its parent. */
export const Strike: React.FC<{ f: number; at: number; dur?: number; color?: string; thick?: number; top?: string }> = ({
  f,
  at,
  dur = 8,
  color = C.red,
  thick = 14,
  top = "54%",
}) => {
  const p = prog(f, at, dur, (t) => backOut(t, 0.6));
  if (p <= 0) return null;
  return <div style={{ position: "absolute", left: "-3%", top, height: thick, width: `${p * 106}%`, background: color, borderRadius: 2 }} />;
};

export const hexA = (hex: string, a: number) => {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${clamp(a)})`;
};

/**
 * 讲述者字幕轨 — fixed position, one line at a time, one coloured keyword.
 * Enter: 6-frame rise + de-blur; exit: 4-frame fade. Paper mode switches to ink
 * and turns the "减" keyword into a lime highlighter band (lime text has no contrast on paper).
 */
export const NarratorLine: React.FC<{ f: number; at: number; end: number; text: string; keyword?: string; tone?: string; paper: boolean; top?: number }> = ({
  f,
  at,
  end,
  text,
  keyword,
  tone = "plain",
  paper,
  top = 1236,
}) => {
  const pIn = prog(f, at, 6);
  const pOut = end === Infinity ? 0 : clamp(inv(end - 4, end, f));
  const op = pIn * (1 - pOut);
  if (op <= 0) return null;
  let units = 0;
  for (const ch of text) units += /[\x00-\xff]/.test(ch) ? 0.58 : 1;
  const size = Math.min(66, 940 / units);
  const keyColor = tone === "add" ? C.amber : tone === "red" ? C.red : tone === "sub" ? (paper ? C.ink : C.lime) : paper ? C.ink : C.text;
  const i = keyword ? text.indexOf(keyword) : -1;
  const keyStyle: Style =
    paper && tone === "sub"
      ? { background: `linear-gradient(transparent 58%, ${C.lime} 58%)` }
      : { color: keyColor };
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top,
        height: 120,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: F.sans,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: "0.01em",
        color: paper ? C.ink : C.text,
        textShadow: paper ? "none" : "0 4px 22px rgba(0,0,0,.85)",
        opacity: op,
        transform: `translateY(${(1 - easeOut(pIn)) * 18}px)`,
        filter: `blur(${(1 - pIn) * 6}px)`,
        whiteSpace: "pre",
        pointerEvents: "none",
      }}
    >
      {i < 0 ? (
        text
      ) : (
        <>
          {text.slice(0, i)}
          <span style={keyStyle}>{keyword}</span>
          {text.slice(i + keyword!.length)}
        </>
      )}
    </div>
  );
};
