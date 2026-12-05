import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, FPS, H, W } from "../theme";
import { Cam, FilmFinish, StudioRig, glowTexture, project } from "../three/Studio";
import { CR450, Train, TrainSpec } from "../three/Train";
import { Headline, HeroNumber, Kicker, Label } from "../type";

// sc04 v4 — three trains drive up a speed ruler painted on the ground.
// France and Japan stop at the 320 line; a red glass wall stands at 350;
// CR450 drives through it and stops at 400. Bird's-eye from behind, long lens.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const K = 0.2;                              // metres per km/h on the ruler
const zOf = (v: number) => (v - 300) * K;
const START = zOf(60);
const WALL = zOf(350), HIT = 8.0;

const TGV: TrainSpec = { height: 3.5, noseLen: 6.5, tipY: 1.25, bodyLen: 70, paint: "#8f9bab", band: "#1a2330" };
const SKS: TrainSpec = { height: 3.6, noseLen: 11, tipY: 0.85, bodyLen: 70, paint: "#a3aebd", band: "#1a2330" };
const HERO: TrainSpec = { ...CR450, bodyLen: 70, paint: "#c9d1db" };

const TRAINS = [
  { key: "fr", x: 5.6, spec: TGV, v: 320, t0: 1.0, t1: 2.8, name: "法国 TGV" },
  { key: "cr", x: 0, spec: HERO, v: 400, t0: 6.6, t1: 8.7, name: "CR450" },
  { key: "jp", x: -5.6, spec: SKS, v: 320, t0: 1.6, t1: 3.4, name: "日本 新干线" },
] as const;

// nose-tip position along the ruler
const tipAt = (tr: (typeof TRAINS)[number], t: number) => {
  if (tr.key !== "cr") return interpolate(t, [tr.t0, tr.t1], [START, zOf(tr.v)], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (t < HIT) return interpolate(t, [tr.t0, HIT], [START, WALL], { ...clamp, easing: Easing.in(Easing.quad) });
  return t >= tr.t1 ? zOf(400) : interpolate(t, [HIT, tr.t1], [WALL, zOf(400)], { ...clamp, easing: Easing.out(Easing.cubic) });
};
const speedAt = (tr: (typeof TRAINS)[number], t: number) => Math.max(0, 300 + tipAt(tr, t) / K);

const camAt = (t: number, shake: number): Cam => {
  const d = interpolate(t, [0, 9.2], [0, 1], { ...clamp, easing: EASE.blueprint });
  return { pos: [shake * 0.15, 50 - 2 * d, -40 + 2 * d], look: [0, 0, 11 + 1 * d], fov: 24 };
};

type Shard = { geo: THREE.BufferGeometry; c: THREE.Vector3; v: THREE.Vector3; w: THREE.Vector3 };
const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const WALL_W = 19, WALL_H = 5.2, WALL_T = 0.18;
const makeShards = (): Shard[] => {
  const out: Shard[] = [];
  const nx = 22, ny = 6;
  const pts: THREE.Vector2[][] = [];
  for (let i = 0; i <= nx; i++) {
    pts.push([]);
    for (let j = 0; j <= ny; j++) {
      const edge = i === 0 || i === nx || j === 0 || j === ny;
      pts[i].push(new THREE.Vector2(-WALL_W / 2 + (WALL_W * i) / nx + (edge ? 0 : (rnd(i * 31 + j) - 0.5) * 0.5),
        (WALL_H * j) / ny + (edge ? 0 : (rnd(i * 17 + j * 7) - 0.5) * 0.4)));
    }
  }
  let k = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const a = pts[i][j], b = pts[i + 1][j], c = pts[i + 1][j + 1], d = pts[i][j + 1];
    for (const tri of [[a, b, c], [a, c, d]]) {
      const cx = (tri[0].x + tri[1].x + tri[2].x) / 3, cy = (tri[0].y + tri[1].y + tri[2].y) / 3;
      const geo = new THREE.ExtrudeGeometry(new THREE.Shape(tri.map((p) => new THREE.Vector2(p.x - cx, p.y - cy))), { depth: WALL_T, bevelEnabled: false });
      const near = Math.exp(-Math.abs(cx) * 0.35);
      out.push({
        geo, c: new THREE.Vector3(cx, cy, WALL),
        v: new THREE.Vector3(Math.sign(cx || 1) * (1 + 5 * near) * (0.5 + rnd(k)), (1 + 4 * near) * (0.4 + rnd(k + 9)), (4 + 14 * near) * (0.5 + rnd(k + 3))),
        w: new THREE.Vector3((rnd(k + 5) - 0.5) * 8 * near, (rnd(k + 6) - 0.5) * 6 * near, (rnd(k + 7) - 0.5) * 8 * near),
      });
      k++;
    }
  }
  return out;
};

const RulerLine: React.FC<{ z: number; color: string; opacity: number }> = ({ z, color, opacity }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, z]}>
    <planeGeometry args={[22, 0.09]} />
    <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
  </mesh>
);

const World: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const shards = useMemo(makeShards, []);
  const floorFade = useMemo(() => glowTexture("rgba(255,255,255,1)", "rgba(0,0,0,1)"), []);
  const glow = useMemo(() => glowTexture("rgba(224,16,47,0.55)"), []);
  const wallIn = interpolate(t, [3.6, 4.4], [0, 1], { ...clamp, easing: EASE.data });
  const broken = t >= HIT;
  const dt = Math.max(0, t - HIT) * 0.6;
  const press = interpolate(t, [HIT - 0.6, HIT], [0, 1], clamp);
  const flash = interpolate(t, [HIT, HIT + 0.05, HIT + 0.5], [0, 1, 0], clamp);
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#A80A22", emissive: "#E0102F", emissiveIntensity: 0.25 + 0.4 * press + 1.2 * flash, toneMapped: false,
    roughness: 0.2, envMapIntensity: 0.1, specularIntensity: 0.3, transparent: true, opacity: 0.42 * wallIn, side: THREE.DoubleSide, depthWrite: false,
  });
  const ruler = interpolate(t, [0.3, 1.0], [0, 1], clamp);
  return (
    <>
      <StudioRig cam={cam} bg="#05090F" fogNear={90} fogFar={190} bloom={0.08} env={0.22} />
      <ambientLight intensity={0.08} />
      <directionalLight position={[-14, 30, -10]} intensity={0.7} color="#eef3f9" />
      <directionalLight position={[20, 14, 4]} intensity={1.1} color="#9db7da" />

      {/* ruler on the ground */}
      {[300, 320, 400].map((v) => <RulerLine key={v} z={zOf(v)} color="#c9d4e2" opacity={(v === 320 ? 0.55 : 0.3) * ruler} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, WALL]}><planeGeometry args={[22, 6]} /><meshBasicMaterial map={glow} transparent opacity={wallIn * (broken ? Math.max(0, 1 - dt) : 1)} depthWrite={false} toneMapped={false} /></mesh>

      {/* tracks */}
      {TRAINS.map((tr) => [-0.72, 0.72].map((dx) => (
        <mesh key={tr.key + dx} position={[tr.x + dx, 0.06, 0]}><boxGeometry args={[0.08, 0.12, 260]} /><meshStandardMaterial color="#2c3546" metalness={0.8} roughness={0.5} /></mesh>
      )))}

      {/* trains */}
      {TRAINS.map((tr) => <Train key={tr.key} spec={tr.spec} position={[tr.x, 0, tipAt(tr, t) - tr.spec.noseLen]} lights={tr.key === "cr" ? 0.55 : 0.3} />)}

      {/* the 350 wall */}
      {!broken && wallIn > 0 && (
        <mesh position={[0, (WALL_H / 2) * wallIn, WALL]} scale={[1, wallIn, 1]} material={glass}>
          <boxGeometry args={[WALL_W, WALL_H, WALL_T]} />
        </mesh>
      )}
      {!broken && wallIn > 0 && (
        <mesh position={[0, WALL_H * wallIn, WALL]}><boxGeometry args={[WALL_W, 0.06, WALL_T + 0.02]} /><meshBasicMaterial color="#FF3550" transparent opacity={0.9 * wallIn} toneMapped={false} /></mesh>
      )}
      {broken && shards.map((s, i) => {
        const p = s.c.clone().addScaledVector(s.v, dt).add(new THREE.Vector3(0, -9.8 * dt * dt, 0));
        if (p.y < -1) return null;
        return <mesh key={i} geometry={s.geo} material={glass} position={p} rotation={[s.w.x * dt, s.w.y * dt, s.w.z * dt]} />;
      })}
      <pointLight position={[0, 3, WALL - 2]} intensity={(press * 6 + flash * 30) * wallIn} distance={18} color="#FF2A44" />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 10]}>
        <planeGeometry args={[120, 160]} />
        <meshBasicMaterial color="#04070c" transparent opacity={0.96} alphaMap={floorFade} />
      </mesh>
    </>
  );
};

export const Sc04Ceiling: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const shake = t >= HIT && t < HIT + 2 / FPS ? (frame % 2 ? 1 : -1) : 0;
  const cam = camAt(t, shake);
  const a = (t0: number, d = 0.45) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EASE.data });
  const after = interpolate(t, [HIT, HIT + 0.6], [1, 0.4], clamp);
  const wallL = project(cam, [8.6, 5.2, WALL]);
  const ruler = (v: number) => project(cam, [-10.2, 0, zOf(v)]);

  return (
    <AbsoluteFill style={{ background: "#05090F" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 26, near: 0.5, far: 400 }} gl={{ antialias: true }}>
        <World t={t} cam={cam} />
      </ThreeCanvas>

      <div style={{ position: "absolute", left: 72, top: 236 }}>
        <Kicker text="Max operating speed · km/h" at={0.1} />
        <Headline lines={["高铁商业运营最高时速"]} at={0.3} size={60} style={{ marginTop: 18 }} />
      </div>

      {/* ruler numbers, left margin */}
      {[300, 320, 400].map((v) => {
        const p = ruler(v);
        return <div key={v} style={{ position: "absolute", left: 30, top: p.y - 14, opacity: a(0.4) * 0.8, fontFamily: F.mono, fontSize: 20, letterSpacing: "0.12em", color: C.steel }}>{v}</div>;
      })}

      {/* per-train labels at the nose */}
      {TRAINS.map((tr) => {
        const tip = project(cam, [tr.x, tr.spec.height, tipAt(tr, t) + 1.5]);
        const isCr = tr.key === "cr";
        const vis = isCr ? a(tr.t0 + 0.6, 0.3) : a(tr.t1 - 0.3) * after;
        if (isCr) {
          return (
            <div key={tr.key} style={{ position: "absolute", left: tip.x + 120, top: tip.y - 40, display: "flex", flexDirection: "column", alignItems: "flex-start", opacity: vis }}>
              <HeroNumber value={t >= tr.t1 ? 400 : speedAt(tr, t)} prev={speedAt(tr, t - 1 / FPS)} size={150} minDigits={3} color={t >= HIT ? C.white : "#DDE4EE"} />
              <div style={{ fontFamily: F.num, fontWeight: 400, fontSize: 28, letterSpacing: "0.16em", color: C.white, marginTop: 2, marginLeft: 6 }}>CR450 <span style={{ color: C.steel, fontSize: 20 }}>KM/H</span></div>
            </div>
          );
        }
        const g = project(cam, [tr.x, 0, tipAt(tr, t) + 0.6]);
        return (
          <div key={tr.key} style={{ position: "absolute", left: g.x - 110, width: 220, top: g.y - 118, textAlign: "center", opacity: vis }}>
            <div style={{ fontFamily: F.num, fontWeight: 300, fontSize: 52, color: "#DDE4EE", lineHeight: 1 }}>{tr.v}</div>
            <Label size={24} style={{ marginTop: 6 }}>{tr.name}</Label>
          </div>
        );
      })}

      {/* the wall, named once */}
      <div style={{ position: "absolute", right: 72, top: wallL.y - 120, textAlign: "right",
        opacity: a(4.0, 0.6) * (t < HIT ? 1 : Math.max(0, 1 - (t - HIT) * 2.5)) }}>
        <Kicker text="Ceiling · 350" at={4.0} marker color="#B8C4D4" style={{ justifyContent: "flex-end" }} />
        <div style={{ fontFamily: F.cn, fontWeight: 500, fontSize: 30, letterSpacing: "0.04em", color: C.signal, marginTop: 10, textShadow: "0 0 20px rgba(224,16,47,0.5)" }}>
          天花板 · 十几年卡在 300 出头
        </div>
      </div>

      {/* Japan: "can build 360" → struck → "runs 320 · FY2030" */}
      {(() => {
        const jp = TRAINS[2];
        const p = project(cam, [jp.x, 0, tipAt(jp, t) + 0.6]);
        const strike = interpolate(t, [6.2, 6.6], [0, 1], { ...clamp, easing: EASE.data });
        return (
          <div style={{ position: "absolute", left: Math.min(p.x - 160, W - 48 - 340), width: 340, top: p.y - 218, textAlign: "center", opacity: a(5.0) * after }}>
            <span style={{ position: "relative", fontFamily: F.cn, fontWeight: 400, fontSize: 26, letterSpacing: "0.06em", color: C.label }}>
              360 能造
              <span style={{ position: "absolute", left: -8, right: -8, top: "52%", height: 2, background: C.white, transformOrigin: "left", transform: `scaleX(${strike})` }} />
            </span>
            <div style={{ fontFamily: F.cn, fontWeight: 500, fontSize: 28, letterSpacing: "0.04em", color: C.white, opacity: a(6.5), marginTop: 6 }}>
              第一批只开 <span style={{ fontFamily: F.num, fontWeight: 300 }}>320</span>
              <span style={{ fontFamily: F.mono, fontSize: 18, letterSpacing: "0.2em", color: C.steel, marginLeft: 12 }}>FY2030</span>
            </div>
          </div>
        );
      })()}

      {/* bottom scrim: lets the trains run out of darkness and keeps captions legible */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 1250, bottom: 0, background: "linear-gradient(rgba(5,9,15,0), rgba(5,9,15,0.55) 45%, rgba(5,9,15,0.85))" }} />
      <div style={{ position: "absolute", inset: 0, background: "#fff", opacity: interpolate(t, [HIT, HIT + 0.03, HIT + 0.18], [0, 0.1, 0], clamp) }} />
      <FilmFinish />
    </AbsoluteFill>
  );
};
