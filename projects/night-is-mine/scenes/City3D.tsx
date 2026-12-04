import React, { useLayoutEffect, useMemo, useRef } from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { random, useCurrentFrame } from "remotion";
import { W, H, clamp, lerp, ease, kick } from "../lib/core";

// ─── procedural city layout (deterministic) ───────────────────────────────
type Tower = { x: number; z: number; w: number; d: number; h: number };
type Win = { p: THREE.Vector3; ry: number; order: number; lateOwl: boolean; dayLit: boolean; tv: boolean; mine: boolean };

const MINE = { tower: 0, row: 15, col: 2 };

const buildCity = () => {
  const towers: Tower[] = [{ x: 0, z: -30, w: 13, d: 12, h: 74 }];
  for (let gx = -6; gx <= 6; gx++) {
    for (let gz = 0; gz < 9; gz++) {
      const x = gx * 19 + (random(`tx${gx}${gz}`) - 0.5) * 6;
      const z = -10 - gz * 22 + (random(`tz${gx}${gz}`) - 0.5) * 6;
      if (Math.abs(x) < 14 && z > -50 && z < -8) continue; // keep space for the hero tower
      if (Math.abs(x) < 10 && z > -20) continue;
      const far = gz / 8;
      towers.push({
        x, z,
        w: 8 + random(`tw${gx}${gz}`) * 7,
        d: 8 + random(`td${gx}${gz}`) * 6,
        h: 22 + random(`th${gx}${gz}`) * (50 + far * 40),
      });
    }
  }
  const wins: Win[] = [];
  towers.forEach((t, ti) => {
    const cols = Math.max(2, Math.floor(t.w / 2.4));
    const rows = Math.floor((t.h - 4) / 3.1);
    const addFace = (face: "front" | "side") => {
      const n = face === "front" ? cols : Math.max(2, Math.floor(t.d / 2.4));
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < n; c++) {
          const u = (c + 0.5) / n - 0.5;
          const y = 3 + r * 3.1 + 1.2;
          const p = face === "front"
            ? new THREE.Vector3(t.x + u * (t.w - 1.6), y, t.z + t.d / 2 + 0.06)
            : new THREE.Vector3(t.x + Math.sign(t.x || 1) * (t.w / 2 + 0.06) * -1, y, t.z + u * (t.d - 1.6));
          const key = `${ti}${face}${r}_${c}`;
          const mine = ti === MINE.tower && face === "front" && r === MINE.row && c === MINE.col;
          wins.push({
            p, ry: face === "front" ? 0 : (t.x > 0 ? -Math.PI / 2 : Math.PI / 2),
            order: random(`o${key}`),
            lateOwl: !mine && random(`l${key}`) < 0.34,
            dayLit: random(`d${key}`) < 0.55,
            tv: random(`v${key}`) < 0.025,
            mine,
          });
        }
      }
    };
    addFace("front");
    if (Math.abs(t.x) > 6) addFace("side");
  });
  return { towers, wins };
};

const glowTexture = () => {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.25, "rgba(255,255,255,0.35)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  return t;
};

export type CityState = {
  day: number;          // 1 = day, 0 = night
  blackout: number;     // 0..1 wave of windows switching off
  mine: number;         // your window intensity
  owls: number;         // 0..1 stagger of other late-night windows turning amber
  cam: [number, number, number];
  look: [number, number, number];
  fov?: number;
};

const AMBER = new THREE.Color("#FFB54A");
const AMBER_HOT = new THREE.Color("#FFE2B0");
const DARK = new THREE.Color("#070A12");
const DAYWIN = new THREE.Color("#C9D3DC");
const DAYLIT = new THREE.Color("#F2F7FF");
const TV = new THREE.Color("#5C7DBA");

const Scene: React.FC<{ s: CityState }> = ({ s }) => {
  const f = useCurrentFrame();
  const { camera, scene } = useThree();
  const city = useMemo(buildCity, []);
  const winRef = useRef<THREE.InstancedMesh>(null);
  const glowRef = useRef<THREE.InstancedMesh>(null);
  const towerRef = useRef<THREE.InstancedMesh>(null);
  const tex = useMemo(glowTexture, []);
  const stars = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pts: number[] = [];
    for (let i = 0; i < 500; i++) {
      pts.push((random(`sx${i}`) - 0.5) * 900, 120 + random(`sy${i}`) * 400, -320 - random(`sz${i}`) * 60);
    }
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  const tmp = useMemo(() => new THREE.Object3D(), []);
  const col = useMemo(() => new THREE.Color(), []);

  useLayoutEffect(() => {
    const wm = winRef.current!, gm = glowRef.current!, tm = towerRef.current!;
    // towers
    city.towers.forEach((t, i) => {
      tmp.position.set(t.x, t.h / 2, t.z);
      tmp.rotation.set(0, 0, 0);
      tmp.scale.set(t.w, t.h, t.d);
      tmp.updateMatrix();
      tm.setMatrixAt(i, tmp.matrix);
    });
    tm.instanceMatrix.needsUpdate = true;
    // windows
    const flick = 1 + kick(f) * 0.25;
    city.wins.forEach((w, i) => {
      tmp.position.copy(w.p);
      tmp.rotation.set(0, w.ry, 0);
      tmp.scale.set(1, 1, 1);
      tmp.updateMatrix();
      wm.setMatrixAt(i, tmp.matrix);
      // colour
      const off = clamp((s.blackout - w.order * 0.85) / 0.15); // wave
      const dayC = w.dayLit ? DAYLIT : DAYWIN;
      let glow = 0;
      if (w.mine) {
        col.copy(dayC).lerp(AMBER, clamp(s.mine)).lerp(DARK, (1 - s.mine) * off);
        glow = s.mine * flick;
      } else {
        col.copy(dayC).lerp(w.tv ? TV : DARK, Math.max(off, 1 - s.day));
        const owl = w.lateOwl ? clamp((s.owls - w.order * 0.8) / 0.2) : 0;
        if (owl > 0) {
          col.lerp(AMBER, owl);
          glow = owl * 0.55;
        }
      }
      wm.setColorAt(i, col);
      // glow halo sprite
      tmp.position.copy(w.p).add(new THREE.Vector3(0, 0, 0.3));
      const sc = glow > 0 ? (w.mine ? 9 + 4 * glow : 5.5) : 0.0001;
      tmp.scale.set(sc, sc, sc);
      tmp.updateMatrix();
      gm.setMatrixAt(i, tmp.matrix);
      gm.setColorAt(i, col.copy(w.mine ? AMBER_HOT : AMBER).multiplyScalar(glow * (w.mine ? 0.9 : 0.5)));
    });
    wm.instanceMatrix.needsUpdate = true;
    if (wm.instanceColor) wm.instanceColor.needsUpdate = true;
    gm.instanceMatrix.needsUpdate = true;
    if (gm.instanceColor) gm.instanceColor.needsUpdate = true;

    // sky + fog
    const sky = new THREE.Color("#060A15").lerp(new THREE.Color("#DCE3EA"), s.day);
    scene.background = sky;
    scene.fog = new THREE.Fog(sky, 60, 260 + (1 - s.day) * 80);
    // camera
    camera.position.set(...s.cam);
    camera.lookAt(new THREE.Vector3(...s.look));
    (camera as THREE.PerspectiveCamera).fov = s.fov ?? 42;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });

  const towerCol = new THREE.Color("#121B2E").lerp(new THREE.Color("#A9B2BC"), s.day);
  return (
    <>
      <ambientLight intensity={0.35 + s.day * 0.9} />
      <directionalLight position={[60, 120, 80]} intensity={0.25 + s.day * 1.4} color={s.day > 0.5 ? "#ffffff" : "#6d86c4"} />
      <instancedMesh ref={towerRef} args={[undefined, undefined, city.towers.length]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshLambertMaterial color={towerCol} />
      </instancedMesh>
      <instancedMesh ref={winRef} args={[undefined, undefined, city.wins.length]}>
        <planeGeometry args={[1.25, 1.75]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
      <instancedMesh ref={glowRef} args={[undefined, undefined, city.wins.length]}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={tex} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </instancedMesh>
      <points geometry={stars}>
        <pointsMaterial size={1.6} color="#cfd8ff" transparent opacity={(1 - s.day) * 0.7} sizeAttenuation={false} />
      </points>
      {/* ground */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -100]}>
        <planeGeometry args={[800, 600]} />
        <meshLambertMaterial color={towerCol} />
      </mesh>
    </>
  );
};

export const City3D: React.FC<{ s: CityState }> = ({ s }) => (
  <div style={{ position: "absolute", inset: 0 }}>
    <ThreeCanvas width={W} height={H} camera={{ fov: 42, near: 0.5, far: 1200, position: s.cam }} gl={{ antialias: true }}>
      <Scene s={s} />
    </ThreeCanvas>
    {/* night haze: sodium glow on the horizon + cold sky falloff */}
    <div style={{
      position: "absolute", inset: 0, mixBlendMode: "screen", opacity: 1 - s.day,
      background: "linear-gradient(0deg, rgba(255,140,60,0.16) 0%, rgba(255,140,60,0.05) 30%, rgba(60,90,170,0.0) 55%, rgba(60,90,170,0.18) 100%)",
    }} />
  </div>
);

export const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t),
];
export const camEase = ease.inOut;
/** World position of your window (for framing). */
export const MINE_POS: [number, number, number] = (() => {
  const t = { x: 0, z: -30, w: 13, d: 12 };
  const cols = Math.floor(t.w / 2.4);
  const u = (MINE.col + 0.5) / cols - 0.5;
  return [t.x + u * (t.w - 1.6), 3 + MINE.row * 3.1 + 1.2, t.z + t.d / 2];
})();
