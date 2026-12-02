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

// ---- shared pieces for the 4:3 / 3:4 variants ----
const Eye: React.FC<{ size: number; left: number; top: number }> = ({ size, left, top }) => (
  <div style={{ position: "absolute", left, top, width: size, height: size }}>
    <Shader frag={IRIS} time={2.4} uniforms={{ uKick: 0.35, uOpen: 1, uStatic: 0 }} width={size} height={size} />
    <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 34%, rgba(4,5,10,.9) 62%)" }} />
  </div>
);

const SplitTitle: React.FC<{ size: number }> = ({ size }) => {
  const dx = Math.max(3, size / 26);
  const t = "AI 有欲望吗？";
  return (
    <div style={{ position: "relative", fontFamily: ZH, fontWeight: 900, fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap" }}>
      <span style={{ position: "absolute", inset: 0, color: COLORS.red, transform: `translateX(${-dx}px)`, mixBlendMode: "screen" }}>{t}</span>
      <span style={{ position: "absolute", inset: 0, color: COLORS.cyan, transform: `translateX(${dx}px)`, mixBlendMode: "screen" }}>{t}</span>
      <span style={{ position: "relative", color: COLORS.white }}>{t}</span>
    </div>
  );
};

const Equation: React.FC<{ size: number; center?: boolean }> = ({ size, center }) => (
  <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: size, whiteSpace: "nowrap", display: "flex", alignItems: "center", gap: size * 0.23, justifyContent: center ? "center" : "flex-start" }}>
    <span style={{ color: COLORS.red, textShadow: `0 0 30px ${COLORS.red}`, fontFamily: MONO, fontWeight: 800, fontSize: size * 1.4, lineHeight: 1 }}>∞</span>
    <span style={{ color: COLORS.white }}>×</span>
    <span style={{ color: COLORS.cyan, textShadow: `0 0 30px ${COLORS.cyan}` }}>0</span>
    <span style={{ color: COLORS.white }}>=</span>
    <span style={{ color: COLORS.white }}>?</span>
  </div>
);

const Sub: React.FC<{ size: number }> = ({ size }) => (
  <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: size, letterSpacing: 4, whiteSpace: "nowrap" }}>
    <span style={{ color: COLORS.warmHi }}>人类的欲望</span>
    <span style={{ margin: "0 16px", color: "rgba(244,246,250,.5)" }}>vs</span>
    <span style={{ color: "#9FF8FF" }}>AI 的欲望</span>
  </div>
);

const Finish: React.FC = () => (
  <>
    <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,.5) 0px, rgba(0,0,0,.5) 2px, rgba(0,0,0,0) 2px, rgba(0,0,0,0) 5px)", opacity: 0.1 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 60%, rgba(0,0,0,.6) 100%)" }} />
  </>
);

const Tag: React.FC<{ size: number; center?: boolean }> = ({ size, center }) => (
  <div style={{ fontFamily: MONO, fontSize: size, letterSpacing: 6, color: "rgba(244,246,250,.6)", textAlign: center ? "center" : "left" }}>SIGNAL://DESIRE.EXE</div>
);

/** 4:3 landscape (1440×1080). */
export const Cover4x3: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ background: COLORS.void, overflow: "hidden" }}>
      <Eye size={860} left={-60} top={110} />
      <div style={{ position: "absolute", inset: 0, opacity: 0.24 }}>
        <ParticleField f={300} start={0} count={1000} curve={infinity(170, 960, 890)} colors={[COLORS.red, COLORS.ember]} flow={0.01} spread={20} width={1440} height={1080} />
        <ParticleField f={300} start={0} count={600} curve={zero(70, 100, 1270, 890)} colors={[COLORS.cyan, COLORS.ion]} flow={0.01} spread={16} width={1440} height={1080} />
      </div>
      <div style={{ position: "absolute", left: 760, right: 50, top: 0, bottom: 60, display: "flex", flexDirection: "column", justifyContent: "center" }}>
        <Tag size={22} />
        <div style={{ marginTop: 20 }}><SplitTitle size={96} /></div>
        <div style={{ marginTop: 26 }}><Equation size={92} /></div>
        <div style={{ marginTop: 24 }}><Sub size={36} /></div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};

/** 3:4 portrait (1080×1440). */
export const Cover3x4: React.FC = () => {
  useCoverFonts();
  return (
    <AbsoluteFill style={{ background: COLORS.void, overflow: "hidden" }}>
      <Eye size={960} left={60} top={20} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 880, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Tag size={24} center />
        <div style={{ marginTop: 22 }}><SplitTitle size={124} /></div>
        <div style={{ marginTop: 26 }}><Equation size={112} center /></div>
        <div style={{ marginTop: 26 }}><Sub size={44} /></div>
      </div>
      <Finish />
    </AbsoluteFill>
  );
};
