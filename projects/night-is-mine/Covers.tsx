import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { C, MONO, SERIF, SANS, Grain } from "./lib/core";
import { City3D, MINE_POS } from "./scenes/City3D";
import { FontGate } from "./Composition";

/**
 * Publish covers, 3:4 (1080×1440) and 4:3 (1440×1080).
 * Three-level poster: one glowing hero image + one huge title + one contrast line. Everything else is black space.
 *   A 「白天不属于你」   the face lit by the phone (same as frame 0 of the film)
 *   B 「24h → 2h」       the window city, one amber window
 *   C 「舍不得睡」       the person on the floor by the window, warm
 */
type Ratio = "3x4" | "4x3";
const size = (r: Ratio) => (r === "3x4" ? { w: 1080, h: 1440 } : { w: 1440, h: 1080 });

const glow = (c: string, r = 40) => `0 0 ${r}px ${c}, 0 6px 30px rgba(0,0,0,.75)`;

const Photo: React.FC<{ src: string; style: React.CSSProperties; filter?: string; tint?: string }> = ({ src, style, filter, tint }) => (
  <div style={{ position: "absolute", overflow: "hidden", ...style }}>
    <Img src={staticFile(`img/${src}.jpg`)} style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", objectFit: "cover", filter }} />
    {tint && <div style={{ position: "absolute", inset: 0, background: tint, mixBlendMode: "soft-light" }} />}
  </div>
);

const Stamp: React.FC<{ children: React.ReactNode; color?: string; size?: number }> = ({ children, color = C.amber, size = 30 }) => (
  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, letterSpacing: "0.32em", color }}>{children}</div>
);

const Contrast: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: size, color: C.white, letterSpacing: "0.02em", whiteSpace: "nowrap" }}>
    24h <span style={{ color: "rgba(244,241,234,.45)" }}>→</span>{" "}
    <span style={{ color: C.amber, textShadow: glow("rgba(255,181,74,.6)", 30) }}>2h</span>
  </div>
);

// ─── A · the face ──────────────────────────────────────────────────────────
const CoverA: React.FC<{ r: Ratio }> = ({ r }) => {
  const { w, h } = size(r);
  const v = r === "3x4";
  const titleSize = v ? 214 : 180;
  return (
    <AbsoluteFill style={{ background: C.ink, width: w, height: h }}>
      <FontGate />
      <Photo src="p01_bed"
        style={v ? { left: -40, top: 260, width: w + 80, height: (w + 80) * 16 / 9, transform: "translateY(-38%)" } : { left: -60, top: -560, width: 920, height: 920 * 16 / 9 }}
        filter="saturate(.95) contrast(1.12) brightness(1.05)" tint="rgba(30,60,140,.35)" />
      <AbsoluteFill style={{ background: v
        ? "linear-gradient(180deg, rgba(4,6,11,.96) 0%, rgba(4,6,11,.55) 30%, rgba(4,6,11,0) 50%, rgba(4,6,11,0) 70%, rgba(4,6,11,.9) 100%)"
        : "linear-gradient(90deg, rgba(4,6,11,0) 0%, rgba(4,6,11,0) 30%, rgba(4,6,11,.9) 46%, rgba(4,6,11,1) 100%)" }} />
      <div style={v ? { position: "absolute", top: 86, left: 0, width: w, textAlign: "center" } : { position: "absolute", top: 150, left: 640, width: 760 }}>
        <Stamp>AM 02:17</Stamp>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: v ? 58 : 54, color: C.white, marginTop: 18, letterSpacing: "0.06em" }}>我为什么要熬夜？</div>
      </div>
      <div style={v ? { position: "absolute", bottom: 150, left: 0, width: w, textAlign: "center" } : { position: "absolute", top: 330, left: 628, width: 800, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: titleSize, lineHeight: 1.04, color: C.white, letterSpacing: "-0.02em", textShadow: glow("rgba(160,190,255,.25)") }}>
          白天<br /><span style={{ color: C.amber, textShadow: glow("rgba(255,181,74,.55)", 50) }}>不属于你</span>
        </div>
      </div>
      {!v && <div style={{ position: "absolute", top: 760, left: 640 }}><Contrast size={64} /></div>}
      {v && <div style={{ position: "absolute", bottom: 64, left: 0, width: w, display: "flex", justifyContent: "center" }}><Contrast size={54} /></div>}
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};

// ─── B · the window city ───────────────────────────────────────────────────
const CoverB: React.FC<{ r: Ratio }> = ({ r }) => {
  const { w, h } = size(r);
  const v = r === "3x4";
  return (
    <AbsoluteFill style={{ background: C.ink, width: w, height: h }}>
      <FontGate />
      <div style={{ position: "absolute", left: v ? 0 : -230, top: v ? -240 : -420, width: 1080, height: 1920, transform: v ? undefined : "scale(1.0)" }}>
        <City3D s={{ day: 0, blackout: 1, mine: 1, owls: 0, cam: [MINE_POS[0] + 7, MINE_POS[1] - 12, 58], look: [MINE_POS[0], MINE_POS[1] + 4, MINE_POS[2]], fov: 40 }} />
      </div>
      <AbsoluteFill style={{ background: v
        ? "linear-gradient(180deg, rgba(4,6,11,.95) 0%, rgba(4,6,11,.3) 34%, rgba(4,6,11,0) 55%, rgba(4,6,11,.92) 88%)"
        : "linear-gradient(90deg, rgba(4,6,11,0) 0%, rgba(4,6,11,.1) 36%, rgba(4,6,11,.9) 50%, rgba(4,6,11,1) 100%)" }} />
      <div style={v ? { position: "absolute", top: 80, width: w, textAlign: "center" } : { position: "absolute", top: 190, left: 700, width: 720, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: v ? 64 : 58, color: C.white, letterSpacing: "0.04em" }}>一天 24 小时</div>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: v ? 150 : 128, lineHeight: 1.1, color: C.white, marginTop: 10, letterSpacing: "-0.01em" }}>
          只有<span style={{ fontFamily: MONO, fontWeight: 800, color: C.amber, fontSize: v ? 190 : 160, textShadow: glow("rgba(255,181,74,.6)", 60), margin: "0 8px" }}>2</span>小时
        </div>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: v ? 150 : 128, lineHeight: 1.05, color: C.amber, textShadow: glow("rgba(255,181,74,.5)", 50) }}>属于你</div>
      </div>
      <div style={v ? { position: "absolute", bottom: 72, width: w, textAlign: "center" } : { position: "absolute", top: 830, left: 706 }}>
        <Stamp color="rgba(244,241,234,.75)" size={v ? 34 : 30}>白天的世界，不属于你</Stamp>
      </div>
      <Grain opacity={0.08} />
    </AbsoluteFill>
  );
};

// ─── C · 舍不得睡 ──────────────────────────────────────────────────────────
const CoverC: React.FC<{ r: Ratio }> = ({ r }) => {
  const { w, h } = size(r);
  const v = r === "3x4";
  return (
    <AbsoluteFill style={{ background: C.ink, width: w, height: h }}>
      <FontGate />
      <Photo src="p07_floor"
        style={v ? { left: -80, top: -420, width: w + 160, height: (w + 160) * 16 / 9 } : { left: -140, top: -640, width: 960, height: 960 * 16 / 9 }}
        filter="sepia(.3) saturate(1.25) contrast(1.08) brightness(1.08)" tint="rgba(255,140,50,.25)" />
      <AbsoluteFill style={{ background: v
        ? "linear-gradient(180deg, rgba(4,6,11,.95) 0%, rgba(4,6,11,.45) 32%, rgba(4,6,11,0) 52%, rgba(4,6,11,0) 74%, rgba(4,6,11,.85) 100%)"
        : "linear-gradient(90deg, rgba(4,6,11,0) 0%, rgba(4,6,11,0) 34%, rgba(4,6,11,.9) 48%, rgba(4,6,11,1) 100%)" }} />
      <div style={v ? { position: "absolute", top: 90, width: w, textAlign: "center" } : { position: "absolute", top: 300, left: 690, width: 740, whiteSpace: "nowrap" }}>
        <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: v ? 120 : 104, lineHeight: 1.18, color: C.white, textShadow: glow("rgba(0,0,0,.4)") }}>
          你不是不困<br />你是<span style={{ color: C.amber, textShadow: glow("rgba(255,181,74,.6)", 50) }}>舍不得睡</span>
        </div>
      </div>
      <div style={v ? { position: "absolute", bottom: 70, width: w, textAlign: "center" } : { position: "absolute", top: 640, left: 696 }}>
        <Stamp size={v ? 34 : 30}>AM 02:17 · 只属于你的时间</Stamp>
      </div>
      <Grain opacity={0.09} />
    </AbsoluteFill>
  );
};

export const COVERS = [
  { id: "A_face", C: CoverA },
  { id: "B_window", C: CoverB },
  { id: "C_cantsleep", C: CoverC },
] as const;
export const coverSize = size;
export type { Ratio };
