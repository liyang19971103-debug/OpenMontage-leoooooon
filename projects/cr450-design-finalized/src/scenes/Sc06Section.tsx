import React, { useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { C, EASE, F, FPS, H, W } from "../theme";
import { Line2 } from "three/addons/lines/Line2.js";
import { LineGeometry } from "three/addons/lines/LineGeometry.js";
import { LineMaterial } from "three/addons/lines/LineMaterial.js";
import { Cam, FilmFinish, StudioRig, glowTexture, project } from "../three/Studio";
import { CR400, CR450, Train, buildTrain, roofY } from "../three/Train";
import { Headline, HeroNumber, Kicker, Label } from "../type";

// sc06 v3 — "让空气滑过去": the CR450 nose in a dark studio. The 复兴号 nose and
// roofline sit over it as a dashed ghost (shorter nose, 20 cm taller); air
// streams slide over the long nose and along the roof.
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const camAt = (t: number): Cam => {
  const d = interpolate(t, [0, 3.2], [0, 1], { ...clamp, easing: EASE.blueprint });
  const ang = (27 - 5 * d) * Math.PI / 180, R = 74 - 6 * d;
  return { pos: [Math.sin(ang) * R, 10 - 1 * d, 4 + Math.cos(ang) * R], look: [-0.6, 2.2, 1 + 1 * d], fov: 19 };
};

const pathFor = (x: number, gap: number) => {
  const pts: THREE.Vector3[] = [];
  for (let z = CR450.noseLen + 9; z >= -26; z -= 0.5) {
    const ahead = z > CR450.noseLen;
    const base = ahead ? CR450.tipY + 0.15 : roofY(CR450, z);
    const lift = ahead ? gap * (0.6 + 0.4 * Math.min(1, (z - CR450.noseLen) / 9)) : gap;
    const xs = ahead ? x * (0.5 + 0.5 * Math.min(1, (z - CR450.noseLen) / 9)) * 0.6 + x * 0.4 : x;
    pts.push(new THREE.Vector3(xs, base + lift, z));
  }
  return new THREE.CatmullRomCurve3(pts);
};

const Stream: React.FC<{ curve: THREE.CatmullRomCurve3; t: number; phase: number; speed: number; on: number }> = ({ curve, t, phase, speed, on }) => {
  const u0 = ((t * speed + phase) % 1.25) - 0.15;
  const n = 28, len = 0.16;
  const pos: number[] = [], col: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = Math.min(1, Math.max(0, u0 - len + (len * i) / (n - 1)));
    const p = curve.getPointAt(u);
    pos.push(p.x, p.y, p.z);
    const k = (i / (n - 1)) ** 1.5 * on;
    col.push(0.8 * k, 0.9 * k, 1.0 * k);
  }
  const line = useMemo(() => {
    const m = new LineMaterial({ linewidth: 2.4, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, worldUnits: false });
    m.resolution.set(W, H);
    m.toneMapped = false;
    return new Line2(new LineGeometry(), m);
  }, []);
  const g = new LineGeometry();
  g.setPositions(pos);
  g.setColors(col);
  line.geometry.dispose();
  line.geometry = g;
  line.computeLineDistances();
  return <primitive object={line} />;
};

const ghostLine = (zFrom: number) => {
  const pts: THREE.Vector3[] = [];
  for (let z = zFrom; z <= CR400.noseLen; z += 0.2) pts.push(new THREE.Vector3(0, roofY(CR400, z) + 0.01, z));
  pts.push(new THREE.Vector3(0, CR400.tipY, CR400.noseLen));
  const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts));
  l.computeLineDistances();
  return l.geometry;
};

const World: React.FC<{ t: number; cam: Cam }> = ({ t, cam }) => {
  const ghost = interpolate(t, [0.5, 1.0], [0, 1], { ...clamp, easing: EASE.blueprint });
  const air = interpolate(t, [0.2, 0.8], [0, 1], { ...clamp });
  const streams = useMemo(() => {
    const out: { curve: THREE.CatmullRomCurve3; phase: number; speed: number }[] = [];
    [-1.1, -0.55, 0, 0.55, 1.1].forEach((x, i) =>
      [0.22, 0.55, 0.95].forEach((gap, j) => out.push({ curve: pathFor(x, gap), phase: (i * 0.37 + j * 0.61) % 1, speed: 0.55 + j * 0.05 })));
    return out;
  }, []);
  const ghostGeo = useMemo(() => buildTrain(CR400), []);
  const ghostOutline = useMemo(() => {
    const pts: number[] = [];
    for (let z = -26; z <= CR400.noseLen; z += 0.2) pts.push(0, roofY(CR400, z) + 0.02, z);
    const m = new LineMaterial({ color: 0xa9c4ea, linewidth: 3, dashed: true, dashSize: 0.55, gapSize: 0.35, transparent: true, worldUnits: false });
    m.resolution.set(W, H);
    const g = new LineGeometry();
    g.setPositions(pts);
    const l = new Line2(g, m);
    l.computeLineDistances();
    return l;
  }, []);
  (ghostOutline.material as LineMaterial).opacity = ghost;
  const glow = useMemo(() => glowTexture("rgba(64,92,132,0.6)"), []);
  const floorFade = useMemo(() => glowTexture("rgba(255,255,255,1)", "rgba(0,0,0,1)"), []);
  return (
    <>
      <StudioRig cam={cam} bg="#060B13" fogNear={80} fogFar={150} bloom={0.1} env={0.45} />
      <ambientLight intensity={0.05} />
      <directionalLight position={[12, 14, 16]} intensity={1.05} color="#eef3f9" />
      <directionalLight position={[-10, 4, 6]} intensity={0.5} color="#b8c8de" />
      <directionalLight position={[8, 6, -14]} intensity={2.6} color="#8fb0dc" />
      <mesh position={[-6, 4, -24]}><planeGeometry args={[60, 34]} /><meshBasicMaterial map={glow} transparent depthWrite={false} fog={false} /></mesh>

      <Train spec={CR450} />
      {/* ghost: 复兴号 as a pale blue shell + dashed outline (shorter nose, 20 cm taller) */}
      <mesh geometry={ghostGeo}>
        <meshBasicMaterial color="#7aa0d4" transparent opacity={0.16 * ghost} depthWrite={false} toneMapped={false} />
      </mesh>
      <primitive object={ghostOutline} />
      {streams.map((s, i) => <Stream key={i} curve={s.curve} t={t} phase={s.phase} speed={s.speed} on={air} />)}

      {[-0.72, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.06, -4]}><boxGeometry args={[0.07, 0.12, 80]} /><meshStandardMaterial color="#4a5566" metalness={0.9} roughness={0.3} /></mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[70, 70]} />
        <meshPhysicalMaterial color="#03060a" roughness={0.35} envMapIntensity={0.05} transparent opacity={0.95} alphaMap={floorFade} />
      </mesh>
    </>
  );
};

export const Sc06Section: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const cam = camAt(t);
  const a = (t0: number, d = 0.4) => interpolate(t, [t0, t0 + d], [0, 1], { ...clamp, easing: EASE.data });
  // anchors on the model
  const nose = project(cam, [0, CR450.tipY + 0.6, CR450.noseLen * 0.72]);
  const roof = project(cam, [0, CR450.height, -7]);
  const ghostRoof = project(cam, [0, CR400.height, -7]);
  const dropAt = (tt: number) => (tt >= 1.6 ? 20 : interpolate(tt, [1.0, 1.6], [0, 20], { ...clamp, easing: EASE.blueprint }));
  return (
    <AbsoluteFill style={{ background: "#060B13" }}>
      <ThreeCanvas width={W} height={H} camera={{ fov: 24, near: 0.1, far: 300 }} gl={{ antialias: true }}>
        <World t={t} cam={cam} />
      </ThreeCanvas>
      <div style={{ position: "absolute", left: 72, top: 236 }}>
        <Kicker text="01 · 第一招 · Aerodynamics" at={0.05} />
        <Headline lines={["让空气滑过去"]} at={0.2} size={72} style={{ marginTop: 18 }} />
      </div>

      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <g opacity={a(0.6)} stroke={C.white} strokeWidth="1.5" fill="none">
          <circle cx={nose.x} cy={nose.y} r="5" fill={C.white} />
          <line x1={nose.x} y1={nose.y} x2={nose.x} y2={nose.y + 150} />
        </g>
        <g opacity={a(1.0)} stroke={C.white} strokeWidth="1.5" fill="none">
          <circle cx={roof.x} cy={roof.y} r="5" fill={C.white} />
          <line x1={roof.x} y1={roof.y - 6} x2={roof.x} y2={ghostRoof.y - 120} />
        </g>
      </svg>

      {/* nose label (below the nose) */}
      <div style={{ position: "absolute", left: nose.x - 20, top: nose.y + 162, opacity: a(0.6) }}>
        <div style={{ fontFamily: F.cn, fontWeight: 500, fontSize: 34, letterSpacing: "0.04em", color: C.white }}>车头更尖、更长</div>
        <Label size={24} style={{ marginTop: 4 }}>空气从车头顺着滑走</Label>
      </div>

      {/* roof: −20 cm counts as the roof is compared with the dashed 复兴号 line */}
      <div style={{ position: "absolute", left: Math.min(roof.x - 30, 1080 - 72 - 330), top: ghostRoof.y - 300, opacity: a(1.0) }}>
        <div style={{ display: "flex", alignItems: "flex-start", color: C.white }}>
          <span style={{ fontFamily: F.num, fontWeight: 200, fontSize: 140, lineHeight: 1 }}>−</span>
          <HeroNumber value={dropAt(t)} prev={dropAt(t - 1 / FPS)} size={140} unit="cm" minDigits={2} />
        </div>
        <Label size={24} style={{ marginTop: 4, marginLeft: 8, whiteSpace: "nowrap" }}>车身更矮 · 虚线为复兴号</Label>
      </div>
      <FilmFinish />
    </AbsoluteFill>
  );
};
