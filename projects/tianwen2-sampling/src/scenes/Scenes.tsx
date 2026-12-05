import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, OffthreadVideo, staticFile, interpolate } from "remotion";
import { Space3D } from "../Space";
import { Stars } from "../Stars";
import { project, PCam } from "../three/Rig";
import { HO3, HO3_SCALE, surfaceY } from "../three/rock";
import { Ho3, Moon, Earth, Astronaut, Burst, useSec } from "../three/Bodies";
import { Probe, ARM_REACH } from "../three/Probe";
import { Callout, Reticle } from "../UI";
import { Framed, SkyPhoto } from "../Media";
import { M, SC, ramp, lerp, EIO, cueStart } from "../lib";
import { C, FONT_CN, FONT_MONO, W, H } from "../theme";

const local = (abs: number, scene: readonly [number, number]) => abs - scene[0];
const pop = (t: number, at: number, dur = 0.18) => ramp(t, at, at + dur);

const Fade: React.FC<{ o: number; children: React.ReactNode; dx?: number; dy?: number }> = ({ o, children, dx = 0, dy = 0 }) => (
  <div style={{ position: "absolute", inset: 0, opacity: o, transform: `translate(${(1 - o) * dx}px, ${(1 - o) * dy}px)` }}>{children}</div>
);

const Readout: React.FC<{ x: number; y: number; k: string; v: string; sub?: string; align?: "left" | "right"; accent?: boolean }> = ({ x, y, k, v, sub, align = "right", accent }) => (
  <div style={{ position: "absolute", top: y, ...(align === "right" ? { right: W - x } : { left: x }), textAlign: align }}>
    <div style={{ fontFamily: FONT_CN, fontWeight: 700, fontSize: 28, color: C.textDim, letterSpacing: "0.08em" }}>{k}</div>
    <div style={{ fontFamily: FONT_MONO, fontWeight: 300, fontSize: 64, color: accent ? C.accent : C.text, lineHeight: 1.1 }}>{v}</div>
    {sub && <div style={{ fontFamily: FONT_MONO, fontSize: 22, color: C.textDim, marginTop: 4 }}>{sub}</div>}
  </div>
);

// ───────────────────────── S1 · true-scale line-up of three real photos
export const S1Lineup: React.FC = () => {
  const t = useSec();
  const k = ramp(t, 0, 1.15, 2.4, 1);
  const e = (2.4 - k) / 1.4;
  const piv = { x: 610, y: 610 };
  const ps = { x: lerp(540, piv.x, e), y: lerp(820, piv.y, e) };
  const at = (x: number, y: number) => ({ x: ps.x + (x - piv.x) * k, y: ps.y + (y - piv.y) * k });
  // 0.64 px per metre; widths include each crop's margin
  const ry = at(610, 610), bn = at(330, 1090), ho = at(790, 1150);
  const lock = local(M.ho3Lock, SC.S1);
  const rs = ramp(t, lock, lock + 0.25, 280, 92);
  return (
    <AbsoluteFill>
      <Stars seed={3} />
      <SkyPhoto src="img/ryugu.png" cx={ry.x} cy={ry.y} w={610 * k} rot={-4} />
      <SkyPhoto src="img/bennu.png" cx={bn.x} cy={bn.y} w={332 * k} rot={6} />
      <SkyPhoto src="img/ho3_262m.png" cx={ho.x} cy={ho.y} w={21 * k} />
      <Fade o={ramp(t, 0.75, 1.1)} dy={8}>
        <Callout anchor={{ x: 330, y: 540 }} at={{ x: 64, y: 330 }} title="龙宫 · 日本" value="900 m" sub="实拍 · JAXA" rule={{ dy: 140, len: 190 }} />
        <Callout anchor={{ x: 480, y: 1040 }} at={{ x: 540, y: 950 }} title="贝努 · 美国" value="500 m" sub="实拍 · NASA" />
      </Fade>
      {t >= lock && (
        <Fade o={ramp(t, lock, lock + 0.2)}>
          <Reticle x={ho.x} y={ho.y} size={rs} />
          <Callout anchor={{ x: ho.x - 24, y: ho.y + 26 }} at={{ x: 470, y: 1206 }} accent title="天问二号 · 2016HO3" value="≈30 m" rule={{ dy: -14, len: 270 }} />
        </Fade>
      )}
    </AbsoluteFill>
  );
};

// ───────────────────────── S2 · real rotation clip + three slammed readouts
export const S2Spin: React.FC = () => {
  const t = useSec();
  const b = [M.r1, M.r2, M.r3].map((m) => local(m, SC.S2));
  const items = [
    { k: "几乎零重力", v: "≈2 cm/s", s: "逃逸速度 · 估算" },
    { k: "不到半小时转一圈", v: "≈28 min", s: "自转周期" },
    { k: "地面来不及遥控", v: "≈4–5 min", s: "信号往返" },
  ];
  return (
    <AbsoluteFill>
      <Stars seed={21} />
      <div style={{ position: "absolute", left: 130, top: 470, width: 820, height: 820, mixBlendMode: "screen",
        WebkitMaskImage: "radial-gradient(circle at 50% 50%, #000 55%, transparent 72%)", maskImage: "radial-gradient(circle at 50% 50%, #000 55%, transparent 72%)" }}>
        <OffthreadVideo src={staticFile("fx/a2_spin.mp4")} muted style={{ width: "100%", height: "100%" }} />
      </div>
      <div style={{ position: "absolute", right: 64, top: 300, fontFamily: FONT_MONO, fontSize: 20, color: C.textDim, textAlign: "right" }}>实拍 · 国家航天局 / 新华社</div>
      {items.map((it, i) => (
        <Fade key={i} o={pop(t, b[i], 0.12)} dx={-40}>
          <Callout anchor={{ x: 600, y: 300 + i * 175 + 150 }} at={{ x: 80, y: 300 + i * 175 }} index={`0${i + 1}`} title={it.k} value={it.v} sub={it.s} titleSize={40} rule={{ dy: 150, len: 520 }} />
        </Fade>
      ))}
    </AbsoluteFill>
  );
};

// ───────────────────────── S3a · gravity: one step and you float away
export const S3aStep: React.FC = () => {
  const t = useSec();
  const geo = useMemo(() => HO3(), []);
  const top = useMemo(() => surfaceY(geo, 0, 0, HO3_SCALE, 1.2), [geo]);
  const ts = local(M.step, SC.S3a);
  const dt = Math.max(0, t - ts);
  const riseAt = (x: number) => 1.9 * Math.pow(x, 1.6);
  const rise = riseAt(dt);
  const a = [0.35 * dt, top + 0.02 + rise, -0.2 * dt] as [number, number, number];
  const cam: PCam = { pos: [5.5 + 0.8 * dt, top + 2.0 + rise * 0.45, 11 + 2.2 * dt], look: [0.2 * dt, top + 1.3 + rise * 0.9, 0], fov: 46 };
  const trail = Array.from({ length: 12 }, (_, i) => dt - i * 0.15).filter((x) => x > 0.05);
  return (
    <AbsoluteFill>
      <Space3D cam={cam} sun={[40, 25, 30]} sunI={3.2} bloom={0.12} stars={{ seed: 31 }}>
        <Ho3 />
        <Astronaut position={a} rotation={[-0.2 * dt, -0.5 + 0.15 * dt, 0.12 * dt]} step={ramp(t, ts, ts + 0.5)} />
        {trail.map((x, i) => (
          <mesh key={i} position={[0.35 * x, top + 1.1 + riseAt(x), -0.2 * x]}>
            <sphereGeometry args={[0.04, 8, 8]} /><meshBasicMaterial color={C.accent} transparent opacity={0.7 - i * 0.06} toneMapped={false} />
          </mesh>
        ))}
      </Space3D>
      <Fade o={ramp(t, ts + 0.2, ts + 0.45)} dy={10}>
        <Readout x={1016} y={300} k="你走路" v="1.4 m/s" />
        <Readout x={1016} y={470} k="逃逸速度" v="0.02 m/s" sub="估算" accent />
      </Fade>
    </AbsoluteFill>
  );
};

// ───────────────────────── S3b · touch-and-go
export const S3bTouch: React.FC = () => {
  const t = useSec();
  const geo = useMemo(() => HO3(), []);
  const top = useMemo(() => surfaceY(geo, 0.9, 0.3, HO3_SCALE, 1.2), [geo]);
  const tc = local(M.touch1, SC.S3b);
  const yc = top + ARM_REACH + 0.28;
  const y = t < tc ? lerp(yc + 9, yc, EIO(Math.min(1, t / tc))) : yc + 4 * Math.pow(t - tc, 1.2);
  const glow = 1 + 4 * Math.exp(-Math.max(0, t - tc) * 5) * (t >= tc ? 1 : 0);
  const cam: PCam = { pos: [15, top + 3.5, 22], look: [0.6, top + 4.8, 0], fov: 50 };
  return (
    <Space3D cam={cam} shadows sun={[-30, 60, 25]} stars={{ seed: 12 }}>
      <Ho3 shadows />
      <Probe position={[0, y, 0]} glow={glow} />
      {t >= tc && <Burst origin={[0.9, top + 0.1, 0.3]} normal={[0, 1, 0]} t={t - tc} n={420} speed={2.6} size={0.06} />}
    </Space3D>
  );
};

// ───────────────────────── S4 · the tease: a crescent moon in the dark
export const S4Moon: React.FC = () => {
  const t = useSec();
  const cam: PCam = { pos: [0, -6, 135 - 8 * t], look: [0, -6, 0], fov: 34 };
  return (
    <Space3D cam={cam} sun={[70, 12, -8]} sunI={4.2} stars={{ seed: 44, count: 300 }} bloom={0.2}>
      <Moon scale={18} rotation={[0.2, 0.6 + 0.02 * t, 0]} />
    </Space3D>
  );
};

// ───────────────────────── S5 · the landing spot runs away under you
export const S5Spin: React.FC = () => {
  const t = useSec();
  const geo = useMemo(() => HO3(), []);
  const mk = useMemo(() => ({ x: 7, z: 2.5, y: surfaceY(geo, 7, 2.5, HO3_SCALE, 1.0) + 0.15 }), [geo]);
  const th = 0.3 * t;
  const cam: PCam = { pos: [0, 85, 0.01], look: [0, 0, 0], fov: 40, up: [0, 0, -1] };
  const rot = (x: number, z: number, a: number) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];
  const [mx, mz] = rot(mk.x, mk.z, th);
  const aim = project(cam, [mk.x, mk.y, mk.z]);
  const now = project(cam, [mx, mk.y, mz]);
  return (
    <AbsoluteFill>
      <Space3D cam={cam} sun={[40, 70, 30]} stars={{ seed: 55 }}>
        <group rotation={[0, th, 0]}>
          <Ho3 />
          <mesh position={[mk.x, mk.y, mk.z]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.9, 1.15, 48]} /><meshBasicMaterial color={C.accent} toneMapped={false} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </Space3D>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <circle cx={aim.x} cy={aim.y} r={34} fill="none" stroke={C.text} strokeWidth={1.6} strokeDasharray="5 6" />
        <line x1={aim.x - 50} y1={aim.y} x2={aim.x + 50} y2={aim.y} stroke={C.hair} />
        <line x1={aim.x} y1={aim.y - 50} x2={aim.x} y2={aim.y + 50} stroke={C.hair} />
        <path d={`M ${aim.x} ${aim.y} L ${now.x} ${now.y}`} stroke={C.accent} strokeWidth={1.4} strokeDasharray="3 5" opacity={ramp(t, 0.6, 1.2)} />
      </svg>
      <div style={{ position: "absolute", left: aim.x + 44, top: aim.y - 64, fontFamily: FONT_CN, fontSize: 26, color: C.text }}>瞄准点</div>
      <div style={{ position: "absolute", left: now.x + 30, top: now.y + 16, fontFamily: FONT_CN, fontWeight: 700, fontSize: 26, color: C.accent }}>落点</div>
      <Readout x={1016} y={300} k="自转一圈" v="≈28 min" />
    </AbsoluteFill>
  );
};

// ───────────────────────── S6 · round-trip signal delay
export const S6Signal: React.FC = () => {
  const t = useSec();
  const cam: PCam = { pos: [0, -4, 150], look: [0, -4, 0], fov: 40 };
  const E: [number, number, number] = [0, 22, 0], R: [number, number, number] = [0, -34, 0];
  const pe = project(cam, E), pr = project(cam, R);
  const p0 = pe.y + 150, p1 = pr.y - 26;
  const down = ramp(t, 0.3, 1.9, 0, 1, EIO), up = ramp(t, 1.9, 3.5, 0, 1, EIO);
  const py = t < 1.9 ? lerp(p0, p1, down) : lerp(p1, p0, up);
  return (
    <AbsoluteFill>
      <Space3D cam={cam} sun={[80, 20, 60]} bloom={0.15} stars={{ seed: 66 }}>
        <Earth position={E} radius={11} spin={0.05 * t} />
        <Ho3 position={R} scale={0.9} rotation={[0.3, t * 0.6, 0.1]} />
      </Space3D>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={pe.x} y1={p0} x2={pe.x} y2={p1} stroke={C.hair} strokeWidth={1.4} strokeDasharray="4 8" />
        {t > 0.3 && t < 3.6 && <>
          <circle cx={pe.x} cy={py} r={9} fill={C.accent} style={{ filter: `drop-shadow(0 0 10px ${C.accent})` }} />
          <line x1={pe.x} y1={t < 1.9 ? p0 : p1} x2={pe.x} y2={py} stroke={C.accent} strokeWidth={2} opacity={0.6} />
        </>}
      </svg>
      <div style={{ position: "absolute", left: pe.x + 230, top: pe.y - 16, fontFamily: FONT_CN, fontSize: 26, color: C.textDim }}>地球</div>
      <div style={{ position: "absolute", left: pr.x + 40, top: pr.y - 18, fontFamily: FONT_CN, fontSize: 26, color: C.textDim }}>2016HO3</div>
      <Fade o={ramp(t, 0.5, 0.8)}><Readout x={pe.x + 50} y={(p0 + p1) / 2 - 60} k="信号往返" v="≈4–5 min" align="left" accent /></Fade>
    </AbsoluteFill>
  );
};

// ───────────────────────── S7 · co-rotating hover at 30 m, then the descent
export const S7Sync: React.FC = () => {
  const t = useSec();
  const geo = useMemo(() => HO3(), []);
  const top = useMemo(() => surfaceY(geo, 0.9, 0.3, HO3_SCALE, 1.2), [geo]);
  const td = local(M.descend, SC.S7);
  const alt = 30 - (t > td ? 1.8 * (t - td) : 0);
  const head = top + alt;
  const py = head + ARM_REACH + 0.28;
  const cam: PCam = { pos: [9, top + 50, 50], look: [0, top + 20, 0], fov: 50 };
  const ph = project(cam, [0.9, head, 0.3]), pg = project(cam, [0.9, top, 0.3]);
  const ticks = Array.from({ length: 7 }, (_, i) => i / 6);
  return (
    <AbsoluteFill>
      <Space3D cam={cam} shadows sun={[-40, 80, 30]} bloom={0.55} stars={{ seed: 9, count: 380, trail: 0.03 + 0.012 * t, cx: W * 0.62, cy: -260, squash: 0.55 }}>
        <Ho3 shadows />
        <Probe position={[0, py, 0]} />
      </Space3D>
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={ph.x} y1={ph.y + 10} x2={pg.x} y2={pg.y} stroke={C.accent} strokeWidth={1.6} strokeDasharray="6 8" />
        {ticks.map((k) => { const y = lerp(ph.y + 10, pg.y, k); return <line key={k} x1={ph.x - 10} y1={y} x2={ph.x + 10} y2={y} stroke={C.accent} strokeWidth={1.4} opacity={0.8} />; })}
        <circle cx={pg.x} cy={pg.y} r={5} fill="none" stroke={C.accent} strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", left: ph.x + 34, top: (ph.y + pg.y) / 2 - 40, fontFamily: FONT_MONO, color: C.accent }}>
        <div style={{ fontSize: 22, letterSpacing: "0.12em", opacity: 0.85 }}>ALT</div>
        <div style={{ fontSize: 60, fontWeight: 300, lineHeight: 1 }}>{alt.toFixed(1)}<span style={{ fontSize: 30 }}> m</span></div>
      </div>
      <div style={{ position: "absolute", right: 64, top: 300, textAlign: "right", fontFamily: FONT_MONO, color: C.text, fontSize: 24, lineHeight: 1.9, letterSpacing: "0.06em" }}>
        {[["相对转速", "0.00 °/s"], ["姿态", "已匹配"], ["导航", "自主"]].map(([k, v], i) => (
          <div key={k} style={{ opacity: ramp(t, 0.3 + i * 0.5, 0.5 + i * 0.5), display: "flex", gap: 24, justifyContent: "flex-end" }}>
            <span style={{ fontFamily: FONT_CN, color: C.textDim }}>{k}</span><span>{v}</span>
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, color: C.accent, opacity: ramp(t, 3.0, 3.2) }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: C.accent, boxShadow: `0 0 12px ${C.accent}` }} />
          <span style={{ fontWeight: 500 }}>{t > td ? "DESCENT" : "SYNC LOCK"}</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S8 · the real touchdown (CNSA monitoring camera)
export const S8Footage: React.FC = () => {
  const t = useSec();
  const tc = local(M.touchdown, SC.S8), tl = local(M.liftoff, SC.S8);
  const glow = t >= tc ? Math.exp(-(t - tc) * 2.5) : 0;
  const status = t < tc ? ["接近中", C.text] : t < tl ? ["触地 · 激励采样", C.accent] : ["复飞", C.text];
  return (
    <AbsoluteFill>
      <Stars seed={81} count={200} />
      <Framed src="fx/a1_cut.mp4" video x={60} y={440} w={960} h={853} tag="实拍 · 采样监视相机" credit="国家航天局 / 新华社" accent={glow} />
      <div style={{ position: "absolute", right: 60, top: 394, fontFamily: FONT_CN, fontWeight: 700, fontSize: 26, color: status[1], letterSpacing: "0.08em" }}>{status[0]}</div>
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: t >= tc ? 0.5 * Math.exp(-(t - tc) * 14) : 0 }} />
    </AbsoluteFill>
  );
};

// ───────────────────────── S9a · "why this one?" — real 262 m photo
export const S9aWhy: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      <Stars seed={91} />
      <SkyPhoto src="img/ho3_262m.png" cx={540} cy={860} w={760 * (1 + 0.025 * t)} rot={-2 + 1.2 * t} />
      <Fade o={ramp(t, 0.2, 0.5)}>
        <div style={{ position: "absolute", left: 64, top: 300, fontFamily: FONT_CN, fontWeight: 700, fontSize: 26, color: C.text, letterSpacing: "0.08em" }}>实拍 · 2016HO3</div>
        <div style={{ position: "absolute", left: 64, top: 340, fontFamily: FONT_MONO, fontSize: 22, color: C.textDim }}>距离 262 m · 2026.11.20 · 国家航天局 / 新华社</div>
      </Fade>
    </AbsoluteFill>
  );
};

// ───────────────────────── S9b · a chip knocked off the Moon
export const S9bImpact: React.FC = () => {
  const t = useSec();
  const n: [number, number, number] = useMemo(() => { const v = new THREE.Vector3(-0.45, 0.35, 0.82).normalize(); return [v.x, v.y, v.z]; }, []);
  const P: [number, number, number] = [n[0] * 18, n[1] * 18, n[2] * 18];
  const ti = 0.35, dt = Math.max(0, t - ti);
  const frag: [number, number, number] = [P[0] + n[0] * 9 * dt + 2 * dt, P[1] + n[1] * 9 * dt, P[2] + n[2] * 9 * dt];
  const cam: PCam = { pos: [-12, 9, 52], look: [-4, 3, 0], fov: 42 };
  const flash = t >= ti ? Math.exp(-dt * 4) : 0;
  return (
    <AbsoluteFill>
      <Space3D cam={cam} sun={[70, 20, 20]} sunI={4} stars={{ seed: 92 }} bloom={0.9}>
        <Moon scale={18} rotation={[0.1, 2.2, 0]} />
        {t >= ti && <>
          <mesh position={P} scale={0.6 + dt * 5}><sphereGeometry args={[1, 24, 24]} /><meshBasicMaterial color={new THREE.Color("#ffd2a8").multiplyScalar(3 * flash)} transparent opacity={flash} toneMapped={false} /></mesh>
          <Burst origin={P} normal={n} t={dt} n={600} speed={7} size={0.14} color="#d8d0c4" spread={0.7} />
          <Ho3 position={frag} scale={0.55} rotation={[dt * 1.3, dt * 2.1, 0.4]} />
        </>}
      </Space3D>
      <Fade o={ramp(t, 1.4, 1.8)}><div style={{ position: "absolute", left: 64, top: 300, fontFamily: FONT_MONO, fontSize: 22, color: C.textDim }}>示意 · 月球起源为科学假说</div></Fade>
    </AbsoluteFill>
  );
};

// ───────────────────────── S9c · quasi-satellite loop around Earth (Earth-following frame)
export const S9cOrbit: React.FC = () => {
  const t = useSec();
  const cx = 540, cy = 880, rx = 330, ry = 200, tilt = -12;
  const draw = ramp(t, 0, 1.2, 0, 1, EIO);
  const a = -2.2 + 1.3 * t;
  const pt = (ang: number) => {
    const x = rx * Math.cos(ang), y = ry * Math.sin(ang), r = (tilt * Math.PI) / 180;
    return { x: cx + 50 + x * Math.cos(r) - y * Math.sin(r), y: cy + x * Math.sin(r) + y * Math.cos(r) };
  };
  const path = Array.from({ length: 181 }, (_, i) => pt((i / 180) * Math.PI * 2)).map((p, i) => `${i ? "L" : "M"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const d = pt(a);
  const trail = Array.from({ length: 60 }, (_, i) => pt(a - i * 0.025));
  // Earth's own orbit around the Sun: a huge, faint arc through Earth with a direction arrow
  const R = 2400, ocx = cx, ocy = cy + R;
  const arc = (a0: number, a1: number) => `M ${ocx + R * Math.sin(a0)} ${ocy - R * Math.cos(a0)} A ${R} ${R} 0 0 1 ${ocx + R * Math.sin(a1)} ${ocy - R * Math.cos(a1)}`;
  const tip = { x: ocx + R * Math.sin(0.2), y: ocy - R * Math.cos(0.2) };
  return (
    <AbsoluteFill>
      <Stars seed={93} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="earthg" cx="35%" cy="35%"><stop offset="0%" stopColor="#8fc0ff" /><stop offset="100%" stopColor="#0f2a50" /></radialGradient>
          <radialGradient id="earthglow"><stop offset="0%" stopColor="rgba(110,170,255,0.35)" /><stop offset="100%" stopColor="rgba(110,170,255,0)" /></radialGradient>
        </defs>
        <path d={arc(-0.24, 0.2)} fill="none" stroke="rgba(242,240,236,0.16)" strokeWidth={1.4} opacity={ramp(t, 0.2, 0.8)} />
        <path d={`M ${tip.x - 18} ${tip.y - 10} L ${tip.x} ${tip.y} L ${tip.x - 16} ${tip.y + 12}`} fill="none" stroke="rgba(242,240,236,0.4)" strokeWidth={1.6} opacity={ramp(t, 0.5, 0.9)} />
        <path d={path} fill="none" stroke="rgba(242,240,236,0.55)" strokeWidth={1.6} strokeDasharray="6 8" opacity={draw} />
        <circle cx={cx} cy={cy} r={70} fill="url(#earthglow)" />
        <circle cx={cx} cy={cy} r={7.5} fill="none" stroke="rgba(242,240,236,0.45)" strokeWidth={1} strokeDasharray="2 3" />
        <circle cx={cx} cy={cy} r={4} fill="url(#earthg)" />
        {trail.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={6.5 - i * 0.09} fill={C.accent} opacity={(1 - i / 60) * 0.55} />)}
        <circle cx={d.x} cy={d.y} r={10} fill={C.accent} style={{ filter: `drop-shadow(0 0 12px ${C.accent})` }} />
      </svg>
      <div style={{ position: "absolute", left: cx - 120, top: cy + 26, width: 240, textAlign: "center", fontFamily: FONT_CN, fontSize: 26, color: C.text }}>地球</div>
      <div style={{ position: "absolute", left: cx - 120, top: cy + 62, width: 240, textAlign: "center", fontFamily: FONT_MONO, fontSize: 19, color: C.textDim }}>虚线小圈 = 月球轨道（同比例）</div>
      <div style={{ position: "absolute", left: tip.x - 300, top: tip.y - 52, width: 290, textAlign: "right", fontFamily: FONT_CN, fontSize: 22, color: C.textDim, opacity: ramp(t, 0.5, 0.9) }}>地球绕太阳的方向</div>
      <div style={{ position: "absolute", left: d.x + 22, top: d.y - 52, fontFamily: FONT_CN, fontWeight: 700, fontSize: 26, color: C.accent }}>2016HO3 · 准卫星</div>
      <div style={{ position: "absolute", left: 64, top: 300, fontFamily: FONT_MONO, fontSize: 22, color: C.textDim, lineHeight: 1.6 }}>
        <div>距地 1400万–4000万 km</div><div>示意 · 跟着地球看：一年绕一圈</div>
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── S10a · heading home (real photo: probe + flag + asteroid)
export const S10aHome: React.FC = () => {
  const t = useSec();
  return (
    <AbsoluteFill>
      <Stars seed={101} count={200} />
      <Framed src="img/probe_flag.png" x={90} y={440} w={900} h={900} zoom={1 + 0.03 * t} focus={[0.45, 0.75]} tag="实拍 · 天问二号与 2016HO3" credit="国家航天局 / 新华社" />
    </AbsoluteFill>
  );
};

// ───────────────────────── S10b · the question
export const S10bAsk: React.FC = () => {
  const t = useSec();
  const ta = cueStart("你觉得是不是") - SC.S10b[0];
  return (
    <AbsoluteFill>
      <Stars seed={102} />
      <SkyPhoto src="img/ho3_262m.png" cx={540} cy={820} w={700 + 18 * t} rot={1 - 0.6 * t} />
      <Fade o={ramp(t, ta, ta + 0.3)} dy={20}>
        <div style={{ position: "absolute", right: 90, top: 380, fontFamily: FONT_MONO, fontWeight: 300, fontSize: 300, color: C.accent, lineHeight: 1, textShadow: `0 0 40px ${C.accentSoft}` }}>?</div>
      </Fade>
    </AbsoluteFill>
  );
};

export const ALL = { S1Lineup, S2Spin, S3aStep, S3bTouch, S4Moon, S5Spin, S6Signal, S7Sync, S8Footage, S9aWhy, S9bImpact, S9cOrbit, S10aHome, S10bAsk };
export { interpolate };
