import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame, interpolate, Easing } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig } from "../three/Rig";
import { buildRock } from "../three/rock";
import { Stars } from "../Stars";
import { Subtitle, Hi, TopTag, Callout, Reticle, FilmFinish } from "../UI";
import { W, H } from "../theme";
import { ensureFonts } from "../fonts";

// Honest-scale line-up: orthographic, 1 m = PX px. Ryugu ≈ 900 m, Bennu ≈ 500 m, 2016HO3 ≈ 30 m.
const toWorld = (px: number, py: number, s: number) => [(px - W / 2) / s, (H / 2 - py) / s] as const;

export const F1Opening: React.FC = () => {
  ensureFonts("美日采的小行星几百米，天问二号这块才三十米左右——龙宫日本贝努美国目标约小行星采样");
  const f = useCurrentFrame();
  // pull-back: scale eases from 1.9 px/m to 0.72 px/m (still is taken near the end)
  const s = interpolate(f, [0, 70], [1.7, 0.64], { extrapolateRight: "clamp", easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const ry = { px: 610, py: 610, r: 450 };
  const bn = { px: 330, py: 1090, r: 245 };
  const ho = { px: 790, py: 1150 };
  const geo = useMemo(() => ({
    ryugu: buildRock({ kind: "spinningTop", seed: 11, radius: 1, detail: 110, boulders: 1400, craters: 18, albedo: [0.15, 0.14, 0.13] }),
    bennu: buildRock({ kind: "spinningTop", seed: 23, radius: 1, detail: 96, boulders: 1000, craters: 10, albedo: [0.16, 0.15, 0.14] }),
    ho3: buildRock({ kind: "elongated", seed: 5, radius: 1, detail: 64, craters: 6, boulders: 140, albedo: [0.13, 0.122, 0.112] }),
  }), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0 }), []);
  const spin = f * 0.004;
  const [rx, ryy] = toWorld(ry.px, ry.py, 0.64 / 0.64);
  const [bx, by] = toWorld(bn.px, bn.py, 1);
  const [hx, hy] = toWorld(ho.px, ho.py, 1);
  // positions in px-space; scale objects by s about screen centre
  const k = s / 0.64;
  const P = (x: number, y: number) => [x * k, y * k, 0] as [number, number, number];
  return (
    <AbsoluteFill>
      <Stars seed={3} />
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} orthographic camera={{ position: [0, 0, 3000], zoom: 1 }}>
        <Rig ortho={{ zoom: 1, pos: [0, 0, 3000] }} bloom={0.4} />
        <ambientLight intensity={0.025} />
        <directionalLight position={[1000, 160, 420]} intensity={3.4} color="#fff4e6" />
        <mesh geometry={geo.ryugu} material={mat} position={P(rx, ryy)} scale={ry.r * s} rotation={[0.25, spin + 0.6, -0.12]} />
        <mesh geometry={geo.bennu} material={mat} position={P(bx, by)} scale={bn.r * s} rotation={[-0.15, spin * 1.4 + 2.1, 0.2]} />
        <mesh geometry={geo.ho3} material={mat} position={P(hx, hy)} scale={12 * s * 1.0} rotation={[0.5, spin * 6 + 0.8, 0.3]} />
      </ThreeCanvas>
      <Reticle x={ho.px} y={ho.py} size={92} />
      <Callout anchor={{ x: 360, y: 520 }} at={{ x: 64, y: 330 }} title="龙宫 · 日本" value="900 m" rule={{ dy: 116, len: 190 }} />
      <Callout anchor={{ x: 470, y: 1030 }} at={{ x: 540, y: 960 }} title="贝努 · 美国" value="500 m" />
      <Callout anchor={{ x: ho.px - 24, y: ho.py + 26 }} at={{ x: 470, y: 1206 }} accent rule={{ dy: -14, len: 270 }} title="天问二号 · 2016HO3" value="≈30 m" />
      <TopTag />
      <Subtitle lines={["美日采的小行星几百米，", <>天问二号这块才<Hi>三十米左右</Hi>——</>]} />
      <FilmFinish />
    </AbsoluteFill>
  );
};
