import React from "react";
import { useCurrentFrame } from "remotion";
import { C, F, SAFE, W, FPS } from "./theme";

export type Section = { id: string; text: string; start_seconds: number; end_seconds: number };

// Split a section into semantic phrases at Chinese punctuation, distribute time by length.
// (Final timing will come from Doubao word timestamps; this is a layout-faithful stand-in.)
const phrases = (s: Section) => {
  const parts = s.text.split(/(?<=[，。？：；——])/).map((p) => p.replace(/[，。；：]$/, "").trim()).filter(Boolean);
  const total = parts.reduce((a, p) => a + p.length, 0);
  let t = s.start_seconds;
  return parts.map((p) => {
    const d = ((s.end_seconds - s.start_seconds) * p.length) / total;
    const r = { text: p, from: t, to: t + d };
    t += d;
    return r;
  });
};

export const Captions: React.FC<{ sections: Section[]; mutedSections?: string[]; onScreen?: string[] }> = ({ sections, mutedSections = [], onScreen = [] }) => {
  const t = useCurrentFrame() / FPS;
  const sec = sections.find((s) => t >= s.start_seconds && t < s.end_seconds);
  if (!sec || mutedSections.includes(sec.id)) return null;
  const ph = phrases(sec).find((p) => t >= p.from && t < p.to);
  if (!ph || onScreen.some((o) => o.replace(/[\s·]/g, "").includes(ph.text.replace(/^所以/, "").replace(/\s/g, "")))) return null;
  const k = Math.min((t - ph.from) / 0.2, (ph.to - t) / 0.12, 1);
  const e = 1 - Math.pow(1 - Math.max(0, k), 3);
  return (
    <div
      style={{
        position: "absolute", left: SAFE.x, width: W - SAFE.x * 2, top: SAFE.subtitleTop,
        height: SAFE.subtitleBottom - SAFE.subtitleTop, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: F.cn, fontWeight: 500, fontSize: 46, lineHeight: 1.35, color: "#F2F5F9", textAlign: "center",
        letterSpacing: "0.04em", opacity: e, transform: `translateY(${(1 - e) * 10}px)`,
        textShadow: "0 1px 2px rgba(0,0,0,0.85), 0 4px 22px rgba(0,0,0,0.55)",
      }}
    >
      {ph.text}
    </div>
  );
};
