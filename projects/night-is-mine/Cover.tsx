import React from "react";
import { AbsoluteFill } from "remotion";
import { C, MONO, SERIF, Grain, Vignette } from "./lib/core";
import { City3D, MINE_POS } from "./scenes/City3D";
import { FontGate } from "./Composition";

/** Publish cover: one glowing hero (your window) + one title + one contrast line. Content kept inside y 240–1680. */
export const Cover: React.FC = () => (
  <AbsoluteFill style={{ background: C.ink }}>
    <FontGate />
    <City3D s={{ day: 0, blackout: 1, mine: 1, owls: 0, cam: [MINE_POS[0] + 6, MINE_POS[1] - 10, 62], look: [MINE_POS[0], MINE_POS[1] + 6, MINE_POS[2]], fov: 40 }} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.92) 0%, rgba(4,6,11,0.2) 40%, rgba(4,6,11,0.1) 62%, rgba(4,6,11,0.85) 100%)" }} />
    <div style={{ position: "absolute", top: 300, width: 1080, textAlign: "center" }}>
      <div style={{ fontFamily: MONO, fontSize: 34, letterSpacing: "0.4em", color: C.amber }}>AM 02:17</div>
      <div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 150, lineHeight: 1.2, color: C.white, marginTop: 20, textShadow: "0 6px 40px rgba(0,0,0,.7)" }}>
        白天<br />不属于你
      </div>
    </div>
    <div style={{ position: "absolute", top: 1420, width: 1080, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 64, color: C.white }}>
      24h <span style={{ color: C.mute }}>→</span> <span style={{ color: C.amber, textShadow: `0 0 30px ${C.amberDim}` }}>2h</span>
    </div>
    <Grain opacity={0.1} />
    <Vignette strength={0.55} />
  </AbsoluteFill>
);
