import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, FPS, PAPER, SERIF, prog, ease } from "./core";
import { TIMELINE } from "./data.gen";

export type VoClip = { id: string; file: string; start: number; duration: number };

/** Bottom subtitles. Always on (the film must read with sound off); timing follows
 * the real narration clip when props.vo has it, otherwise the beat slot. */
export const Captions: React.FC<{ vo: VoClip[] }> = ({ vo }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const byId = new Map(vo.map((v) => [v.id, v]));
  const lines = TIMELINE.lines as readonly { id: string; start: number; slot_end: number; text: string }[];
  const cur = lines.find((l, i) => {
    const v = byId.get(l.id);
    const end = Math.max(v ? v.start + v.duration + 0.25 : l.slot_end, l.slot_end - 0.05);
    const next = lines[i + 1];
    return t >= l.start && t < Math.min(end, next ? next.start : 1e9);
  });
  if (!cur) return null;
  const a = prog(t, cur.start, cur.start + 0.18, ease.out);
  const dark = t >= 68 && t < 80;
  return (
    <AbsoluteFill style={{ justifyContent: "flex-end", alignItems: "center", paddingBottom: 62, pointerEvents: "none" }}>
      <div
        style={{
          fontFamily: SERIF,
          fontWeight: 600,
          fontSize: 44,
          letterSpacing: 4,
          color: dark ? C.paper : C.ink,
          opacity: a,
          transform: `translateY(${(1 - a) * 8}px)`,
          textShadow: dark ? "0 0 12px rgba(0,0,0,0.9), 0 0 3px rgba(0,0,0,1)" : `0 0 10px ${PAPER(0.95)}, 0 0 22px ${PAPER(0.9)}, 0 0 3px ${PAPER(1)}`,
        }}
      >
        {cur.text}
      </div>
    </AbsoluteFill>
  );
};
