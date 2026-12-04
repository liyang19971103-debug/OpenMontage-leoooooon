// Escape · Outside · Return · Socrates
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { ChainLine, Embers, Fire, OnWall, Prisoner, PrisonerRow, Rays, Wall } from "../lib/Cave";
import { Silhouette } from "../lib/shapes";
import { Center, Rise, Slam } from "../lib/Type";
import { clamp, easeIn, easeOut, flicker, hash, inv, kickAt, noise1, prog, spr } from "../lib/util";
import { Whip } from "./S1";

// ------------------------------------------------------------------ ESCAPE (34–44 s)
export const Escape: React.FC<{ f: number }> = ({ f }) => {
  if (f < CUE.glare) {
    // close-up: the chain across one prisoner's neck shatters
    const bt = clamp((f - CUE.brk) / 40);
    const zoom = 1 + 0.05 * prog(f, CUE.brk, 60, (t) => t);
    return (
      <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
        <Wall f={f} light={1.1} />
        <Prisoner x={540} y={2080} s={2.6} rimAmt={1} rim={C.fire} />
        <ChainLine x1={-100} x2={1180} y={1690} sag={30} links={30} rim={C.fire} breakAt={15} breakT={bt} />
        <Embers f={f} n={40} y0={600} color={C.sunGold} />
        <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 1560px, rgba(255,220,140,${0.8 * Math.exp(-(f - CUE.brk) / 6)}) 0%, rgba(0,0,0,0) 40%)`, mixBlendMode: "screen" }} />
      </AbsoluteFill>
    );
  }
  if (f < CUE.climb) {
    // he turns: the fire, overexposed
    const hurt = f >= CUE.hurt ? 0.25 + 0.25 * kickAt(f) : 0;
    const exp = 0.35 + 0.25 * flicker(f) + hurt;
    return (
      <Whip f={f} at={CUE.glare} dir={-1}>
        <AbsoluteFill style={{ background: C.black }}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 800px 1000px at 540px 1000px, rgba(255,170,70,.75) 0%, rgba(140,40,10,.4) 50%, rgba(0,0,0,0) 85%)` }} />
          <Fire f={f} x={540} y={1250} scale={2.4} intensity={1.2} />
          <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 950px, rgba(255,250,230,${exp}) 0%, rgba(255,210,140,${exp * 0.6}) 30%, rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
          <Prisoner x={540} y={2150} s={2.8} rim={C.sunGold} rimAmt={1} turn={clamp((f - CUE.glare) / 20)} />
          <Embers f={f} n={60} y0={200} y1={1500} x0={150} x1={930} size={6} speed={2} color={C.sunGold} />
        </AbsoluteFill>
      </Whip>
    );
  }
  // the climb: a shaft up to the cave mouth
  const t = clamp((f - CUE.climb) / (CUE.white - CUE.climb));
  const push = 1 + 0.9 * easeIn(t);
  const mouth = 120 + 160 * easeIn(t);
  return (
    <AbsoluteFill style={{ background: C.black, transform: `scale(${push})`, transformOrigin: "50% 15%" }}>
      <Wall f={f} light={0.5} lx={540} ly={160} rx={700} ry={1400} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${mouth * 2.4}px ${mouth * 1.6}px at 540px 260px, rgba(255,252,240,1) 0%, rgba(255,230,180,.9) 30%, rgba(255,200,120,.25) 60%, rgba(0,0,0,0) 100%)`, mixBlendMode: "screen" }} />
      <Rays f={f} x={540} y={240} angle={180} spread={60} n={11} len={2000} width={90} opacity={0.6 + 0.4 * t} />
      {/* rock jaws framing the shaft */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 520px 1500px at 540px 700px, rgba(0,0,0,0) 55%, rgba(5,4,5,.97) 75%)" }} />
      <Silhouette id="man" x={440} y={1450 - 750 * easeOut(t)} size={200} fill="#060404" rotate={-8 + 10 * Math.sin(f * 0.5)} />
      <Embers f={f} n={50} color={C.sunGold} y0={0} y1={1920} size={3} speed={0.6} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ OUTSIDE (44–52 s)
export const Outside: React.FC<{ f: number }> = ({ f }) => {
  const white = 1 - prog(f, CUE.white, 40, (x) => x);
  if (f < CUE.outside) {
    return (
      <AbsoluteFill style={{ background: C.sun }}>
        <AbsoluteFill style={{ background: `radial-gradient(circle at 540px 500px, #fff 0%, rgba(255,255,255,0) 70%)` }} />
        <Center top={640} style={{ filter: `blur(${18 * white}px)` }}>
          <Slam f={f} at={CUE.white + 6} size={112} color={C.ink} from={1.25}>真相，</Slam>
          <Slam f={f} at={CUE.white + 6 + BEAT * 2} size={96} color={C.ink} from={1.25}>第一眼总是刺眼的。</Slam>
        </Center>
        <AbsoluteFill style={{ background: "#fff", opacity: white }} />
      </AbsoluteFill>
    );
  }
  const t = clamp((f - CUE.outside) / (CUE.back - CUE.outside));
  const r = spr(f, CUE.outside, { damping: 18, stiffness: 90 });
  const sunY = 420 - 40 * t;
  return (
    <Whip f={f} at={CUE.outside} dir={1}>
      <AbsoluteFill style={{ background: "linear-gradient(#EAD9BE 0%, #F6EEDD 55%, #E9DCC6 60%, #D8C6A6 100%)" }}>
        {/* sun + halation (atlas:halation) */}
        <div style={{ position: "absolute", left: 760 - 400, top: sunY - 400, width: 800, height: 800, borderRadius: "50%", background: "radial-gradient(circle, rgba(255,214,130,.8) 0%, rgba(255,214,130,0) 65%)" }} />
        <div style={{ position: "absolute", left: 760 - 70, top: sunY - 70, width: 140, height: 140, borderRadius: "50%", background: "#FFF8E8", boxShadow: "0 0 80px 30px rgba(255,236,190,.9)" }} />
        <Rays f={f} x={760} y={sunY} angle={200} spread={160} n={9} len={1800} width={60} opacity={0.35} color="255,236,190" />
        {/* horizon */}
        <div style={{ position: "absolute", left: 0, top: 1150, width: 1080, height: 2, background: "#8C7656", opacity: 0.6 }} />
        {/* the real tree */}
        <div style={{ position: "absolute", left: 0, top: 0, transform: `scale(${0.9 + 0.1 * r})`, transformOrigin: "300px 1150px" }}>
          <Silhouette id="tree" x={118} y={522} size={620} fill="#E9B866" blur={2} />
          <Silhouette id="tree" x={110} y={530} size={620} fill="#263A27" />
        </div>
        {/* its shadow on the ground — same shape, flattened */}
        <div style={{ position: "absolute", left: 0, top: 0, transform: "translate(420px, 1150px) scaleY(-0.32) skewX(55deg)", transformOrigin: "0 0", opacity: 0.55 * r }}>
          <Silhouette id="tree" x={-310} y={-620} size={620} fill="#3a2e20" blur={3} />
        </div>
        <Silhouette id="bird" x={-200 + 1500 * t} y={300 + 40 * Math.sin(f * 0.2)} size={120} fill="#2B241C" />
        <Rise f={f} at={CUE.outside + 10} style={{ position: "absolute", left: 700, top: 820, fontFamily: F.serif, fontWeight: 900, fontSize: 44, letterSpacing: "0.2em", color: "#3A2E20" }}>
          ← 真实
        </Rise>
        <Rise f={f} at={CUE.proj} style={{ position: "absolute", left: 120, top: 1420, fontFamily: F.serif, fontWeight: 900, fontSize: 44, letterSpacing: "0.2em", color: "#3A2E20" }}>
          影子 →
        </Rise>
      </AbsoluteFill>
    </Whip>
  );
};

// ------------------------------------------------------------------ RETURN (52–61 s)
const JEERS = ["哈哈哈", "疯了吧", "影子才是真的", "别听他的", "哈哈哈", "疯了吧"];

export const Return: React.FC<{ f: number }> = ({ f }) => {
  const laugh = f >= CUE.laugh;
  const kill = prog(f, CUE.kill, 30);
  const turns = laugh ? [1, -1, 1, -1, -1].map((v, i) => v * prog(f, CUE.laugh + i * 3, 8)) : [];
  const manGlow = 1 - 0.7 * kill;
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + 0.05 * kill})` }}>
      <Wall f={f} light={1}>
        <OnWall f={f} blur={10}>
          {/* the man's shadow, small */}
          <Silhouette id="man" x={330} y={360} size={420} />
          {/* the crowd's shadows loom on the kill beat */}
          {kill > 0 &&
            [0, 1, 2].map((i) => (
              <div key={i} style={{ position: "absolute", left: 0, top: 0, opacity: kill, transform: `translate(${[-260, 760, 250][i] + [120, -120, 0][i] * kill}px, ${[-200, -160, -420][i] + 220 * (1 - kill)}px) rotate(${[18, -18, 0][i] * kill}deg) scale(${1.4 + 0.8 * kill})`, transformOrigin: "50% 100%" }}>
                <Prisoner x={260} y={1000} s={1.6} rimAmt={0} />
              </div>
            ))}
        </OnWall>
        {laugh &&
          JEERS.map((j, i) => {
            const at = CUE.laugh + 8 + i * 8;
            if (f < at) return null;
            const s = spr(f, at, { damping: 10, stiffness: 260 });
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: [90, 600, 180, 560, 700, 120][i],
                  top: [260, 340, 820, 900, 640, 560][i],
                  fontFamily: F.serif,
                  fontWeight: 900,
                  fontSize: [80, 64, 58, 60, 70, 56][i],
                  color: "#FF5A3C",
                  opacity: 0.9 * (1 - 0.6 * kill),
                  transform: `scale(${s}) rotate(${(hash(i) - 0.5) * 16}deg)`,
                  textShadow: "0 0 30px rgba(255,60,30,.6)",
                }}
              >
                {j}
              </div>
            );
          })}
      </Wall>
      {/* red light on the kill beat */}
      <AbsoluteFill style={{ background: "rgba(200,40,20,.35)", mixBlendMode: "multiply", opacity: kill }} />
      {/* the returned man: standing, lit gold (he carries the sun) */}
      <div style={{ position: "absolute", left: 0, top: 0, filter: `drop-shadow(0 0 ${30 * manGlow}px rgba(255,210,120,${0.9 * manGlow}))` }}>
        <Silhouette id="man" x={360} y={960} size={360} fill="#0b0806" />
      </div>
      <PrisonerRow f={f} turns={turns} rim={kill > 0.3 ? C.blood : C.ember} xs={[40, 280, 800, 1040, 540]} y={2000} />
      <Embers f={f} n={24} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ SOCRATES (61–65 s)
export const Socrates: React.FC<{ f: number }> = ({ f }) => {
  const fall = (f - CUE.socr) * 4.5;
  return (
    <AbsoluteFill style={{ background: "#030202" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 700px 500px at 540px 760px, rgba(200,58,34,.22) 0%, rgba(0,0,0,0) 70%)" }} />
      <div style={{ position: "absolute", left: 140, top: 640, height: 2, width: 800 * prog(f, CUE.socr, 20), background: C.blood }} />
      <Center top={420}>
        <Rise f={f} at={CUE.socr + 4} style={{ fontFamily: F.mono, fontSize: 28, letterSpacing: "0.4em", color: C.dim }}>
          SOCRATES · c.470–399 BC
        </Rise>
      </Center>
      <Center top={680}>
        <Slam f={f} at={CUE.socr} size={170} color={C.text} spacing="0.3em" from={1.15}>
          苏格拉底
        </Slam>
        <Rise f={f} at={CUE.socr + 12} style={{ marginTop: 30, fontFamily: F.serif, fontSize: 40, letterSpacing: "0.2em", color: C.fire }}>
          公元前 399 年 · 雅典
        </Rise>
        <Rise f={f} at={CUE.socr + 30} style={{ marginTop: 18, fontFamily: F.sans, fontWeight: 500, fontSize: 32, color: C.dim }}>
          以“败坏青年、不敬城邦之神”被判处死刑
        </Rise>
      </Center>
      {/* one falling ember */}
      <div style={{ position: "absolute", left: 540 + 30 * Math.sin(f * 0.07), top: 260 + fall, width: 8, height: 8, borderRadius: 4, background: C.fire, boxShadow: `0 0 20px ${C.ember}`, opacity: 1 - clamp((fall - 1100) / 300) }} />
    </AbsoluteFill>
  );
};

export { easeOut, inv, noise1 };
