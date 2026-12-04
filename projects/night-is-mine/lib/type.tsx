import React from "react";
import { useCurrentFrame } from "remotion";
import { C, LINE, SERIF, clamp, ease, prog, kick } from "./core";

const PUNCT = /[，。？！、；：——…“”「」\s,.?!]/;

/** Frame at which each character of the line's text is spoken. */
export const charTimes = (id: string): number[] => {
  const l = LINE[id];
  const chars: number[] = [];
  const flat: number[] = [];
  for (const w of l.words) {
    const n = [...w.w].length;
    [...w.w].forEach((_, i) => flat.push(Math.round(w.s + ((w.e - w.s) * i) / Math.max(1, n))));
  }
  let k = 0;
  let last = l.start;
  for (const ch of [...l.text]) {
    if (PUNCT.test(ch)) chars.push(last);
    else {
      last = flat[k] ?? last;
      k++;
      chars.push(last);
    }
  }
  return chars;
};

export type Reveal = "rise" | "slam" | "type" | "fade";

/**
 * A narration line set as typography: each character appears when it is spoken.
 * `display` may re-break the text with "\n" or drop punctuation; characters are matched in order.
 */
export const Spoken: React.FC<{
  id: string;
  display?: string;
  until?: number;
  size?: number;
  font?: string;
  weight?: number;
  color?: string;
  top?: number;
  left?: number;
  align?: "left" | "center" | "right";
  width?: number;
  lh?: number;
  ls?: number;
  hl?: Record<string, React.CSSProperties>;
  reveal?: Reveal;
  glow?: string;
  pulse?: number;
  shadow?: boolean;
}> = ({
  id, display, until, size = 84, font = SERIF, weight = 900, color = C.white, top = 300, left = 70,
  align = "left", width = 940, lh = 1.28, ls = 0.02, hl = {}, reveal = "rise", glow, pulse = 0, shadow = true,
}) => {
  const f = useCurrentFrame();
  const l = LINE[id];
  const end = until ?? l.end + 18;
  if (f < l.start - 2 || f > end) return null;
  const text = [...l.text];
  const times = charTimes(id);
  const disp = [...(display ?? l.text)];
  // map display chars → time
  let p = 0;
  const dt: (number | null)[] = disp.map((ch) => {
    if (ch === "\n") return null;
    const j = text.indexOf(ch, p);
    if (j < 0) return times[Math.max(0, p - 1)] ?? l.start;
    p = j + 1;
    return times[j];
  });
  // highlight ranges
  const flatDisp = disp.join("");
  const hlIdx: (React.CSSProperties | undefined)[] = disp.map(() => undefined);
  for (const [sub, st] of Object.entries(hl)) {
    let i = flatDisp.indexOf(sub);
    while (i >= 0) {
      for (let k = 0; k < [...sub].length; k++) hlIdx[i + k] = st;
      i = flatDisp.indexOf(sub, i + 1);
    }
  }
  const out = 1 - prog(f, end - 7, end, ease.in);
  const pz = 1 + kick(f) * pulse;
  return (
    <div
      style={{
        position: "absolute", top, left, width, textAlign: align, fontFamily: font, fontWeight: weight,
        fontSize: size, lineHeight: lh, letterSpacing: `${ls}em`, color, opacity: out,
        transform: `translateY(${(1 - out) * -16}px) scale(${pz})`, transformOrigin: `${align === "center" ? 50 : 0}% 50%`,
        filter: out < 1 ? `blur(${(1 - out) * 8}px)` : undefined,
        textShadow: shadow ? `0 4px 30px rgba(0,0,0,0.65)${glow ? `, 0 0 40px ${glow}` : ""}` : undefined,
        whiteSpace: "pre-wrap",
      }}
    >
      {disp.map((ch, i) => {
        if (ch === "\n") return <br key={i} />;
        const t0 = dt[i] ?? l.start;
        let st: React.CSSProperties = {};
        if (reveal === "rise") {
          const q = prog(f, t0 - 3, t0 + 7);
          st = { opacity: q, transform: `translateY(${(1 - q) * 28}px)`, filter: q < 1 ? `blur(${(1 - q) * 10}px)` : undefined };
        } else if (reveal === "slam") {
          const q = prog(f, t0 - 2, t0 + 5, ease.out);
          st = { opacity: clamp(q * 2), transform: `scale(${1 + (1 - q) * 0.9})`, filter: q < 1 ? `blur(${(1 - q) * 14}px)` : undefined };
        } else if (reveal === "type") {
          st = { opacity: f >= t0 - 1 ? 1 : 0 };
        } else {
          const q = prog(f, t0 - 4, t0 + 12);
          st = { opacity: q };
        }
        return (
          <span key={i} style={{ display: "inline-block", ...st, ...(hlIdx[i] ?? {}) }}>
            {ch === " " ? " " : ch}
          </span>
        );
      })}
    </div>
  );
};

/** Small mono label, e.g. timestamps. */
export const Label: React.FC<{ children: React.ReactNode; top: number; left?: number; size?: number; color?: string; opacity?: number; align?: "left" | "center"; width?: number; ls?: number }> = ({
  children, top, left = 70, size = 30, color = C.mute, opacity = 1, align = "left", width = 940, ls = 0.18,
}) => (
  <div style={{ position: "absolute", top, left, width, textAlign: align, fontFamily: '"JetBrains Mono",monospace', fontWeight: 500, fontSize: size, letterSpacing: `${ls}em`, color, opacity }}>
    {children}
  </div>
);
