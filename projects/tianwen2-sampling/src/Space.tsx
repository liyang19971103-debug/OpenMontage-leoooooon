import React from "react";
import { AbsoluteFill } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig, PCam } from "./three/Rig";
import { Stars } from "./Stars";
import { W, H } from "./theme";

// One 3D shot: SVG star field underneath, transparent WebGL canvas, one sun.
export const Space3D: React.FC<{
  cam: PCam; children: React.ReactNode; shadows?: boolean; bloom?: number;
  stars?: React.ComponentProps<typeof Stars>; sun?: [number, number, number]; sunI?: number; fill?: number;
}> = ({ cam, children, shadows, bloom = 0.45, stars, sun = [60, 40, 40], sunI = 3.8, fill = 0.02 }) => (
  <AbsoluteFill>
    <Stars {...stars} />
    <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} shadows={shadows}>
      <Rig cam={cam} bloom={bloom} shadows={shadows} />
      <ambientLight intensity={fill} />
      <directionalLight position={sun} intensity={sunI} color="#fff4e6" castShadow={shadows}
        shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-camera-left={-40} shadow-camera-right={40}
        shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-near={10} shadow-camera-far={300} shadow-bias={-0.0004} />
      {children}
    </ThreeCanvas>
  </AbsoluteFill>
);
