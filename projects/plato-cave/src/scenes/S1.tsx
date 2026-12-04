// Hook · Cave · Mirror
import React from "react";
import { AbsoluteFill } from "remotion";
import { CUE } from "../beatmap";
import { BEAT, C, F } from "../timeline";
import { ChainLine, Embers, Fire, OnWall, PrisonerRow, Wall } from "../lib/Cave";
import { Puppet, ProjectionLines, RigLabel } from "../lib/Rig";
import { Silhouette, ShapeId } from "../lib/shapes";
import { Center, Rise, Slam } from "../lib/Type";
import { clamp, easeIn, easeOut, flicker, hash, inv, kickAt, noise1, prog, spr } from "../lib/util";

/** Whip-pan transition: content enters from the side with a motion-blur smear. */
export const Whip: React.FC<{ f: number; at: number; dir?: 1 | -1; children: React.ReactNode; dur?: number }> = ({ f, at, dir = 1, children, dur = 7 }) => {
  const t = f < at || dur <= 0 ? 1 : clamp(inv(at, at + dur, f));
  const x = (1 - easeOut(t)) * 1080 * dir;
  const blur = (1 - t) * 40;
  return <AbsoluteFill style={{ transform: `translateX(${x}px)`, filter: blur > 0.5 ? `blur(${blur}px)` : undefined }}>{children}</AbsoluteFill>;
};

// ------------------------------------------------------------------ HOOK (0–5 s)
export const Hook: React.FC<{ f: number }> = ({ f }) => {
  // camera: tight on the shadow, then a spring pull-back reveals the rig on the contrast beat
  const r = spr(f, CUE.reveal, { damping: 16, stiffness: 120, mass: 1 });
  const sc = 1.32 - 0.32 * r + 0.02 * (f / 45) * (1 - r);
  const toDark = prog(f, CUE.plato + 10, Math.max(12, Math.min(35, CUE.cave - CUE.plato - 12)), easeIn);
  const fx = 540;
  const fy = 1800;
  const grow = 1 + 0.06 * (f / 150);
  return (
    <AbsoluteFill style={{ transform: `scale(${sc * (1 + toDark * 0.25)})`, transformOrigin: "50% 22%" }}>
      <Wall f={f} light={1.15 * (1 - toDark * 0.85)}>
        <OnWall f={f} blur={6} opacity={0.92}>
          <Silhouette id="beast" x={540 - 430 * grow} y={170} size={860 * grow} fill="#000" />
        </OnWall>
      </Wall>
      <Fire f={f} x={fx} y={fy} scale={0.9} intensity={1 - toDark} />
      <Puppet f={f} x={540} y={1395} size={210} shape="beast" lit={1 - toDark} />
      <ProjectionLines f={f} fx={fx} fy={fy - 80} pts={[[120, 400], [1000, 420], [100, 1000], [980, 980]]} amt={prog(f, CUE.reveal + 6, 14) * (1 - toDark)} />
      <RigLabel x={70} y={1050} kicker="墙上" word="一头巨兽" op={prog(f, CUE.reveal + 4, 8) * (1 - toDark)} />
      <RigLabel x={985} y={1560} kicker="真相" word="一张纸片" color={C.fire} align="right" op={prog(f, CUE.reveal + 10, 8) * (1 - toDark)} />
      <Embers f={f} n={26} y0={900} />
      {/* frame 0: the complete question */}
      <Center top={230} style={{ opacity: 1 - prog(f, CUE.reveal - 2, 6), transform: `scale(${1 / sc})`, transformOrigin: "50% 0%" }}>
        <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 104, color: C.text, letterSpacing: "0.04em", textShadow: "0 6px 40px rgba(0,0,0,.9)" }}>你看到的世界，</div>
        <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 132, color: C.fire, letterSpacing: "0.04em", textShadow: `0 0 40px ${C.ember}aa, 0 6px 40px rgba(0,0,0,.9)` }}>是真实的吗？</div>
      </Center>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ CAVE (5–20 s)
const PARADE: ShapeId[] = ["vase", "horse", "man", "tree", "bird", "man"];

/** objects carried along the walkway; u = 0..1 position across */
const paradeX = (f: number, i: number, from: number) => 520 + (f - from) * 6.5 - i * 300;

export const Cave: React.FC<{ f: number }> = ({ f }) => {
  const inTurn = f >= CUE.turn && f < CUE.parade;
  if (inTurn) return <Walkway f={f} />;
  const light = 0.25 + 0.85 * prog(f, CUE.cave, 50);
  const chain = prog(f, CUE.chain, 10);
  const push = 1 + 0.04 * prog(f, CUE.believe, 60, (t) => t);
  const parade = f >= CUE.parade;
  return (
    <Whip f={f} at={CUE.parade} dir={-1} dur={parade ? 7 : 0}>
      <AbsoluteFill style={{ transform: `scale(${push})`, transformOrigin: "50% 40%" }}>
        <Wall f={f} light={light}>
          {parade && (
            <OnWall f={f} blur={8}>
              {PARADE.map((s, i) => {
                const x = 1080 - paradeX(f, i, CUE.parade) - 380;
                const y = 560 + (s === "bird" ? -260 : 0) + Math.sin((f - CUE.parade) * 0.35 + i) * 8;
                return x > -500 && x < 1200 ? <Silhouette key={i} id={s} x={x} y={y} size={s === "tree" ? 520 : 400} fill="#000" flip /> : null;
              })}
            </OnWall>
          )}
        </Wall>
        <PrisonerRow f={f} chain={chain} rimAmt={light} />
        <Embers f={f} n={30} y0={700} opacity={light} />
      </AbsoluteFill>
      {/* chapter mark */}
      {f < CUE.chain + 20 && (
        <Center top={520} style={{ opacity: prog(f, CUE.cave, 18) * (1 - prog(f, CUE.chain, 10)) }}>
          <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.5em", color: C.dim }}>ALLEGORY OF THE CAVE</div>
          <div style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 150, letterSpacing: "0.3em", color: C.text, marginTop: 16, textShadow: `0 0 50px ${C.ember}66` }}>洞穴寓言</div>
          <div style={{ fontFamily: F.serif, fontSize: 36, letterSpacing: "0.2em", color: C.fire, marginTop: 8 }}>柏拉图《理想国》· 卷七</div>
        </Center>
      )}
      <Center top={500}>
        <Slam f={f} at={CUE.world} size={116} color={C.text}>影子，</Slam>
        <Slam f={f} at={CUE.world + BEAT} size={96} color={C.text}>就是世界的</Slam>
        <Slam f={f} at={CUE.world + 2 * BEAT} size={150} color={C.fire} glow={`${C.ember}99`}>全部真实。</Slam>
      </Center>
    </Whip>
  );
};

/** Reverse shot: fire behind a parapet; puppeteers carry objects on sticks. */
const Walkway: React.FC<{ f: number }> = ({ f }) => (
  <Whip f={f} at={CUE.turn} dir={1}>
    <AbsoluteFill style={{ background: C.black }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 900px 900px at 540px 1180px, rgba(255,150,60,${0.7 + 0.15 * flicker(f)}) 0%, rgba(120,40,10,.35) 45%, rgba(0,0,0,0) 80%)` }} />
      <Fire f={f} x={540} y={1250} scale={1.6} />
      {PARADE.slice(0, 5).map((s, i) => {
        const x = paradeX(f, i, CUE.turn) - 100;
        return x > -300 && x < 1300 ? (
          <div key={i} style={{ position: "absolute", left: x - 150, top: 700 + (s === "bird" ? -120 : 0) }}>
            <Silhouette id={s} x={0} y={0} size={300} fill="#0a0605" />
            <div style={{ position: "absolute", left: 145, top: 290, width: 10, height: 420, background: "#0a0605" }} />
          </div>
        ) : null;
      })}
      {/* puppeteers' heads just above the parapet */}
      {[0, 1, 2, 3].map((i) => {
        const x = paradeX(f, i, CUE.turn) - 160;
        return <div key={i} style={{ position: "absolute", left: x, top: 1320, width: 110, height: 140, borderRadius: "50% 50% 40% 40%", background: "#070403" }} />;
      })}
      {/* parapet */}
      <div style={{ position: "absolute", left: 0, top: 1400, width: 1080, height: 520, background: "linear-gradient(#0c0806, #030202)" }} />
      <div style={{ position: "absolute", left: 0, top: 1396, width: 1080, height: 6, background: C.ember, opacity: 0.65 + 0.15 * flicker(f), filter: "blur(3px)" }} />
      <Embers f={f} n={50} y0={300} y1={1400} x0={250} x1={830} size={5} speed={1.6} />
    </AbsoluteFill>
  </Whip>
);

// ------------------------------------------------------------------ MIRROR (20–34 s)
const FEED = ["年入百万", "完美身材", "说走就走的旅行", "30岁前必须买房", "别人家的孩子", "人生赢家", "精致生活", "标准答案"];
const MAP: [number, string, string][] = [
  [CUE.m1, "屏幕", "你的墙"],
  [CUE.m2, "火", "算法"],
  [CUE.m3, "影子", "别人剪辑过的人生"],
  [CUE.m4, "锁链", "舒适圈"],
];

export const Mirror: React.FC<{ f: number }> = ({ f }) => {
  const morph = prog(f, CUE.morph, 18);
  const cold = morph;
  const glitch = 0;
  // screen frame: from full-bleed wall to a rounded phone screen
  const sx = 0 + 150 * morph;
  const sy = 0 + 130 * morph;
  const sw = 1080 - 300 * morph;
  const sh = 1920 - 2 * 130 * morph - 560 * morph;
  const us = f >= CUE.us;
  const feedOn = f >= CUE.m3;
  const step = Math.floor((f - CUE.m3) / BEAT);
  const stepT = easeOut(clamp(((f - CUE.m3) % BEAT) / 6));
  const chain = f >= CUE.m4 ? prog(f, CUE.m4, 10) : 0;
  return (
    <AbsoluteFill style={{ transform: `translateX(${glitch}px)` }}>
      <Wall f={f} cold={cold} light={1}>
        <OnWall f={f} blur={8} opacity={feedOn ? 0 : 0.85}>
          <Silhouette id="horse" x={1080 - paradeX(f, 0, CUE.parade - 200) % 1500} y={560} size={400} flip />
        </OnWall>
        {feedOn && (
          <OnWall f={f} blur={4} opacity={0.82}>
            {FEED.map((t, i) => {
              const y = 300 + ((((170 + i * 190 - (step + stepT) * 190) % 1520) + 1520) % 1520);
              return y > 300 && y < 1150 ? (
                <div key={i} style={{ position: "absolute", left: 0, width: 1080, top: y, textAlign: "center", fontFamily: F.serif, fontWeight: 900, fontSize: 92, color: "#000" }}>
                  {t}
                </div>
              ) : null;
            })}
          </OnWall>
        )}
      </Wall>
      {/* darkness outside the "screen" + bezel */}
      {morph > 0 && (
        <div
          style={{
            position: "absolute",
            left: sx,
            top: sy,
            width: sw,
            height: sh,
            borderRadius: 70 * morph,
            boxShadow: `0 0 0 3000px rgba(2,3,6,${0.9 * morph}), inset 0 0 0 ${4 * morph}px rgba(160,210,255,.35), 0 0 60px rgba(79,184,255,${0.4 * morph})`,
          }}
        >
          <div style={{ position: "absolute", left: 50, top: 28, fontFamily: F.mono, fontSize: 30, color: C.ice, opacity: morph * 0.8 }}>23:47</div>
          <div style={{ position: "absolute", right: 50, top: 32, width: 54, height: 24, borderRadius: 6, border: `2px solid ${C.ice}`, opacity: morph * 0.8 }}>
            <div style={{ margin: 3, width: 12, height: 14, background: "#FF5A3C" }} />
          </div>
          <div style={{ position: "absolute", left: sw / 2 - 70, top: 22, width: 140, height: 38, borderRadius: 20, background: "#000", opacity: morph }} />
        </div>
      )}
      <PrisonerRow f={f} rim={C.screen} rimAmt={0.7 + 0.3 * morph} chain={chain} bow={morph * 0.5} y={1920 + 60 * morph} />
      {/* mapping: old word → new word */}
      {MAP.map(([at, a, b], i) => {
        const end = MAP[i + 1]?.[0] ?? CUE.us;
        if (f < at || f >= end) return null;
        const k = kickAt(f);
        return (
          <Center key={i} top={sy + 120} style={{ flexDirection: "row", justifyContent: "center", gap: 28, alignItems: "baseline", height: 200 }}>
            <Rise f={f} at={at} dur={6}>
              <span style={{ fontFamily: F.serif, fontWeight: 900, fontSize: 84, color: C.fire, opacity: 0.85, textDecoration: i > 0 && f >= at + 9 ? "line-through" : "none", textDecorationColor: C.screen }}>{a}</span>
            </Rise>
            <Rise f={f} at={at + 4} dur={6}>
              <span style={{ fontFamily: F.sans, fontWeight: 500, fontSize: 60, color: C.dim }}>＝</span>
            </Rise>
            <Slam f={f} at={at + 6} size={b.length > 4 ? 58 : b.length > 2 ? 96 : 104} color={C.ice} glow={`${C.screen}aa`} style={{ transform: `scale(${1 + 0.04 * k})` }}>
              {b}
            </Slam>
          </Center>
        );
      })}
      {us && (
        <>
          <AbsoluteFill style={{ background: "rgba(2,4,8,.6)", opacity: prog(f, CUE.us, 6) }} />
          <Center top={560}>
            <Slam f={f} at={CUE.us} size={110} color={C.text}>我们，</Slam>
            <Slam f={f} at={CUE.us + BEAT} size={112} color={C.ice} glow={`${C.screen}aa`}>就是洞里的人。</Slam>
            <Rise f={f} at={CUE.us + 3 * BEAT} style={{ marginTop: 40, padding: "14px 30px", borderRadius: 40, border: `2px solid ${C.screen}66`, fontFamily: F.mono, fontSize: 30, color: C.ice }}>
              屏幕使用时间 · 今日 5 小时 12 分
            </Rise>
          </Center>
        </>
      )}
    </AbsoluteFill>
  );
};

export { ChainLine, noise1 };
