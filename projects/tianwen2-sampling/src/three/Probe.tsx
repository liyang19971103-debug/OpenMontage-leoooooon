import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useThree } from "@react-three/fiber";
import { C } from "../theme";

// Tianwen-2, simplified from the official configuration diagram (footage C1) and the on-orbit
// solar-wing photo (C4): foil-wrapped box bus with return capsule on top, two octagonal copper
// fan wings on long booms, and a lattice sampling arm reaching down. Units: metres.
const wingTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#2a1308";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(255,150,80,0.9)";
  g.lineWidth = 3;
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2;
    g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 300 * Math.cos(a), 256 + 300 * Math.sin(a)); g.stroke();
  }
  g.strokeStyle = "rgba(255,170,110,0.35)";
  g.lineWidth = 1.5;
  for (let r = 30; r < 256; r += 14) { g.beginPath(); g.arc(256, 256, r, 0, Math.PI * 2); g.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const ARM_REACH = 4.2; // sampler head below bus centre

const Lattice: React.FC<{ mat: THREE.Material; from: THREE.Vector3; to: THREE.Vector3 }> = ({ mat, from, to }) => {
  const segs = 7;
  const dir = to.clone().sub(from);
  const len = dir.length();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  const s = len / segs;
  return (
    <group position={from} quaternion={q}>
      {Array.from({ length: segs }, (_, i) => (
        <group key={i} position={[0, s * (i + 0.5), 0]} rotation={[0, i * 0.4, 0]}>
          <mesh material={mat} castShadow><boxGeometry args={[0.36, 0.04, 0.36]} /></mesh>
          {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z], j) => (
            <mesh key={j} material={mat} position={[x * 0.17, 0, z * 0.17]} rotation={[x * 0.25, 0, z * 0.25]} castShadow>
              <boxGeometry args={[0.04, s * 1.02, 0.04]} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
};

export const Probe: React.FC<{ position: [number, number, number]; rotationY?: number; glow?: number; armOut?: number }> = ({
  position, rotationY = 0, glow = 1, armOut = 1,
}) => {
  const { gl } = useThree();
  const env = useMemo(() => new THREE.PMREMGenerator(gl).fromScene(new RoomEnvironment(), 0.04).texture, [gl]);
  const m = useMemo(() => ({
    gold: new THREE.MeshStandardMaterial({ color: "#c99a48", metalness: 0.9, roughness: 0.32, envMap: env, envMapIntensity: 0.4 }),
    silver: new THREE.MeshStandardMaterial({ color: "#b9bcc0", metalness: 0.9, roughness: 0.28, envMap: env, envMapIntensity: 0.45 }),
    white: new THREE.MeshStandardMaterial({ color: "#dcd9d2", metalness: 0.05, roughness: 0.55, envMap: env, envMapIntensity: 0.25 }),
    wing: new THREE.MeshStandardMaterial({ map: wingTexture(), metalness: 0.5, roughness: 0.4, envMap: env, envMapIntensity: 0.6, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: "#1c1c1c", metalness: 0.6, roughness: 0.5 }),
    accent: new THREE.MeshBasicMaterial({ color: new THREE.Color(C.accent).multiplyScalar(2.4 * glow), toneMapped: false }),
  }), [env, glow]);
  const cast = { castShadow: true, receiveShadow: true };
  const head = new THREE.Vector3(0.9, -ARM_REACH * armOut, 0.3);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* bus: gold MLI with silver side panel */}
      <mesh material={m.gold} {...cast}><boxGeometry args={[2.0, 1.7, 1.8]} /></mesh>
      <mesh material={m.silver} position={[0, 0, 0.91]} {...cast}><boxGeometry args={[1.6, 1.3, 0.04]} /></mesh>
      {/* return capsule */}
      <mesh material={m.white} position={[-0.3, 1.25, 0]} {...cast}><cylinderGeometry args={[0.45, 0.6, 0.8, 32]} /></mesh>
      {/* HGA */}
      <mesh material={m.white} position={[0.55, 1.05, 0.4]} rotation={[Math.PI * 0.85, 0, 0.3]} {...cast}>
        <sphereGeometry args={[0.55, 40, 12, 0, Math.PI * 2, 0, 0.6]} />
      </mesh>
      {/* booms + octagonal copper fan wings */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={m.dark} position={[s * 2.3, 0.2, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.035, 0.035, 2.6, 8]} /></mesh>
          <mesh material={m.wing} position={[s * 5.6, 0.2, 0]} rotation={[-0.2, 0, Math.PI / 8]} {...cast}><circleGeometry args={[2.3, 8]} /></mesh>
          <mesh material={m.dark} position={[s * 5.6, 0.2, 0.02]}><circleGeometry args={[0.18, 16]} /></mesh>
        </group>
      ))}
      {/* lattice sampling arm + exciter head */}
      <Lattice mat={m.dark} from={new THREE.Vector3(0.6, -0.85, 0.3)} to={head} />
      <mesh material={m.silver} position={head} {...cast}><cylinderGeometry args={[0.3, 0.24, 0.26, 24]} /></mesh>
      <mesh material={m.accent} position={[head.x, head.y - 0.15, head.z]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.035, 12, 48]} /></mesh>
      <mesh material={m.accent} position={[1.01, 0.6, 0.92]}><sphereGeometry args={[0.05, 12, 12]} /></mesh>
    </group>
  );
};
