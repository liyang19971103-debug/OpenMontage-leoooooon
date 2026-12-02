import React from "react";
import { AbsoluteFill } from "remotion";
import { GlitchText, Center, MONO, ZH, Hud } from "../lib/Type";
import { kickAt, clamp, easeInOutCubic, easeOutExpo, prog } from "../lib/util";
import { COLORS } from "../timeline";

// Two oscilloscope traces (atlas:oscilloscope-art): what you want (warm) vs
// what it gives you (cold). Training = the cold trace bending onto the warm one.
const TAU = Math.PI * 2;
const want = (x: number, ph: number) => Math.sin(x * TAU * 2 + ph) * 0.55 + Math.sin(x * TAU * 5.3 + ph * 1.7) * 0.3 + Math.sin(x * TAU * 9.1 - ph) * 0.15;
const give0 = (x: number, ph: number) => Math.sin(x * TAU * 1 + ph * 0.5 + 2) * 0.25;

export const S07_Wave: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const ph = f * 0.06;
  const m = easeInOutCubic(prog(f, 612, 684));
  const W = 900;
  const A = 150;
  const N = 180;
  const wp: string[] = [];
  const gp: string[] = [];
  let area = 0;
  const fillTop: string[] = [];
  const fillBot: string[] = [];
  for (let i = 0; i <= N; i++) {
    const x = i / N;
    const a = want(x, ph) * (1 + k * 0.15);
    const g = give0(x, ph) * (1 - m) + a * m;
    area += Math.abs(a - g);
    const X = (x * W).toFixed(1);
    wp.push(`${X},${(-a * A).toFixed(1)}`);
    gp.push(`${X},${(-g * A).toFixed(1)}`);
    fillTop.push(`${X},${(-a * A).toFixed(1)}`);
    fillBot.unshift(`${X},${(-g * A).toFixed(1)}`);
  }
  const loss = area / N / 0.6;
  const phase2 = f >= 660;
  const lift = easeOutExpo(prog(f, 660, 676));
  const panelY = 1000 - lift * 140;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% ${panelY / 19.2}%, rgba(0,240,255,${0.12 + m * 0.1}) 0%, rgba(255,46,63,${0.1 * (1 - m)}) 30%, rgba(4,5,10,0) 60%)` }} />
      {/* equation */}
      <div style={{ position: "absolute", top: 430, left: 0, right: 0, textAlign: "center", opacity: 1 - lift }}>
        <div style={{ fontFamily: MONO, fontSize: 34, color: "rgba(230,253,255,.6)", letterSpacing: 4 }}>loss =</div>
        <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 70, marginTop: 12, color: COLORS.white }}>
          <span style={{ color: COLORS.red }}>你想要的</span>
          <span style={{ color: COLORS.white, margin: "0 18px" }}>−</span>
          <span style={{ color: COLORS.cyan }}>它给你的</span>
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(90, ${panelY})`}>
          <polygon points={[...fillTop, ...fillBot].join(" ")} fill="rgba(244,246,250,0.16)" />
          <polyline points={wp.join(" ")} fill="none" stroke={COLORS.red} strokeWidth={12} opacity={0.3} style={{ filter: "blur(7px)" }} />
          <polyline points={wp.join(" ")} fill="none" stroke={COLORS.red} strokeWidth={4} />
          <polyline points={gp.join(" ")} fill="none" stroke={COLORS.cyan} strokeWidth={12} opacity={0.35} style={{ filter: "blur(7px)" }} />
          <polyline points={gp.join(" ")} fill="none" stroke={COLORS.cyan} strokeWidth={4} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 90, right: 90, top: panelY + 190, display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 26, letterSpacing: 2 }}>
        <span style={{ color: COLORS.red }}>━ 你想要的</span>
        <span style={{ color: COLORS.cyan }}>━ 它给你的</span>
      </div>
      <Hud style={{ position: "absolute", top: 300, left: 90 }} color={COLORS.cyan}>
        {`loss = ${loss.toFixed(3)}`}
      </Hud>
      {phase2 && (
        <>
          <Center y={1310}>
            <GlitchText text="它存在的唯一目标：" size={66} age={f - 660} seed={f} color={COLORS.coldHi} slam={false} />
          </Center>
          <Center y={1470}>
            <GlitchText text="满足你。" size={160} age={f - 672} seed={f + 1} glitch={k * 0.3} color={COLORS.white} split={[COLORS.red, COLORS.cyan]} />
          </Center>
        </>
      )}
      {!phase2 && (
        <Center y={1360}>
          <div style={{ fontFamily: ZH, fontWeight: 900, fontSize: 54, color: "rgba(244,246,250,.85)", opacity: clamp((f - 618) / 8) }}>
            误差越小，你越满意。
          </div>
        </Center>
      )}
    </AbsoluteFill>
  );
};
