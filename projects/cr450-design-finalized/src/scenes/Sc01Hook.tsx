import React from "react";
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame } from "remotion";
import { C, EASE, F, FPS, SAFE } from "../theme";
import { LedPanel } from "./LedScreen";
import { FilmFinish } from "../three/Studio";
import { Headline, HeroNumber, Kicker } from "../type";

// sc01 — signature device in situ: the speed panel above the carriage door reads 350;
// the 486 record slams in. Plate = carriage aisle (stand-in until the official
// carriage footage is graded in; same panel geometry is reused for sc13).
const SLAM = 0.9;
const S = 3.4;                       // plate px per source px (source 864×1440)
const PANEL = { sx: 392, sy: 611, sw: 130, sh: 26 };  // panel rect in source px
const ANCHOR = { x: 540, y: 1250 };  // where the panel centre lands on screen
const PL = ANCHOR.x - (PANEL.sx + PANEL.sw / 2) * S;
const PT = ANCHOR.y - (PANEL.sy + PANEL.sh / 2) * S;

export const Sc01Hook: React.FC<{ value?: string }> = ({ value = "350" }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const push = interpolate(t, [0, 4.1], [1, 1.035], { extrapolateRight: "clamp", easing: EASE.blueprint });
  const s = interpolate(t, [SLAM, SLAM + 0.27], [1.12, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.impact });
  const o = interpolate(t, [SLAM, SLAM + 0.08], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rollAt = (tt: number) => tt >= SLAM + 0.5 ? 1 : interpolate(tt, [SLAM, SLAM + 0.5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: EASE.data });
  const roll = rollAt(t), rollPrev = rollAt(t - 1 / FPS);
  const shakeOn = f >= Math.round(SLAM * FPS) + 8 && f < Math.round(SLAM * FPS) + 10;
  const shake = shakeOn ? (f % 2 ? 6 : -6) : 0;
  // passing window light: a slow warm sweep across the cabin (the train is moving)
  const sweep = ((t * 0.55) % 1) * 2600 - 900;
  const px = (PANEL.sx) * S + PL, py = PANEL.sy * S + PT;
  return (
    <AbsoluteFill style={{ background: "#04070b", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${push}) translate(${shake}px, ${-shake / 2}px)`, transformOrigin: `${ANCHOR.x}px ${ANCHOR.y}px` }}>
        <Img src={staticFile("plates/carriage_b.png")} style={{ position: "absolute", left: PL, top: PT, width: 864 * S, height: 1440 * S,
          filter: "blur(2px) brightness(0.95) saturate(0.85) contrast(1.08)" }} />
        <div style={{ position: "absolute", left: sweep, top: 0, width: 520, height: 1920, transform: "skewX(-18deg)",
          background: "linear-gradient(90deg, rgba(255,190,120,0) 0%, rgba(255,190,120,0.07) 50%, rgba(255,190,120,0) 100%)", mixBlendMode: "screen" }} />
        <LedPanel value={value} x={px} y={py} w={PANEL.sw * S} h={PANEL.sh * S} pitch={9} />
      </AbsoluteFill>
      {/* top falloff keeps the hook legible over the ceiling lights */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(3,6,10,0.92) 0%, rgba(3,6,10,0.78) 38%, rgba(3,6,10,0.15) 58%, rgba(3,6,10,0) 64%, rgba(3,6,10,0.55) 100%)" }} />
      {/* L2 hook — complete on frame 0 */}
      <div style={{ position: "absolute", left: SAFE.x, top: 290, textShadow: "0 2px 18px rgba(0,0,0,0.45)" }}>
        <Headline static size={80} lines={[
          <>高铁早就跑出过<span style={{ fontFamily: F.num, fontWeight: 300, fontSize: "1.12em", letterSpacing: "-0.02em", margin: "0 0.06em", color: C.signal }}>486</span>，</>,
          <>为什么你坐的，</>,
          <>最快只有<span style={{ fontFamily: F.num, fontWeight: 300, fontSize: "1.12em", letterSpacing: "-0.02em", marginLeft: "0.06em" }}>350</span>？</>,
        ]} />
      </div>
      {/* L4 + L1 — the record counts up like an odometer and lands with the impact */}
      <div style={{ position: "absolute", left: SAFE.x, top: 700, opacity: o, transform: `scale(${s})`, transformOrigin: "0% 100%" }}>
        <Kicker text="Record · 2010 · 京沪高铁" at={SLAM} marker color="#B8C4D4" />
        <HeroNumber value={486.1 * roll} prev={486.1 * rollPrev} decimals={1} size={200} unit="km/h" minDigits={3} color={C.signal} style={{ marginTop: 14 }} />
      </div>
      <FilmFinish vignette={0.6} />
    </AbsoluteFill>
  );
};
