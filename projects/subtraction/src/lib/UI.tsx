import React from "react";
import { C, F } from "../timeline";
import { hexA } from "./Type";
import { clamp, easeOut, inv, lerp, prog, pulse } from "./util";

type Style = React.CSSProperties;

export const Abs: React.FC<{ children?: React.ReactNode; style?: Style }> = ({ children, style }) => (
  <div style={{ position: "absolute", ...style }}>{children}</div>
);

/** Centered column (safe area: avoids the platform UI at bottom/right). */
export const Center: React.FC<{ children?: React.ReactNode; top?: number; style?: Style }> = ({ children, top = 0, style }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      textAlign: "center",
      ...style,
    }}
  >
    {children}
  </div>
);

/** System window chrome (title bar with three square controls — not traffic lights). */
export const Win: React.FC<{ title: string; w: number; children?: React.ReactNode; style?: Style; accent?: string; dark?: boolean }> = ({
  title,
  w,
  children,
  style,
  accent = C.line,
  dark = true,
}) => (
  <div
    style={{
      width: w,
      background: dark ? C.panel : "#FFFFFF",
      border: `2px solid ${accent}`,
      borderRadius: 18,
      overflow: "hidden",
      boxShadow: dark ? "0 30px 80px rgba(0,0,0,.55)" : "0 24px 60px rgba(0,0,0,.12)",
      ...style,
    }}
  >
    <div
      style={{
        height: 64,
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "0 24px",
        borderBottom: `2px solid ${accent}`,
        fontFamily: F.mono,
        fontSize: 26,
        color: dark ? C.dim : C.inkDim,
        letterSpacing: "0.04em",
      }}
    >
      <span style={{ width: 14, height: 14, border: `2px solid ${dark ? C.faint : C.inkDim}` }} />
      <span style={{ width: 14, height: 14, border: `2px solid ${dark ? C.faint : C.inkDim}` }} />
      <span style={{ flex: 1, textAlign: "center", marginRight: 40 }}>{title}</span>
    </div>
    <div style={{ padding: 28 }}>{children}</div>
  </div>
);

/** Segmented storage bar (LCD cells). value 0..100. */
export const StorageBar: React.FC<{ value: number; w: number; h?: number; color?: string; cells?: number; jitter?: number }> = ({
  value,
  w,
  h = 34,
  color = C.amber,
  cells = 40,
  jitter = 0,
}) => {
  const on = (value / 100) * cells;
  return (
    <div style={{ display: "flex", gap: 4, width: w, height: h }}>
      {Array.from({ length: cells }).map((_, i) => {
        const fillAmt = clamp(on - i);
        const hot = i > cells * 0.9;
        return (
          <div
            key={i}
            style={{
              flex: 1,
              background: fillAmt > 0 ? (hot ? C.red : color) : C.panel2,
              opacity: fillAmt > 0 ? 0.35 + 0.65 * fillAmt : 1,
              transform: jitter && fillAmt > 0 ? `translateY(${Math.sin(i * 1.7 + jitter) * 2}px)` : undefined,
            }}
          />
        );
      })}
    </div>
  );
};

/** File glyph: page with a folded corner, tinted by type. */
export const FileIcon: React.FC<{ color: string; size?: number; lock?: boolean }> = ({ color, size = 54, lock }) => (
  <svg width={size} height={size * 1.2} viewBox="0 0 50 60">
    <path d="M4 2 H34 L46 14 V58 H4 Z" fill={hexA(color, 0.16)} stroke={color} strokeWidth={3} strokeLinejoin="round" />
    <path d="M34 2 V14 H46" fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />
    {lock ? (
      <g fill={color}>
        <rect x={15} y={32} width={20} height={16} rx={2} />
        <path d="M19 32 V27 a6 6 0 0 1 12 0 V32" fill="none" stroke={color} strokeWidth={3} />
      </g>
    ) : (
      <g stroke={color} strokeWidth={3}>
        <line x1={12} y1={30} x2={38} y2={30} />
        <line x1={12} y1={39} x2={38} y2={39} />
        <line x1={12} y1={48} x2={28} y2={48} />
      </g>
    )}
  </svg>
);

export const FolderIcon: React.FC<{ color: string; size?: number }> = ({ color, size = 120 }) => (
  <svg width={size} height={size * 0.8} viewBox="0 0 60 48">
    <path d="M2 8 H22 L27 13 H58 V46 H2 Z" fill={hexA(color, 0.18)} stroke={color} strokeWidth={3} strokeLinejoin="round" />
  </svg>
);

/** One file row: icon · name · size. */
export const FileRow: React.FC<{ name: string; size: string; color: string; w?: number; style?: Style; lock?: boolean; hi?: number }> = ({
  name,
  size,
  color,
  w = 900,
  style,
  lock,
  hi = 0,
}) => (
  <div
    style={{
      width: w,
      height: 104,
      display: "flex",
      alignItems: "center",
      gap: 26,
      padding: "0 28px",
      boxSizing: "border-box",
      background: hi > 0 ? hexA(color, 0.08 + 0.12 * hi) : C.panel,
      border: `2px solid ${hi > 0 ? hexA(color, 0.4 + 0.6 * hi) : C.line}`,
      borderRadius: 14,
      ...style,
    }}
  >
    <FileIcon color={color} size={46} lock={lock} />
    <div style={{ flex: 1, fontFamily: F.sans, fontWeight: 500, fontSize: 40, color: C.text, textAlign: "left", whiteSpace: "nowrap" }}>{name}</div>
    <div style={{ fontFamily: F.mono, fontWeight: 500, fontSize: 30, color }}>{size}</div>
  </div>
);

/** Pointer cursor with click ripple. `clicks` are frames. */
export const Cursor: React.FC<{ x: number; y: number; f: number; clicks?: number[]; color?: string; dark?: boolean }> = ({ x, y, f, clicks = [], color, dark = true }) => {
  let ripple = 0;
  for (const c of clicks) if (f >= c && f - c < 14) ripple = 1 - (f - c) / 14;
  const press = clicks.some((c) => f >= c && f - c < 4) ? 0.86 : 1;
  const fill = dark ? "#FFFFFF" : C.ink;
  const stroke = dark ? C.ink : "#FFFFFF";
  return (
    <div style={{ position: "absolute", left: x, top: y, width: 0, height: 0, zIndex: 50 }}>
      {ripple > 0 && (
        <div
          style={{
            position: "absolute",
            left: -40 - (1 - ripple) * 30,
            top: -40 - (1 - ripple) * 30,
            width: 80 + (1 - ripple) * 60,
            height: 80 + (1 - ripple) * 60,
            borderRadius: "50%",
            border: `4px solid ${color ?? C.lime}`,
            opacity: ripple,
          }}
        />
      )}
      <svg width={56} height={72} viewBox="0 0 28 36" style={{ transform: `scale(${press})`, transformOrigin: "0 0" }}>
        <path d="M2 2 L2 28 L9 22 L14 33 L19 31 L14 20 L24 20 Z" fill={fill} stroke={stroke} strokeWidth={2} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** Piecewise path for the cursor: waypoints [frame, x, y]; eased between. */
export const pathAt = (f: number, pts: [number, number, number][]) => {
  if (f <= pts[0][0]) return { x: pts[0][1], y: pts[0][2] };
  for (let i = 1; i < pts.length; i++) {
    const [f1, x1, y1] = pts[i];
    const [f0, x0, y0] = pts[i - 1];
    if (f <= f1) {
      const t = easeOut(inv(f0, f1, f));
      return { x: lerp(x0, x1, t), y: lerp(y0, y1, t) };
    }
  }
  const l = pts[pts.length - 1];
  return { x: l[1], y: l[2] };
};

/** Top status strip — the device's own HUD. Fades out when the screen turns to paper. */
export const HUD: React.FC<{ f: number; storage: number; label?: string; color?: string; opacity?: number; dark?: boolean }> = ({
  f,
  storage,
  label = "你的人生",
  color = C.amber,
  opacity = 1,
  dark = true,
}) => {
  const ink = dark ? C.dim : C.inkDim;
  const blink = storage > 99 ? (Math.floor(f / 8) % 2 === 0 ? 1 : 0.35) : 1;
  return (
    <div
      style={{
        position: "absolute",
        left: 60,
        right: 60,
        top: 150,
        display: "flex",
        alignItems: "center",
        gap: 22,
        fontFamily: F.mono,
        fontSize: 28,
        color: ink,
        opacity,
        letterSpacing: "0.05em",
      }}
    >
      <span style={{ fontFamily: F.sans, fontWeight: 500 }}>{label}</span>
      <span style={{ flex: 1, height: 2, background: dark ? C.line : "#D6D5CF" }} />
      <span>存储</span>
      <span style={{ width: 160, height: 18, border: `2px solid ${ink}`, padding: 2, boxSizing: "border-box" }}>
        <span style={{ display: "block", height: "100%", width: `${clamp(storage / 100) * 100}%`, background: storage > 95 ? C.red : color, opacity: blink }} />
      </span>
      <span style={{ color: storage > 95 ? C.red : dark ? C.text : C.ink, minWidth: 110, textAlign: "right" }}>{storage.toFixed(1)}%</span>
    </div>
  );
};

/** Little bouncing "tick" mark when a UI event lands. */
export const tickScale = (f: number, at: number) => (f < at ? 0 : 1 + 0.25 * pulse(f - at, 6));

export const fadeIn = (f: number, at: number, d = 10) => prog(f, at, d);
