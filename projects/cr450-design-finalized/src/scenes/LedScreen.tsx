import React from "react";
import { C } from "../theme";

// Hand-drawn 5×7 dot-matrix glyphs — the signature device (sc01 / sc13 only).
const G: Record<string, string[]> = {
  "0": ["01110","10001","10001","10001","10001","10001","01110"],
  "1": ["00100","01100","00100","00100","00100","00100","01110"],
  "2": ["01110","10001","00001","00010","00100","01000","11111"],
  "3": ["11111","00010","00100","00010","00001","10001","01110"],
  "4": ["00010","00110","01010","10010","11111","00010","00010"],
  "5": ["11111","10000","11110","00001","00001","10001","01110"],
  "6": ["00110","01000","10000","11110","10001","10001","01110"],
  "7": ["11111","00001","00010","00100","01000","01000","01000"],
  "8": ["01110","10001","10001","01110","10001","10001","01110"],
  "9": ["01110","10001","10001","01111","00001","00010","01100"],
  "k": ["10000","10000","10010","10100","11000","10100","10010"],
  "m": ["00000","00000","11010","10101","10101","10001","10001"],
  "h": ["10000","10000","10110","11001","10001","10001","10001"],
  "/": ["00000","00001","00010","00100","01000","10000","00000"],
  " ": ["00000","00000","00000","00000","00000","00000","00000"],
};

const Dots: React.FC<{ text: string; pitch: number; x: number; y: number; on: string; glow: number }> = ({ text, pitch, x, y, on, glow }) => {
  const dots: React.ReactNode[] = [];
  let cx = x;
  for (const ch of text) {
    const g = G[ch] ?? G[" "];
    g.forEach((row, r) =>
      row.split("").forEach((b, c) => {
        if (b === "1")
          dots.push(
            <circle key={`${cx}-${r}-${c}`} cx={cx + c * pitch + pitch / 2} cy={y + r * pitch + pitch / 2} r={pitch * 0.38}
              fill={on} style={{ filter: `drop-shadow(0 0 ${glow}px ${on})` }} />,
          );
      }),
    );
    cx += 6 * pitch;
  }
  return <>{dots}</>;
};

// Physical display: bezel + unlit dot field + lit glyphs.
export const LedScreen: React.FC<{ value: string; x: number; y: number; w: number; h: number }> = ({ value, x, y, w, h }) => {
  const inset = 26, small = 10, big = 26;
  const ix = x + inset, iy = y + inset, iw = w - inset * 2, ih = h - inset * 2;
  const field: React.ReactNode[] = [];
  for (let gy = iy + small / 2; gy < iy + ih; gy += small)
    for (let gx = ix + small / 2; gx < ix + iw; gx += small)
      field.push(<circle key={`${gx}-${gy}`} cx={gx} cy={gy} r={small * 0.34} fill={C.amberOff} />);
  const digitsW = value.length * 6 * big - big;
  const unitW = 4 * 6 * 12 - 12;
  const totalW = digitsW + 34 + unitW;
  const startX = ix + (iw - totalW) / 2;
  const digitsY = iy + (ih - 7 * big) / 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <linearGradient id="bezel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1f27" />
          <stop offset="1" stopColor="#0b0d11" />
        </linearGradient>
        <radialGradient id="spill" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0" stopColor={C.amber} stopOpacity="0.10" />
          <stop offset="1" stopColor={C.amber} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 0.75} ry={h * 1.3} fill="url(#spill)" />
      <rect x={x} y={y} width={w} height={h} rx={20} fill="url(#bezel)" stroke="#2a313c" strokeWidth={2} />
      <rect x={ix - 6} y={iy - 6} width={iw + 12} height={ih + 12} rx={8} fill="#050403" />
      {field}
      <Dots text={value} pitch={big} x={startX} y={digitsY} on={C.amber} glow={7} />
      <Dots text="km/h" pitch={12} x={startX + digitsW + 34} y={digitsY + 7 * big - 7 * 12} on={C.amber} glow={4} />
      {/* glass reflection */}
      <rect x={x + 8} y={y + 8} width={w - 16} height={h * 0.32} rx={14} fill="#ffffff" opacity={0.025} />
    </svg>
  );
};

// In-scene variant: the real panel above the carriage door (sc01 / sc13), drawn over the plate.
export const LedPanel: React.FC<{ value: string; x: number; y: number; w: number; h: number; pitch: number; lit?: number }> = ({ value, x, y, w, h, pitch, lit = 1 }) => {
  const field: React.ReactNode[] = [];
  const fp = pitch / 2;
  for (let gy = y + fp; gy < y + h - fp / 2; gy += fp)
    for (let gx = x + fp; gx < x + w - fp / 2; gx += fp)
      field.push(<circle key={`${gx}-${gy}`} cx={gx} cy={gy} r={fp * 0.3} fill="#2a1a08" opacity={0.8} />);
  const small = Math.round(pitch * 0.5);
  const digitsW = value.length * 6 * pitch - pitch;
  const unitW = 4 * 6 * small - small;
  const totalW = digitsW + pitch * 1.2 + unitW;
  const sx = x + (w - totalW) / 2, sy = y + (h - 7 * pitch) / 2;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
      <defs>
        <radialGradient id="panelSpill" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor={C.amber} stopOpacity={0.38 * lit} />
          <stop offset="1" stopColor={C.amber} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={x + w / 2} cy={y + h / 2} rx={w * 0.9} ry={h * 2.2} fill="url(#panelSpill)" style={{ mixBlendMode: "screen" }} />
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} rx={3} fill="#060404" stroke="#1d1a18" strokeWidth={2} />
      {field}
      <g opacity={lit}>
        <Dots text={value} pitch={pitch} x={sx} y={sy} on={C.amber} glow={pitch * 0.45} />
        <Dots text="km/h" pitch={small} x={sx + digitsW + pitch * 1.2} y={sy + 7 * pitch - 7 * small} on={C.amber} glow={small * 0.4} />
      </g>
      <rect x={x} y={y} width={w} height={h * 0.38} fill="#ffffff" opacity={0.03} />
    </svg>
  );
};
