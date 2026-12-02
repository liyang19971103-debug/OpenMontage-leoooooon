import React from "react";
import { clamp, easeOutExpo, hash } from "./util";

export const ZH = "'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', 'WenQuanYi Zen Hei', sans-serif";
export const MONO = "'JetBrains Mono', 'SFMono-Regular', Consolas, monospace";

export interface GlitchTextProps {
  text: string;
  size: number;
  color?: string;
  /** frames since this text appeared (local) */
  age: number;
  /** 0..1 extra glitch amount (e.g. driven by the kick envelope) */
  glitch?: number;
  /** global frame, seeds the slice pattern */
  seed: number;
  weight?: number;
  font?: string;
  split?: [string, string];
  letterSpacing?: number;
  slam?: boolean;
  style?: React.CSSProperties;
}

/**
 * Kinetic slam + RGB channel split + block-glitch slices
 * (atlas:kinetic-typography, atlas:rgb-channel-split, atlas:block-glitch).
 */
export const GlitchText: React.FC<GlitchTextProps> = ({
  text,
  size,
  color = "#F4F6FA",
  age,
  glitch = 0,
  seed,
  weight = 900,
  font = ZH,
  split = ["#FF2E3F", "#00F0FF"],
  letterSpacing = 0,
  slam = true,
  style,
}) => {
  const t = clamp(age / 9);
  const e = easeOutExpo(t);
  const scale = slam ? 1.45 - 0.45 * e : 1;
  const blur = slam ? (1 - e) * 14 : 0;
  const opacity = clamp(age / 2.5);
  // glitch energy: strong at birth, then follows external drive
  const g = clamp((1 - clamp(age / 7)) * 1.0 + glitch);
  const dx = g * 16 * (hash(seed * 1.3) > 0.5 ? 1 : -1);
  const base: React.CSSProperties = {
    fontFamily: font,
    fontWeight: weight,
    fontSize: size,
    lineHeight: 1.08,
    letterSpacing,
    whiteSpace: "pre",
    textAlign: "center",
  };
  const slices = g > 0.15 ? 5 : 0;
  return (
    <div
      style={{
        position: "relative",
        display: "inline-block",
        transform: `scale(${scale})`,
        filter: blur > 0.3 ? `blur(${blur}px)` : undefined,
        opacity,
        ...style,
      }}
    >
      <div style={{ ...base, color: split[0], position: "absolute", inset: 0, transform: `translateX(${-dx}px)`, mixBlendMode: "screen", opacity: g > 0.02 ? 0.9 : 0 }}>{text}</div>
      <div style={{ ...base, color: split[1], position: "absolute", inset: 0, transform: `translateX(${dx}px)`, mixBlendMode: "screen", opacity: g > 0.02 ? 0.9 : 0 }}>{text}</div>
      <div style={{ ...base, color, position: "relative", opacity: slices ? 0.15 : 1 }}>{text}</div>
      {Array.from({ length: slices }).map((_, i) => {
        const top = (i / slices) * 100;
        const h = 100 / slices;
        const off = (hash(seed * 7.1 + i * 3.3) - 0.5) * 120 * g;
        return (
          <div
            key={i}
            style={{
              ...base,
              color,
              position: "absolute",
              inset: 0,
              clipPath: `inset(${top}% 0 ${100 - top - h}% 0)`,
              transform: `translateX(${off}px)`,
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
};

/** Small HUD label in mono. */
export const Hud: React.FC<{ children: React.ReactNode; color?: string; size?: number; style?: React.CSSProperties }> = ({
  children,
  color = "rgba(244,246,250,0.75)",
  size = 26,
  style,
}) => (
  <div style={{ fontFamily: MONO, fontWeight: 500, fontSize: size, color, letterSpacing: 4, whiteSpace: "pre", ...style }}>{children}</div>
);

/** Typewriter: reveal `text` over `frames` starting at age 0. */
export const typed = (text: string, age: number, cps = 1.5) => {
  const chars = Array.from(text);
  const n = Math.max(0, Math.min(chars.length, Math.floor(age / cps)));
  return chars.slice(0, n).join("");
};

export const Center: React.FC<{ y?: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ y = 960, children, style }) => (
  <div
    style={{
      position: "absolute",
      left: 0,
      right: 0,
      top: y,
      display: "flex",
      justifyContent: "center",
      transform: "translateY(-50%)",
      ...style,
    }}
  >
    {children}
  </div>
);
