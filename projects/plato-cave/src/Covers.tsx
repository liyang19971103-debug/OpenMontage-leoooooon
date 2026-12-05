import React from "react";
import { AbsoluteFill } from "remotion";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/ibm-plex-mono/500.css";
import { C, F } from "./timeline";
import { Embers, Fire, OnWall, PrisonerRow, Wall } from "./lib/Cave";
import { Silhouette } from "./lib/shapes";
import { Puppet } from "./lib/Rig";

/**
 * Publish covers (3:4 and 4:3). Three-layer poster: one glowing hero — a tiny paper puppet
 * in front of the fire throwing a giant beast onto the wall — one big question, one small tag.
 */
const f = 60;
const titleShadow = "0 4px 0 rgba(0,0,0,.55), 0 10px 50px rgba(0,0,0,.95)";
const fireGlow = `0 0 30px ${C.ember}cc, 0 0 80px ${C.ember}77, 0 8px 40px rgba(0,0,0,.9)`;

const Tag: React.FC<{ style?: React.CSSProperties }> = ({ style }) => (
  <div style={{ display: "inline-flex", alignItems: "center", gap: 18, fontFamily: F.sans, fontWeight: 700, fontSize: 34, letterSpacing: "0.32em", color: C.text, opacity: 0.86, ...style }}>
    <span style={{ width: 56, height: 2, background: C.fire }} />
    柏拉图 · 洞穴寓言
    <span style={{ width: 56, height: 2, background: C.fire }} />
  </div>
);

/** 3:4 vertical — 1080×1440: question on top, beast + puppet + fire below. */
export const CoverV34: React.FC = () => (
  <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
    <Wall f={f} light={1.25} lx={540} ly={1000} rx={900} ry={900}>
      <OnWall f={f} blur={7} opacity={0.95}>
        <Silhouette id="beast" x={150} y={470} size={800} fill="#000" />
      </OnWall>
    </Wall>
    <Fire f={f} x={540} y={1560} scale={0.75} />
    <Puppet f={f} x={540} y={1150} size={170} shape="beast" />
    <PrisonerRow f={f} y={1500} s={0.8} xs={[60, 1020]} />
    <Embers f={f} n={30} y0={700} y1={1440} />
    <AbsoluteFill style={{ background: "linear-gradient(rgba(5,4,5,.92) 0%, rgba(5,4,5,.55) 24%, rgba(5,4,5,0) 40%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 60%, rgba(0,0,0,0) 50%, rgba(0,0,0,.75) 100%)" }} />
    <div style={{ position: "absolute", left: 0, width: 1080, top: 70, textAlign: "center" }}>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 112, lineHeight: 1.12, color: C.text, letterSpacing: "0.02em", textShadow: titleShadow }}>你看到的世界，</div>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 150, lineHeight: 1.12, color: C.fire, letterSpacing: "0.02em", textShadow: fireGlow }}>是真实的吗？</div>
      <Tag style={{ marginTop: 26 }} />
    </div>
  </AbsoluteFill>
);

/** 4:3 horizontal — 1440×1080: image left, words right. */
export const CoverH43: React.FC = () => (
  <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
    <div style={{ position: "absolute", left: 0, top: 0, width: 860, height: 1080, overflow: "hidden" }}>
      <Wall f={f} light={1.25} lx={430} ly={760} rx={820} ry={820}>
        <OnWall f={f} blur={7} opacity={0.95}>
          <Silhouette id="beast" x={50} y={150} size={720} fill="#000" />
        </OnWall>
      </Wall>
      <Fire f={f} x={430} y={1230} scale={0.7} />
      <Puppet f={f} x={430} y={830} size={150} shape="beast" />
      <Embers f={f} n={26} x0={0} x1={860} y0={500} y1={1080} />
    </div>
    {/* image melts into the dark title panel */}
    <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(5,4,5,0) 0%, rgba(5,4,5,0) 44%, rgba(5,4,5,.85) 56%, #050405 62%)" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 80% at 30% 55%, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 100%)" }} />
    <div style={{ position: "absolute", left: 780, width: 640, top: 215 }}>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 124, lineHeight: 1.15, color: C.text, textShadow: titleShadow }}>你看到的</div>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 124, lineHeight: 1.15, color: C.text, textShadow: titleShadow }}>世界，</div>
      <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 106, lineHeight: 1.2, color: C.fire, textShadow: fireGlow, whiteSpace: "nowrap" }}>是真实的吗？</div>
      <Tag style={{ marginTop: 34, fontSize: 28, gap: 14 }} />
    </div>
  </AbsoluteFill>
);
