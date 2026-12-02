import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { clamp, prog, easeOutCubic, easeOutExpo, seeded, SANS, FPS, pal, TL, fadeOut, alpha } from "./core";

// ---------------------------------------------------------------------------
// BlurReveal — port of Codrops "Scroll Blur Typography" (fx-1 / fx-3) from
// scroll-scrub to frame time: each char goes blur(10px)+brightness(0) ->
// sharp with a per-char stagger. variant "stretch" adds fx-3's
// scaleX 1.8 / scaleY 0.1 -> 1.
// ---------------------------------------------------------------------------
export const BlurReveal: React.FC<{
  text: string; t: number; a: number; stagger?: number; dur?: number; size: number; color: string;
  font: string; weight?: number; variant?: "blur" | "stretch"; spacing?: number; out?: number; outDur?: number;
  style?: React.CSSProperties; lineHeight?: number; hi?: string; hiColor?: string;
}> = ({ text, t, a, stagger = 0.05, dur = 0.55, size, color, font, weight = 600, variant = "blur", spacing = 0.04, out, outDur = 0.4, style, lineHeight = 1.25, hi, hiColor }) => {
  const hs = hi ? Array.from(text.slice(0, Math.max(0, text.indexOf(hi)))).length : -1;
  const he = hi && hs >= 0 && text.includes(hi) ? hs + Array.from(hi).length : -1;
  const chars = Array.from(text);
  const o = out === undefined ? 1 : fadeOut(t, out, outDur);
  return (
    <div style={{ fontFamily: font, fontWeight: weight, fontSize: size, color, letterSpacing: `${spacing}em`, lineHeight, whiteSpace: "pre", opacity: o, ...style }}>
      {chars.map((ch, i) => {
        const p = clamp((t - a - i * stagger) / dur);
        const e = easeOutCubic(p);
        const blur = (1 - e) * 10 + (out !== undefined ? (1 - o) * 8 : 0);
        const tr = variant === "stretch" ? `scale(${1 + 0.8 * (1 - e)}, ${0.1 + 0.9 * e})` : `translateY(${(1 - e) * 0.12}em)`;
        return (
          <span key={i} style={{ display: "inline-block", color: i >= hs && i < he ? hiColor : undefined, opacity: p > 0 ? 1 : 0, filter: `blur(${blur}px) brightness(${e * 100}%)`, transform: tr, transformOrigin: "50% 60%" }}>
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </div>
  );
};

// ---------------------------------------------------------------------------
// Shuffle — port of Codrops "Type Shuffle Animation" (fx1): each cell cycles
// random symbols, then settles on its target left-to-right.
// ---------------------------------------------------------------------------
const POOL = "0123456789";
export const Shuffle: React.FC<{ text: string; t: number; a: number; dur?: number; size: number; color: string; font: string; weight?: number; seed?: string }> = ({ text, t, a, dur = 0.8, size, color, font, weight = 600, seed = "sh" }) => {
  const f = Math.floor(t * FPS / 2);
  const chars = Array.from(text);
  return (
    <span style={{ fontFamily: font, fontWeight: weight, fontSize: size, color, fontVariantNumeric: "tabular-nums", letterSpacing: "0.02em" }}>
      {chars.map((ch, i) => {
        const settle = a + (dur * (i + 1)) / chars.length;
        const live = t >= a && t < settle && /[0-9]/.test(ch);
        const c = live ? POOL[Math.floor(seeded(`${seed}${i}${f}`) * POOL.length)] : ch;
        return <span key={i} style={{ opacity: t < a ? 0.25 : live ? 0.7 : 1 }}>{c}</span>;
      })}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Captions: one VO line at a time, per-char reveal paced to the clip.
// ---------------------------------------------------------------------------
export type VoClip = { id: string; file: string; start: number; duration: number };
const CAPTION = new Map<string, (typeof TL.lines)[number]>(TL.lines.map((l) => [l.id, l] as const));

export const Captions: React.FC<{ vo: VoClip[] }> = ({ vo }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const P = pal(t);
  const cur = vo.find((v, i) => {
    const next = vo[i + 1];
    const end = Math.min(v.start + v.duration + 0.45, next ? next.start - 0.05 : 1e9);
    return t >= v.start - 0.05 && t < end;
  });
  if (!cur) return null;
  const line = CAPTION.get(cur.id);
  if (!line || !line.caption) return null;
  const idx = vo.indexOf(cur);
  const next = vo[idx + 1];
  const end = Math.min(cur.start + cur.duration + 0.45, next ? next.start - 0.05 : 1e9);
  const text = line.text.replace(/[，。；：]$/, "");
  const chars = Array.from(text);
  const span = Math.max(0.3, cur.duration * 0.82);
  const out = clamp((end - t) / 0.22);
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 56, pointerEvents: "none" }}>
      <AbsoluteFill style={{ top: "auto", height: 240, background: `linear-gradient(to top, ${alpha(P.bg, 0.9)} 0%, ${alpha(P.bg, 0.6)} 40%, ${alpha(P.bg, 0)} 100%)`, opacity: out }} />
      <div style={{ fontFamily: SANS, fontSize: 38, letterSpacing: "0.12em", color: P.line, opacity: 0.9 * out, textShadow: "0 2px 18px rgba(0,0,0,0.35)" }}>
        {chars.map((ch, i) => {
          const p = clamp((t - cur.start - (i / chars.length) * span) / 0.22);
          return (
            <span key={i} style={{ opacity: 0.12 + 0.88 * easeOutExpo(p), filter: `blur(${(1 - p) * 3}px)`, display: "inline-block" }}>{ch}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** time-based helper for a text that fades in on a beat and out later */
export const vis = (t: number, a: number, b: number, fin = 0.3, fout = 0.3) => Math.min(clamp((t - a) / fin), clamp((b - t) / fout));
export { prog };
