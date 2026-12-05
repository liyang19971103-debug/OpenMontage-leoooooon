import React from "react";
import { useCurrentFrame, interpolate } from "remotion";
import { T } from "./lib";
import { Subtitle, Hi } from "./UI";

const rich = (s: string) =>
  s.split(/(\{[^}]+\})/).map((p, i) => (p.startsWith("{") ? <Hi key={i}>{p.slice(1, -1)}</Hi> : <React.Fragment key={i}>{p}</React.Fragment>));

export const Captions: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / T.fps;
  const c = T.cues.find((q) => t >= q.start - 0.03 && t < q.hold);
  if (!c) return null;
  const a = interpolate(t, [c.start - 0.03, c.start + 0.07], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const big = c.text.includes("触地");
  return (
    <div style={{ opacity: a, transform: `translateY(${(1 - a) * 6}px) scale(${big ? 1.25 : 1})`, transformOrigin: "50% 1380px", position: "absolute", inset: 0 }}>
      <Subtitle lines={c.text.split("|").map(rich)} />
    </div>
  );
};
