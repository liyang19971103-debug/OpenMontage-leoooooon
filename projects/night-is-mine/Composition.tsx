import React, { useEffect, useState } from "react";
import "@fontsource/noto-serif-sc/700.css";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/800.css";
import {
  AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame,
} from "remotion";
import {
  C, CUE, LINE, LINES, MONO, SANS, SERIF, TOTAL, Dust, Grain, LightLeak, Plate, Vignette,
  clamp, ease, hit, kick, lerp, prog, snare, tick,
} from "./lib/core";
import { Label, Spoken, charTimes } from "./lib/type";
import { City3D, CityState, MINE_POS, lerp3 } from "./scenes/City3D";
import { Dial, LedgerPlates } from "./scenes/Dial";
import { TICK_FRAMES } from "./lib/beatmap.gen";

export type SceneProps = { showAudio: boolean };
export const defaultSceneProps: SceneProps = { showAudio: true };

// ─── font gate: every glyph used is loaded before frame 0 renders ─────────
const EXTRA = "今天还属于你的时间小时睡觉为了明天心理学名词报复性熬夜白天深夜评论区报个时间点赞关注下个见此刻还没睡的人凌晨晚安0123456789:·AMPM—RevengeBedtimeProcrastination→↓";
const ALL_TEXT = LINES.map((l) => l.text).join("") + EXTRA +
  "白天无法掌控自己的人，用推迟睡觉，换回一点只属于自己的时间。属于闹钟地铁老板消息累";
export const FontGate: React.FC = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const specs = [
      '900 80px "Noto Serif SC"', '700 80px "Noto Serif SC"', '500 40px "Noto Sans SC"',
      '700 40px "Noto Sans SC"', '900 40px "Noto Sans SC"', '500 30px "JetBrains Mono"', '800 30px "JetBrains Mono"',
    ];
    Promise.all(specs.map((s) => document.fonts.load(s, ALL_TEXT))).then(() => document.fonts.ready).then(() => continueRender(h));
  }, [h]);
  return null;
};

const tickCount = (f: number) => TICK_FRAMES.filter((t) => t <= f).length;

// ─── S1 · hook ─────────────────────────────────────────────────────────────
const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const hollow = prog(f, LINE.L02.anchor_frame - 4, LINE.L02.anchor_frame + 20);
  const colon = tick(f) > 0.2 || Math.floor(f / 15) % 2 === 0;
  const mm = f < LINE.L02.start ? "17" : "18";
  return (
    <AbsoluteFill>
      <Plate src="p01_bed" from={0} dur={160} grade="night" z0={1.14} z1={1.24} oy={62} mixTo="hollow" mix={hollow * 0.85} breath={0.018} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.85) 0%, rgba(4,6,11,0.0) 42%)" }} />
      {/* phone glow flicker */}
      <AbsoluteFill style={{
        mixBlendMode: "screen", opacity: 0.18 + kick(f) * 0.22 + 0.05 * Math.sin(f / 3),
        background: "radial-gradient(circle at 52% 60%, rgba(170,200,255,0.55) 0%, rgba(170,200,255,0) 30%)",
      }} />
      <Label top={176} size={30} color={C.mute}>
        AM 02{colon ? ":" : " "}{mm}
      </Label>
      <Spoken id="L01" until={LINE.L02.start - 2} size={118} top={238} reveal="slam" ls={0.04} />
      {/* frame-0 safety: the whole sentence is already set on frame 0 */}
      {f < LINE.L01.start + 2 && (
        <div style={{ position: "absolute", top: 238, left: 70, fontFamily: SERIF, fontWeight: 900, fontSize: 118, color: C.white, letterSpacing: "0.04em", lineHeight: 1.28, textShadow: "0 4px 30px rgba(0,0,0,.65)" }}>
          我为什么要熬夜？
        </div>
      )}
      <Spoken id="L02" display={"因为我的生活，\n是空虚的。"} until={CUE.turn + 2} size={104} top={238} lh={1.32}
        hl={{ 空虚: { color: "transparent", WebkitTextStroke: `3px rgba(244,241,234,${1 - hollow * 0.3})` } }} />
    </AbsoluteFill>
  );
};

// ─── S2 · 那我问你—— ─────────────────────────────────────────────────────────
const Turn: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ opacity: 0.22 }}>
        <Plate src="p01_bed" from={CUE.turn} dur={40} grade="hollow" z0={1.9} z1={2.1} ox={50} oy={58} blur={3} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 46%, rgba(40,60,110,0.45), rgba(4,6,11,0) 55%)" }} />
      <div style={{ position: "absolute", top: 1010, left: 540 - 220 * prog(f, CUE.turn + 4, CUE.turn + 14), width: 440 * prog(f, CUE.turn + 4, CUE.turn + 14), height: 3, background: C.white, opacity: 0.6 }} />
      <Spoken id="L03" display="那我问你——" until={CUE.ask + 4} size={132} top={800} align="center" left={0} width={1080}
        reveal="slam" pulse={0.04} />
      <LightLeak amount={(1 - prog(f, CUE.turn, CUE.turn + 12)) * 0.9} hue="cold" x={50} y={45} />
    </AbsoluteFill>
  );
};

// ─── S3 · the question as a day / night diptych ─────────────────────────────
const Ask: React.FC = () => {
  const f = useCurrentFrame();
  const a = CUE.ask;
  const inT = prog(f, a - 6, a + 10, ease.out);
  const focusNight = prog(f, LINE.L05.start - 8, LINE.L05.start + 6);
  const out = prog(f, CUE.simple - 8, CUE.simple, ease.in);
  const pulse = kick(f);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 958, overflow: "hidden", transform: `translateY(${(inT - 1) * 960 - out * 960}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: "translateY(-480px)", height: 1920 }}>
          <Plate src="p04_office" from={a} dur={200} grade="cold" z0={1.05} z1={1.12} />
        </div>
        <AbsoluteFill style={{ background: `rgba(4,6,11,${0.15 + focusNight * 0.55})` }} />
        <Label top={70} size={28} color={C.ink} opacity={1 - focusNight * 0.5}>
          <span style={{ background: C.day, padding: "4px 12px" }}>09:00 · 白天</span>
        </Label>
        <Spoken id="L04" display={"你为什么不在白天，\n去填补你的空虚，"} until={CUE.simple} size={76} top={600} weight={900}
          hl={{ 白天: { background: C.day, color: C.ink, padding: "0 6px" } }} />
      </div>
      <div style={{ position: "absolute", left: 0, top: 962, width: 1080, height: 958, overflow: "hidden", transform: `translateY(${(1 - inT) * 960 + out * 960}px)` }}>
        <div style={{ position: "absolute", inset: 0, transform: "translateY(-700px)", height: 1920 }}>
          <Plate src="p01_bed" from={a} dur={200} grade="night" z0={1.1} z1={1.2} oy={62} />
        </div>
        <AbsoluteFill style={{ background: `rgba(4,6,11,${0.55 - focusNight * 0.4})` }} />
        <Label top={60} size={28} color={C.amber}>02:18 · 深夜</Label>
        <Spoken id="L05" display={"而非要熬夜\n来填补呢？"} until={CUE.simple} size={96} top={560}
          hl={{ 熬夜: { color: C.amber, textShadow: `0 0 30px ${C.amberDim}` } }} />
      </div>
      <div style={{ position: "absolute", top: 958, left: 0, height: 4, width: 1080 * inT, background: C.white, opacity: 0.6 + pulse * 0.4, boxShadow: `0 0 ${20 + pulse * 30}px rgba(255,255,255,.6)` }} />
    </AbsoluteFill>
  );
};

// ─── S4 · 因为很简单 — the clock becomes the sun ─────────────────────────────
const SUN = { x: 540, y: 700 };
const Simple: React.FC = () => {
  const f = useCurrentFrame();
  const s = CUE.simple;
  const n = tickCount(f) - tickCount(s);
  const rise = prog(f, s, CUE.drop, ease.in);
  const toSun = prog(f, LINE.L07.start - 10, LINE.L07.start + 6);
  const r = 210 + rise * 40 + tick(f) * 6;
  const ang = n * 6 - 90;
  return (
    <AbsoluteFill style={{ background: C.ink, opacity: 1 - toSun }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <circle cx={SUN.x} cy={SUN.y} r={r} fill="none" stroke={C.white} strokeOpacity={0.7} strokeWidth={3} />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i / 12) * Math.PI * 2;
          return <line key={i} x1={SUN.x + Math.cos(a) * (r - 14)} y1={SUN.y + Math.sin(a) * (r - 14)} x2={SUN.x + Math.cos(a) * r} y2={SUN.y + Math.sin(a) * r} stroke={C.white} strokeOpacity={0.6} strokeWidth={3} />;
        })}
        <line x1={SUN.x} y1={SUN.y} x2={SUN.x + Math.cos((ang * Math.PI) / 180) * (r - 24)} y2={SUN.y + Math.sin((ang * Math.PI) / 180) * (r - 24)}
          stroke={C.red} strokeWidth={4} strokeLinecap="round" />
        <circle cx={SUN.x} cy={SUN.y} r={8} fill={C.white} />
      </svg>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${(SUN.y / 1920) * 100}%, rgba(255,255,255,${rise * 0.35}) 0%, rgba(255,255,255,0) ${20 + rise * 30}%)` }} />
      <Spoken id="L06" until={CUE.drop} size={88} top={1040} align="center" left={0} width={1080} reveal="rise" />
    </AbsoluteFill>
  );
};

// ─── S5 · 白天的世界，是不属于你的 — the window city ───────────────────────────
const Drop: React.FC = () => {
  const f = useCurrentFrame();
  const d = CUE.drop;
  const a = LINE.L07.start;
  const nightT = prog(f, d - 1, d + 5, ease.out);
  const st: CityState = {
    day: 1 - nightT,
    blackout: prog(f, d, d + 26, ease.inOut),
    mine: nightT,
    owls: 0,
    cam: f < d ? lerp3([0, 18, 92], [0, 28, 70], prog(f, a - 10, d, ease.inOut)) : lerp3([0, 28, 70], [MINE_POS[0] + 3, MINE_POS[1] - 4, 26], prog(f, d, CUE.ledger + 10, ease.inOut)),
    look: f < d ? [0, 46, -40] : lerp3([0, 46, -40], [MINE_POS[0], MINE_POS[1] + 4, MINE_POS[2]], prog(f, d, CUE.ledger + 10, ease.inOut)),
    fov: 44,
  };
  const h = hit(f);
  const sunO = (1 - nightT) * prog(f, a - 10, a + 6);
  const txtCol = nightT > 0.5 ? C.white : C.ink;
  const ab = h * 12;
  const out = prog(f, CUE.ledger - 8, CUE.ledger + 6, ease.in);
  return (
    <AbsoluteFill style={{ opacity: 1 - out }}>
      <City3D s={st} />
      <div style={{ position: "absolute", left: SUN.x - 180, top: SUN.y - 180, width: 360, height: 360, borderRadius: "50%", background: "radial-gradient(circle, #ffffff 0%, rgba(255,255,255,0.7) 35%, rgba(255,255,255,0) 70%)", opacity: sunO }} />
      <AbsoluteFill style={{ background: "#ffffff", opacity: (1 - prog(f, d - 1, d + 1)) * prog(f, d - 4, d - 1) }} />
      <AbsoluteFill style={{ background: C.ink, opacity: (1 - prog(f, d + 1, d + 7)) * (f >= d - 1 ? 1 : 0) }} />
      {[-1, 1].map((k) => ab > 0.5 && (
        <div key={k} style={{ position: "absolute", inset: 0, transform: `translateX(${k * ab}px)`, mixBlendMode: "screen", opacity: 0.6, filter: k < 0 ? "url(#r)" : undefined }}>
          <Spoken id="L07" display={"白天的世界，\n是不属于你的。"} until={CUE.ledger} size={116} top={250} color={k < 0 ? "#ff3b3b" : "#3bd6ff"} shadow={false} />
        </div>
      ))}
      <Spoken id="L07" display={"白天的世界，\n是不属于你的。"} until={CUE.ledger} size={116} top={250} color={txtCol} shadow={nightT > 0.5}
        hl={{ 不属于你: { color: nightT > 0.5 ? C.white : C.ink, transform: `scale(${1 + h * 0.12})` } }} pulse={0.015} />
      <LightLeak amount={h * 0.5} hue="amber" x={60} y={40} />
    </AbsoluteFill>
  );
};

// ─── S6 · ledger ───────────────────────────────────────────────────────────
const Ledger: React.FC = () => {
  const f = useCurrentFrame();
  const cap = { size: 64, top: 1400, align: "center" as const, left: 0, width: 1080, font: SANS, weight: 900, reveal: "rise" as const };
  const red = { color: C.red };
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <LedgerPlates />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.9) 0%, rgba(4,6,11,0.35) 30%, rgba(4,6,11,0.35) 62%, rgba(4,6,11,0.92) 80%)" }} />
      <Dial />
      <Spoken id="L08" until={LINE.L09.start - 1} {...cap} hl={{ 算算: { color: C.amber } }} />
      <Spoken id="L09" until={LINE.L10.start - 1} {...cap} hl={{ 闹钟: red }} />
      <Spoken id="L10" until={LINE.L11.start - 1} {...cap} hl={{ 地铁: red }} />
      <Spoken id="L11" until={LINE.L12.start - 1} {...cap} hl={{ 老板: red }} />
      <Spoken id="L12" until={LINE.L13.start - 1} {...cap} hl={{ 回不完的消息: red }} />
      <Spoken id="L13" until={LINE.L14.start - 1} {...cap} hl={{ 一身的累: red }} />
      <Spoken id="L14" display={"一天二十四小时，\n真正属于你的，就剩这一点。"} until={CUE.night - 6} {...cap} size={60}
        hl={{ 这一点: { color: C.amber, textShadow: `0 0 24px ${C.amberDim}` } }} />
      <LightLeak amount={hit(f) * 0.25} hue="cold" x={50} y={50} />
    </AbsoluteFill>
  );
};

// ─── S7 · the night that is yours ────────────────────────────────────────────
const Night: React.FC = () => {
  const f = useCurrentFrame();
  const n0 = CUE.night;
  const L16 = LINE.L16;
  const ct = charTimes("L16");
  const closeAt = ct[[...L16.text].indexOf("闭")];
  const openAt = ct[[...L16.text].indexOf("明")] - 2;
  const lid = Math.min(prog(f, closeAt - 2, closeAt + 6, ease.inOut), 1 - prog(f, openAt, openAt + 6, ease.out));
  const inAlarm = f >= openAt && f < LINE.L17.start - 6;
  const defStart = LINE.L17.start - 4;
  const inDef = f >= defStart && f < LINE.L18.start - 4;
  const inMine = f >= LINE.L18.start - 4;
  const amberIn = 1 - prog(f, n0, n0 + 16);
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      {f < openAt && (
        <AbsoluteFill>
          <Plate src="p07_floor" from={n0} dur={260} grade="warm" z0={1.2} z1={1.08} ox={60} oy={55} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.8) 0%, rgba(4,6,11,0) 38%)" }} />
          <Dust n={46} seed="n1" />
          <Spoken id="L15" display={"所以你不是不困，\n你是舍不得睡。"} until={L16.start - 2} size={92} top={250}
            hl={{ 舍不得睡: { color: C.amber, textShadow: `0 0 34px ${C.amberDim}` } }} />
        </AbsoluteFill>
      )}
      {inAlarm && (
        <AbsoluteFill>
          <Plate src="p02_alarm" from={openAt} dur={110} grade="cold" z0={1.25} z1={1.15} breath={0.03} />
          <AbsoluteFill style={{ background: "rgba(4,6,11,0.35)" }} />
          <div style={{
            position: "absolute", top: 640, width: 1080, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 220,
            color: C.red, opacity: Math.floor((f - openAt) / 8) % 2 === 0 ? 1 : 0.25, letterSpacing: "0.04em",
            textShadow: "0 0 40px rgba(232,65,47,.6)",
          }}>07:00</div>
          <Spoken id="L16" display={"明天，\n又不是你的了。"} until={LINE.L17.start - 6} size={92} top={1050} align="center" left={0} width={1080}
            hl={{ 不是你的: { color: C.day } }} />
        </AbsoluteFill>
      )}
      {inDef && (
        <AbsoluteFill>
          <Plate src="p06_sofa" from={defStart} dur={120} grade="hollow" z0={1.2} z1={1.3} blur={6} />
          <AbsoluteFill style={{ background: "rgba(4,6,11,0.55)" }} />
          <Spoken id="L17" display={"心理学管这个，叫"} until={LINE.L18.start - 4} size={52} top={560} align="center" left={0} width={1080} font={SANS} weight={700} color={C.mute} />
          {(() => {
            const q = prog(f, CUE.revenge - 2, CUE.revenge + 5, ease.out);
            const q2 = prog(f, CUE.revenge + 8, CUE.revenge + 24);
            return (
              <div style={{ position: "absolute", top: 690, width: 1080, textAlign: "center" }}>
                <div style={{
                  fontFamily: SERIF, fontWeight: 900, fontSize: 150, color: C.amber, opacity: clamp(q * 2),
                  transform: `scale(${lerp(1.7, 1, q) * (1 + hit(f) * 0.05)})`, filter: q < 1 ? `blur(${(1 - q) * 12}px)` : undefined,
                  textShadow: `0 0 50px ${C.amberDim}`, letterSpacing: "0.06em",
                }}>报复性熬夜</div>
                <div style={{ fontFamily: MONO, fontSize: 28, letterSpacing: "0.12em", color: C.mute, marginTop: 18, opacity: q2 }}>
                  REVENGE BEDTIME PROCRASTINATION
                </div>
                <div style={{ width: 640 * q2, height: 2, background: C.amberDim, margin: "34px auto" }} />
                <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 40, lineHeight: 1.6, color: C.white, opacity: q2, width: 800, margin: "0 auto" }}>
                  白天无法掌控自己的人，<br />用推迟睡觉，换回一点只属于自己的时间。
                </div>
              </div>
            );
          })()}
        </AbsoluteFill>
      )}
      {inMine && (() => {
        const m0 = LINE.L18.start - 4;
        const secs = 1 * 3600 + 12 * 60 + 8 + Math.floor((f - m0) * 23);
        const hh = String(Math.floor(secs / 3600)).padStart(2, "0");
        const mm = String(Math.floor((secs % 3600) / 60)).padStart(2, "0");
        const ss = String(secs % 60).padStart(2, "0");
        const lock = prog(f, CUE.nobody - 3, CUE.nobody + 9, ease.out);
        return (
          <AbsoluteFill>
            {/* the same bed as the hook — re-graded warm: the hollow night is now yours */}
            <Plate src="p01_bed" from={m0} dur={220} grade="warm" z0={1.3} z1={1.16} oy={62} breath={0.015} />
            <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.85) 0%, rgba(4,6,11,0.1) 45%)" }} />
            <Dust n={36} seed="n2" opacity={0.5} />
            <div style={{ position: "absolute", top: 150, width: 1080, textAlign: "center" }}>
              <div style={{ fontFamily: MONO, fontSize: 26, letterSpacing: "0.32em", color: C.amber, opacity: 0.85 }}>只属于你的时间</div>
              <div style={{
                display: "inline-block", marginTop: 14, fontFamily: MONO, fontWeight: 800, fontSize: 96, color: C.amberHot,
                padding: "8px 34px", border: `4px solid rgba(255,181,74,${lock})`, borderRadius: 999,
                boxShadow: lock > 0 ? `0 0 ${40 * lock + kick(f) * 30}px rgba(255,181,74,${0.45 * lock})` : undefined,
                transform: `scale(${1 + snare(f) * 0.03})`,
              }}>{hh}:{mm}:{ss}</div>
            </div>
            <Spoken id="L18" display={"哪怕只是刷刷手机，\n发发呆，"} until={LINE.L19.start - 2} size={88} top={430} />
            <Spoken id="L19" display={"至少这几个小时，\n没有人能拿走。"} until={CUE.soft + 6} size={88} top={430}
              hl={{ 没有人能拿走: { color: C.amber, textShadow: `0 0 34px ${C.amberDim}` } }} />
          </AbsoluteFill>
        );
      })()}
      {/* eyelids */}
      {lid > 0 && (
        <>
          <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 960 * lid, background: "#000" }} />
          <div style={{ position: "absolute", left: 0, bottom: 0, width: 1080, height: 960 * lid, background: "#000" }} />
        </>
      )}
      {f < openAt + 2 && <Spoken id="L16" display={"因为一闭上眼，"} until={openAt + 2} size={92} top={250} />}
      <AbsoluteFill style={{ background: C.amber, opacity: amberIn * 0.85, mixBlendMode: "screen" }} />
      <LightLeak amount={hit(f) * 0.45 + 0.08} hue="amber" x={85} y={20} />
    </AbsoluteFill>
  );
};

// ─── S8 · you are not the only one awake ───────────────────────────────────
const Ending: React.FC = () => {
  const f = useCurrentFrame();
  const s0 = CUE.soft;
  const back = prog(f, s0, CUE.self + 40, ease.inOut);
  const st: CityState = {
    day: 0, blackout: 1, mine: 1,
    owls: prog(f, CUE.self - 4, CUE.self + 60, ease.out),
    cam: lerp3([MINE_POS[0] + 1.5, MINE_POS[1] + 1, MINE_POS[2] + 13], [8, 52, 150], back),
    look: lerp3([MINE_POS[0], MINE_POS[1], MINE_POS[2]], [0, 40, -70], back),
    fov: lerp(40, 46, back),
  };
  const inT = prog(f, s0, s0 + 14);
  const cta = CUE.cta;
  const icons = [
    { k: "like", label: "点赞", at: cta + 70 },
    { k: "follow", label: "关注", at: cta + 80 },
    { k: "comment", label: "评论", at: LINE.L22.words[3]?.s ?? cta + 10 },
  ];
  return (
    <AbsoluteFill style={{ opacity: inT }}>
      <City3D s={st} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,6,11,0.75) 0%, rgba(4,6,11,0) 35%, rgba(4,6,11,0) 55%, rgba(4,6,11,0.7) 100%)" }} />
      <Spoken id="L20" display={"所以，\n别再骂自己熬夜了。"} until={LINE.L21.start - 2} size={92} top={250} />
      <Spoken id="L21" display={"你只是，\n太想做一会儿自己。"} until={cta - 2} size={100} top={250}
        hl={{ 做一会儿自己: { color: C.amber, textShadow: `0 0 40px ${C.amberDim}` } }} />
      {f >= cta - 4 && (() => {
        const q = prog(f, cta - 4, cta + 10);
        const now = 33 + Math.floor((f - cta) / 50);
        return (
          <>
            <div style={{ position: "absolute", top: 250, width: 1080, textAlign: "center", opacity: q }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 46, color: C.white, letterSpacing: "0.12em" }}>还没睡的人</div>
              <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 168, color: C.amberHot, lineHeight: 1.15, textShadow: `0 0 ${30 + kick(f) * 40}px ${C.amberDim}` }}>
                02{Math.floor(f / 15) % 2 ? ":" : " "}{now}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.white, marginTop: 6 }}>
                评论区 <span style={{ color: C.amber }}>报个时间</span>
              </div>
            </div>
            <div style={{ position: "absolute", top: 1290, width: 1080, display: "flex", justifyContent: "center", gap: 90 }}>
              {icons.map((ic) => {
                const p = prog(f, ic.at - 3, ic.at + 6, ease.back);
                return (
                  <div key={ic.k} style={{ textAlign: "center", opacity: clamp(p * 1.5), transform: `scale(${lerp(0.3, 1, p) * (1 + kick(f) * 0.06)})` }}>
                    <Icon k={ic.k} />
                    <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.white, marginTop: 10 }}>{ic.label}</div>
                  </div>
                );
              })}
            </div>
            <div style={{
              position: "absolute", top: 1500, width: 1080, textAlign: "center", fontFamily: SERIF, fontWeight: 700, fontSize: 44,
              color: C.mute, letterSpacing: "0.3em", opacity: prog(f, cta + 95, cta + 115),
            }}>下个深夜见</div>
          </>
        );
      })()}
      <LightLeak amount={hit(f) * 0.35} hue="amber" x={50} y={45} />
      <AbsoluteFill style={{ background: "#000", opacity: prog(f, TOTAL - 18, TOTAL - 1, ease.in) }} />
    </AbsoluteFill>
  );
};

const Icon: React.FC<{ k: string }> = ({ k }) => {
  const s = 92;
  const stroke = { fill: "none", stroke: C.amber, strokeWidth: 6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" style={{ filter: `drop-shadow(0 0 14px ${C.amberDim})` }}>
      {k === "like" && <path d="M50 84 C20 62 10 46 18 30 C26 16 44 18 50 32 C56 18 74 16 82 30 C90 46 80 62 50 84 Z" fill={C.amber} />}
      {k === "follow" && <><circle cx="50" cy="50" r="38" {...stroke} /><path d="M50 32 V68 M32 50 H68" {...stroke} /></>}
      {k === "comment" && <><path d="M16 26 Q16 16 26 16 H74 Q84 16 84 26 V60 Q84 70 74 70 H46 L28 84 V70 H26 Q16 70 16 60 Z" {...stroke} /><path d="M34 43 H66" {...stroke} /></>}
    </svg>
  );
};

// ─── master ────────────────────────────────────────────────────────────────
export const Scene: React.FC<SceneProps> = ({ showAudio }) => {
  const f = useCurrentFrame();
  const groove = (f >= CUE.drop && f < CUE.left) || (f >= CUE.night && f < CUE.soft) || f >= CUE.cta ? 1 : 0.4;
  const z = 1 + kick(f) * 0.012 * groove;
  const S = (from: number, to: number, el: React.ReactNode, name: string) => (
    f >= from && f < to ? <React.Fragment key={name}>{el}</React.Fragment> : null
  );
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <FontGate />
      <AbsoluteFill style={{ transform: `scale(${z})` }}>
        {S(0, CUE.turn + 2, <Hook />, "S1 hook")}
        {S(CUE.turn, CUE.ask + 6, <Turn />, "S2 turn")}
        {S(CUE.ask - 6, CUE.simple + 2, <Ask />, "S3 ask")}
        {S(CUE.simple, LINE.L07.start + 8, <Simple />, "S4 simple")}
        {S(LINE.L07.start - 10, CUE.ledger + 8, <Drop />, "S5 drop")}
        {S(CUE.ledger - 6, CUE.night + 18, <Ledger />, "S6 ledger")}
        {S(CUE.night, CUE.soft + 16, <Night />, "S7 night")}
        {S(CUE.soft, TOTAL, <Ending />, "S8 ending")}
      </AbsoluteFill>
      <Grain opacity={0.12} />
      <Vignette strength={0.6} />
      {showAudio && <Audio src={staticFile("mix.mp3")} />}
    </AbsoluteFill>
  );
};

