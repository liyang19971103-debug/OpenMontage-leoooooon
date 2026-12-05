// Awakening · Meta · CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { Embers, Fire, OnWall, Prisoner, PrisonerRow, Rays, Wall } from "../lib/Cave";
import { Puppet, ProjectionLines, RigLabel } from "../lib/Rig";
import { SHAPES, Silhouette, ShapeId } from "../lib/shapes";
import { Center, Rise, Slam } from "../lib/Type";
import { clamp, easeOut, flicker, kickAt, prog, spr } from "../lib/util";
import { Whip } from "./S1";

const QS: [number, string][] = [
  [CUE.q1, "30岁前必须结婚"],
  [CUE.q2, "别人的完美生活"],
  [CUE.q3, "标准答案"],
];

export const Awaken: React.FC<{ f: number }> = ({ f }) => {
  // phase A: statements over a dim wall
  if (f < CUE.q1) {
    const dim = prog(f, CUE.notMore, 10);
    return (
      <AbsoluteFill>
        <Wall f={f} light={1 - 0.55 * dim}>
          <OnWall f={f} blur={6} opacity={0.6}>
            {["你应该……", "标准答案", "人生赢家"].map((t, i) => (
              <div key={i} style={{ position: "absolute", left: [120, 520, 260][i], top: [300, 640, 980][i], fontFamily: F.serif, fontWeight: 900, fontSize: 90, color: "#000", transform: `translateX(${(f - CUE.what) * (i % 2 ? -0.6 : 0.6)}px)` }}>
                {t}
              </div>
            ))}
          </OnWall>
        </Wall>
        <PrisonerRow f={f} />
        <Center top={480}>
          <Slam f={f} at={CUE.notMore} out={CUE.doubt - 4} size={110} color={C.text}>不是看到更多，</Slam>
        </Center>
        <Center top={560}>
          <Slam f={f} at={CUE.doubt} size={104} color={C.text}>而是开始怀疑，</Slam>
          <Slam f={f} at={CUE.doubt + BEAT * 2} size={140} color={C.sunGold} glow="rgba(255,190,90,.6)">你看到的。</Slam>
        </Center>
      </AbsoluteFill>
    );
  }
  // phase B: the three questions — the hook's projection rig, now with ideas
  if (f < CUE.noNeed) {
    let idx = 0;
    QS.forEach(([at], i) => {
      if (f >= at) idx = i;
    });
    const [at, text] = QS[idx];
    const fx = 540;
    const fy = 1800;
    return (
      <Whip f={f} at={at} dir={idx % 2 ? -1 : 1} dur={6}>
        <Wall f={f} light={1.1}>
          <OnWall f={f} blur={5}>
            <div style={{ position: "absolute", left: 0, width: 1080, top: 420, textAlign: "center", fontFamily: F.serif, fontWeight: 900, fontSize: Math.min(150, 860 / text.length), color: "#000", transform: `scale(${1 + 0.03 * kickAt(f)})` }}>
              {text}
            </div>
          </OnWall>
        </Wall>
        <Fire f={f} x={fx} y={fy} scale={0.9} />
        <Puppet f={f} x={540} y={1395} size={400} text={text} />
        <ProjectionLines f={f} fx={fx} fy={fy - 80} pts={[[70, 400], [1010, 400], [70, 660], [1010, 660]]} amt={prog(f, at + 4, 12)} />
        <RigLabel x={70} y={760} kicker="墙上" word="理所当然" op={prog(f, at + 6, 8)} />
        <RigLabel x={1010} y={1560} kicker="背后" word="一只手" color={C.fire} align="right" op={prog(f, at + 12, 8)} />
      </Whip>
    );
  }
  // phase C: "你不必走出洞穴，只需要，先转过头。" — one prisoner turns
  const turn = prog(f, CUE.turn2 + BEAT, 24);
  const gold = prog(f, CUE.turn2, 30);
  return (
    <AbsoluteFill>
      <Wall f={f} light={1 - 0.3 * gold} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 700px at 540px 1920px, rgba(255,200,110,${0.7 * gold}) 0%, rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
      <Prisoner x={540} y={2120} s={2.5} rim={gold > 0.3 ? C.sunGold : C.ember} turn={turn} rimAmt={1} />
      <Embers f={f} n={40} color={C.sunGold} opacity={0.5 + gold} />
      <Center top={420}>
        <Slam f={f} at={CUE.noNeed} out={CUE.turn2 - 4} size={104} color={C.text}>你不必走出洞穴，</Slam>
      </Center>
      <Center top={460}>
        <Slam f={f} at={CUE.turn2} size={100} color={C.text}>只需要，</Slam>
        <Slam f={f} at={CUE.turn2 + BEAT * 2} size={150} color={C.sunGold} glow="rgba(255,190,90,.7)">先转过头。</Slam>
      </Center>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ META (84–89 s)
export const Meta: React.FC<{ f: number }> = ({ f }) => {
  const t = clamp((f - CUE.meta) / (CUE.cta - CUE.meta));
  const behind = prog(f, CUE.behind, 50, (x) => x);
  const turn = 0.6 * prog(f, CUE.behind + 20, 30);
  const pull = 1.25 - 0.25 * easeOut(clamp(t * 1.5));
  return (
    <AbsoluteFill style={{ background: "#020203", transform: `scale(${pull})`, transformOrigin: "50% 45%" }}>
      {/* the phone: a tiny cave wall, glowing */}
      <div style={{ position: "absolute", left: 540 - 190, top: 300, width: 380, height: 780, borderRadius: 54, overflow: "hidden", boxShadow: `0 0 120px 30px rgba(79,184,255,.35), inset 0 0 0 4px rgba(190,230,255,.3)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transform: "scale(0.352)", transformOrigin: "0 0" }}>
          <Wall f={f} cold={1} light={1}>
            <OnWall f={f} blur={9}>
              <Silhouette id="beast" x={110} y={420} size={860} />
            </OnWall>
          </Wall>
        </div>
      </div>
      {/* blue spill on the viewer */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 600px 500px at 540px 1100px, rgba(79,184,255,.25) 0%, rgba(0,0,0,0) 70%)" }} />
      <Prisoner x={540} y={2150} s={2.4} rim={C.screen} rimAmt={0.9 * (1 - behind) + 0.2} turn={-turn} />
      {/* warm light rising from behind the viewer (from us) */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 1100px 500px at 540px 2050px, rgba(255,200,110,${0.75 * behind}) 0%, rgba(0,0,0,0) 70%)`, mixBlendMode: "screen" }} />
      <Rays f={f} x={540} y={2100} angle={0} spread={70} n={8} len={1800} width={80} opacity={0.5 * behind} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ CTA (点赞 / 关注 / 一行说明)
const CTA_ROWS: [number, ShapeId, string][] = [
  [CUE.like, "heart", "点赞"],
  [CUE.follow, "plus", "关注"],
];

export const Cta: React.FC<{ f: number }> = ({ f }) => {
  const up = prog(f, CUE.cta, 30);
  return (
    <AbsoluteFill>
      <Wall f={f} light={0.6 + 0.6 * up} rx={1000} ry={1500} />
      {CTA_ROWS.map(([at, id, word], i) => {
        if (f < at) return null;
        const pop = spr(f, at, { damping: 9, stiffness: 220 });
        // the icon keeps jumping on the beat: hop up on every kick, squash on landing
        const k = kickAt(f);
        const ph = ((((f - at + i * 15) % (2 * BEAT)) + 2 * BEAT) % (2 * BEAT)) / (2 * BEAT); // one hop per 2 beats, rows alternate
        const hop = -46 * Math.sin(Math.PI * ph);
        const squash = 1 + 0.16 * Math.max(0, 1 - ph * 7) + 0.1 * Math.max(0, (ph - 0.86) * 7);
        const top = 560 + i * 230;
        return (
          <div key={i} style={{ position: "absolute", left: 0, width: 1080, top, display: "flex", justifyContent: "center", alignItems: "center", gap: 44 }}>
            <div style={{ width: 150, height: 150, transform: `translateY(${hop}px) scale(${pop * (2 - squash)}, ${pop * squash})`, transformOrigin: "50% 100%" }}>
              <svg viewBox="0 0 200 200" width={150} height={150} style={{ overflow: "visible", filter: `drop-shadow(0 0 ${18 + 22 * k}px ${C.ember})` }}>
                <g fill={i === 0 ? "#FF5A3C" : C.fire}>{SHAPES[id]}</g>
              </svg>
            </div>
            <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 132, letterSpacing: "0.12em", color: C.text, opacity: clamp(pop), transform: `scale(${0.8 + 0.2 * pop})`, textShadow: `0 0 40px ${C.ember}88, 0 6px 30px rgba(0,0,0,.9)` }}>
              {word}
            </div>
          </div>
        );
      })}
      <Rise f={f} at={CUE.follow + 14} style={{ position: "absolute", left: 0, width: 1080, top: 1060, textAlign: "center", fontFamily: F.sans, fontWeight: 700, fontSize: 64, letterSpacing: "0.08em", color: C.fire, textShadow: "0 2px 18px rgba(0,0,0,.9)" }}>
        带你了解更多思想实验
      </Rise>
      <PrisonerRow f={f} rim={C.sunGold} turns={[0, 0, 0.6, 0, 0].map((v) => v * prog(f, CUE.follow + 10, 20))} />
      <Embers f={f} n={30} color={C.sunGold} />
    </AbsoluteFill>
  );
};

export { flicker, Fire };
