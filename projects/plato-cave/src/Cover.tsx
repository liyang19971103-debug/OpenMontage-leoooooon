import React from "react";
import { AbsoluteFill } from "remotion";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/ibm-plex-mono/500.css";
import { C, F } from "./timeline";
import { Fire, OnWall, PrisonerRow, Wall } from "./lib/Cave";
import { Silhouette } from "./lib/shapes";
import { Puppet } from "./lib/Rig";

/** Poster cover: one glowing hero (the beast shadow + the tiny paper puppet), one question. */
export const Cover: React.FC = () => {
  const f = 60;
  return (
    <AbsoluteFill>
      <Wall f={f} light={1.2}>
        <OnWall f={f} blur={9}>
          <Silhouette id="beast" x={90} y={520} size={900} />
        </OnWall>
      </Wall>
      <Fire f={f} x={540} y={1820} scale={0.9} />
      <Puppet f={f} x={540} y={1420} size={200} shape="beast" />
      <PrisonerRow f={f} xs={[40, 1040]} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 75% 60% at 50% 45%, rgba(0,0,0,0) 45%, rgba(0,0,0,.8) 100%)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 250, textAlign: "center" }}>
        <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 110, color: C.text, textShadow: "0 6px 40px rgba(0,0,0,.9)" }}>你看到的世界，</div>
        <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 140, color: C.fire, textShadow: `0 0 40px ${C.ember}aa` }}>是真的吗？</div>
        <div style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: "0.4em", color: C.dim, marginTop: 24 }}>柏拉图 · 洞穴寓言</div>
      </div>
    </AbsoluteFill>
  );
};
