import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig, project, PCam } from "../three/Rig";
import { buildRock } from "../three/rock";
import { Stars } from "../Stars";
import { Subtitle, Hi, TopTag, Callout, FilmFinish } from "../UI";
import { W, H } from "../theme";
import { ensureFonts } from "../fonts";

const cam: PCam = { pos: [4, 12, 140], look: [0, 6, 0], fov: 34 };
const ROCK: [number, number, number] = [3, 1, 0];

export const F3Readouts: React.FC = () => {
  ensureFonts("没重力、狂转、遥控不了，它怎么抠下的土？几乎零重力不到半小时转一圈地面来不及遥控逃逸速度估算自转周期信号往返天问二号小行星采样");
  const f = useCurrentFrame();
  const geo = useMemo(() => buildRock({ kind: "elongated", seed: 5, radius: 12, detail: 128, craters: 6, boulders: 140, albedo: [0.125, 0.122, 0.118] }), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), []);
  const a1 = project(cam, [ROCK[0] - 2, ROCK[1] + 9, 8]);
  const a2 = project(cam, [ROCK[0] + 8, ROCK[1] + 8, 8]);
  const a3 = project(cam, [ROCK[0] + 15, ROCK[1] + 2, 6]);
  return (
    <AbsoluteFill>
      <Stars seed={21} />
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}>
        <Rig cam={cam} bloom={0.4} />
        <ambientLight intensity={0.02} />
        <directionalLight position={[90, 30, -10]} intensity={4.2} color="#fff4e6" />
        <mesh geometry={geo} material={mat} position={ROCK} rotation={[0.15, 0.35 + f * 0.01, 0.05]} />
      </ThreeCanvas>
      <Callout anchor={a1} at={{ x: 80, y: 300 }} index="01" title="几乎零重力" value="≈2 cm/s" sub="逃逸速度 · 估算" titleSize={40} rule={{ dy: 150, len: 520 }} />
      <Callout anchor={a2} at={{ x: 80, y: 480 }} index="02" title="不到半小时转一圈" value="≈28 min" sub="自转周期" titleSize={40} rule={{ dy: 150, len: 520 }} />
      <Callout anchor={a3} at={{ x: 80, y: 660 }} index="03" title="地面来不及遥控" value="≈4–5 min" sub="信号往返" titleSize={40} rule={{ dy: 150, len: 520 }} />
      <TopTag />
      <Subtitle lines={["没重力、狂转、遥控不了，", <>它怎么<Hi>抠下的土</Hi>？</>]} />
      <FilmFinish />
    </AbsoluteFill>
  );
};
