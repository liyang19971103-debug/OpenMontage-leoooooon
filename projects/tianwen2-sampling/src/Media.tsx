import React from "react";
import { Img, OffthreadVideo, staticFile } from "remotion";
import { C, FONT_CN, FONT_MONO, W } from "./theme";

// Live footage / photo in a hairline frame with source line (art-direction §5).
export const Framed: React.FC<{
  src: string; video?: boolean; x: number; y: number; w: number; h: number; tag: string; credit: string; accent?: number;
  zoom?: number; focus?: [number, number]; playbackRate?: number;
}> = ({ src, video, x, y, w, h, tag, credit, accent = 0, zoom = 1, focus = [0.5, 0.5], playbackRate = 1 }) => {
  const border = accent > 0 ? `rgba(255,138,42,${0.4 + 0.6 * accent})` : "rgba(242,240,236,0.38)";
  const media = { width: "100%", height: "100%", objectFit: "cover" as const, transform: `scale(${zoom})`, transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%` };
  return (
    <>
      <div style={{ position: "absolute", left: x, top: y, width: w, height: h, overflow: "hidden", outline: `1.5px solid ${border}`,
        boxShadow: accent > 0 ? `0 0 ${40 * accent}px rgba(255,138,42,${0.45 * accent})` : "none", background: "#000" }}>
        {video ? <OffthreadVideo src={staticFile(src)} style={media} muted playbackRate={playbackRate} /> : <Img src={staticFile(src)} style={media} />}
      </div>
      <div style={{ position: "absolute", left: x, top: y - 46, display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 9, height: 9, borderRadius: 5, background: C.accent, boxShadow: `0 0 10px ${C.accent}` }} />
        <span style={{ fontFamily: FONT_CN, fontWeight: 700, fontSize: 26, color: C.text, letterSpacing: "0.08em" }}>{tag}</span>
      </div>
      <div style={{ position: "absolute", left: x, top: y + h + 14, width: Math.min(w, W - x - 64), fontFamily: FONT_MONO, fontSize: 20, color: C.textDim, letterSpacing: "0.04em" }}>
        画面来源：{credit}
      </div>
    </>
  );
};

// Photo composited onto the star field (black sky drops out with screen blending).
export const SkyPhoto: React.FC<{ src: string; cx: number; cy: number; w: number; rot?: number; opacity?: number }> = ({ src, cx, cy, w, rot = 0, opacity = 1 }) => (
  <Img src={staticFile(src)} style={{ position: "absolute", left: cx - w / 2, top: cy, width: w, transform: `translateY(-50%) rotate(${rot}deg)`, mixBlendMode: "screen", opacity }} />
);
