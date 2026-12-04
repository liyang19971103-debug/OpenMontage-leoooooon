// Awakening · Meta · CTA
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { Embers, Fire, OnWall, Prisoner, PrisonerRow, Rays, Wall } from "../lib/Cave";
import { Puppet, ProjectionLines, RigLabel } from "../lib/Rig";
import { Silhouette, ShapeId } from "../lib/shapes";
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

// ------------------------------------------------------------------ CTA (89–98 s)
const ITEMS: [number, ShapeId, string, string][] = [
  [CUE.like, "heart", "点赞", "给愿意转头的自己"],
  [CUE.follow, "plus", "关注", "下一期：走出洞口之后"],
  [CUE.comment, "bubble", "评论", "你墙上最大的影子是什么？"],
];

export const Cta: React.FC<{ f: number }> = ({ f }) => {
  const up = prog(f, CUE.cta, 30);
  return (
    <AbsoluteFill>
      <Wall f={f} light={0.6 + 0.6 * up} rx={1000} ry={1500}>
        <OnWall f={f} blur={3} opacity={0.9}>
          {ITEMS.map(([at, id], i) => {
            if (f < at) return null;
            const s = spr(f, at, { damping: 15, stiffness: 150 });
            return <Silhouette key={i} id={id} x={110} y={250 + i * 320} size={230} fill="#000" style={{ transform: `scale(${2.2 - 1.2 * s})`, filter: `blur(${(1 - s) * 18}px)` }} />;
          })}
        </OnWall>
      </Wall>
      {ITEMS.map(([at, , a, b], i) => (
        <Rise key={i} f={f} at={at + 4} style={{ position: "absolute", left: 400, top: 290 + i * 320 }}>
          <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 78, color: C.text, textShadow: "0 3px 24px rgba(0,0,0,.85)" }}>{a}</div>
          <div style={{ fontFamily: F.sans, fontWeight: 500, fontSize: i === 2 ? 34 : 36, color: C.fire, marginTop: 4, textShadow: "0 2px 16px rgba(0,0,0,.9)" }}>{b}</div>
        </Rise>
      ))}
      <PrisonerRow f={f} rim={C.sunGold} turns={[0, 0, 0.6, 0, 0].map((v) => v * prog(f, CUE.comment, 20))} />
      <Embers f={f} n={30} color={C.sunGold} />
      <Rise f={f} at={CUE.end - 30} style={{ position: "absolute", left: 0, width: 1080, top: 1420, textAlign: "center", fontFamily: F.serif, fontSize: 30, letterSpacing: "0.3em", color: C.dim }}>
        —— 柏拉图《理想国》卷七
      </Rise>
    </AbsoluteFill>
  );
};

export { flicker, Fire };
