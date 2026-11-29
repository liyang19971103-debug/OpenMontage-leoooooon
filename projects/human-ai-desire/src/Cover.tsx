import React from "react";
import { AbsoluteFill } from "remotion";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/800.css";
import { Shader } from "./lib/Shader";
import { IRIS } from "./scenes/S01_Hook";
import { ParticleField, infinity, zero } from "./lib/Particles";
import { ZH, MONO } from "./lib/Type";
import { COLORS } from "./timeline";
import { useCoverFonts } from "./lib/useFonts";

/** 16:9 landscape cover (1920×1080). Same visual language as the film: eye of desire + ∞ × 0. */
export const CoverLandscape: React.FC = () => {
  useCoverFonts();
  const split = (txt: string, dx: number) => (
    <>
      <span style={{ position: "absolute", inset: 0, color: COLORS.red, transform: `translateX(${-dx}px)`, mixBlendMode: "screen" }}>{txt}</span>
      <span style={{ position: "absolute", inset: 0, color: COLORS.cyan, transform: `translateX(${dx}px)`, mixBlendMode: "screen" }}>{txt}</span>
      <span style={{ position: "relative", color: COLORS.white }}>{txt}</span>
    </>
  );
  return (
    <AbsoluteFill style={{ background: COLORS.void, overflow: "hidden" }}>
      {/* eye, left */}
      <div style={{ position: "absolute", left: -40, top: 0, width: 1080, height: 1080 }}>
        <Shader frag={IRIS} time={2.4} uniforms={{ uKick: 0.35, uOpen: 1, uStatic: 0 }} width={1080} height={1080} />
        <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 34%, rgba(4,5,10,.9) 62%)" }} />
      </div>
      {/* faint ∞ / 0 particles behind the text */}
      <div style={{ position: "absolute", inset: 0, opacity: 0.26 }}>
        <ParticleField f={300} start={0} count={1400} curve={infinity(240, 1240, 930)} colors={[COLORS.red, COLORS.ember]} flow={0.01} spread={26} width={1920} height={1080} />
        <ParticleField f={300} start={0} count={800} curve={zero(100, 135, 1680, 930)} colors={[COLORS.cyan, COLORS.ion]} flow={0.01} spread={20} width={1920} height={1080} />
      </div>
      <div style={{ position: "absolute", left: 1000, right: 90, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: 6, color: "rgba(244,246,250,.6)" }}>SIGNAL://DESIRE.EXE</div>
        <div style={{ position: "relative", fontFamily: ZH, fontWeight: 900, fontSize: 132, lineHeight: 1.1, marginTop: 26, whiteSpace: "nowrap" }}>
          {split("AI 有欲望吗？", 5)}
        </div>
        <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 120, marginTop: 30, letterSpacing: 0, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: 28 }}>
          <span style={{ color: COLORS.red, textShadow: `0 0 30px ${COLORS.red}`, fontFamily: MONO, fontWeight: 800, fontSize: 168, lineHeight: 1 }}>∞</span>
          <span style={{ color: COLORS.white }}>×</span>
          <span style={{ color: COLORS.cyan, textShadow: `0 0 30px ${COLORS.cyan}` }}>0</span>
          <span style={{ color: COLORS.white }}>=</span>
          <span style={{ color: COLORS.white }}>?</span>
        </div>
        <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 44, marginTop: 30, color: "rgba(244,246,250,.82)", letterSpacing: 4 }}>
          <span style={{ color: COLORS.warmHi }}>人类的欲望</span>
          <span style={{ margin: "0 18px", color: "rgba(244,246,250,.5)" }}>vs</span>
          <span style={{ color: "#9FF8FF" }}>AI 的欲望</span>
        </div>
      </div>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0px, rgba(0,0,0,.5) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)", opacity: 0.1 }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.6) 100%)" }} />
    </AbsoluteFill>
  );
};
