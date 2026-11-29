import React from "react";
import { AbsoluteFill } from "remotion";
import { C, F } from "./timeline";

/** Cover / thumbnail (static): the golden line, same typography as the screenshot frame. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.paper, color: C.ink, fontFamily: F.sans }}>
    <div style={{ position: "absolute", left: 120, top: 220, fontFamily: F.mono, fontSize: 34, color: C.inkDim, letterSpacing: "0.06em" }}>你的人生 · 存储空间已满 99.8%</div>
    <div style={{ position: "absolute", left: 120, top: 640, fontWeight: 900, fontSize: 150, lineHeight: 1.15 }}>
      你不是不够，
      <br />是<span style={{ background: `linear-gradient(transparent 62%, ${C.lime} 62%)` }}>太满</span>了。
    </div>
    <div style={{ position: "absolute", left: 120, right: 120, top: 1110, height: 3, background: C.ink }} />
    <div style={{ position: "absolute", left: 120, right: 120, top: 1140, display: "flex", alignItems: "center", fontSize: 46, fontWeight: 500 }}>
      减的是执着，不是生活。
      <span style={{ flex: 1 }} />
      <span style={{ display: "inline-flex", alignItems: "center", gap: 14, fontWeight: 900 }}>
        <span style={{ width: 44, height: 10, background: C.lime, border: `2px solid ${C.ink}` }} />
        减法
      </span>
    </div>
  </AbsoluteFill>
);
