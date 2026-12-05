import React, { useMemo } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { useThree } from "@react-three/fiber";
import { C } from "../theme";

// PLACEHOLDER Tianwen-2: box bus in gold MLI, two round solar wings, HGA dish, sampler boom.
// Proportions to be corrected against official structure drawings (footage category C).
const cellTexture = () => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#0b1422";
  g.fillRect(0, 0, 512, 512);
  g.strokeStyle = "rgba(140,170,210,0.35)";
  g.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) {
    g.beginPath(); g.moveTo(256, 256); g.lineTo(256 + 400 * Math.cos((i / 512) * Math.PI * 2), 256 + 400 * Math.sin((i / 512) * Math.PI * 2)); g.stroke();
  }
  for (let rr = 40; rr < 256; rr += 36) { g.beginPath(); g.arc(256, 256, rr, 0, Math.PI * 2); g.stroke(); }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

export const Probe: React.FC<{ position: [number, number, number]; rotationY?: number; scale?: number; glow?: number }> = ({
  position, rotationY = 0, scale = 1, glow = 1,
}) => {
  const { gl } = useThree();
  const env = useMemo(() => {
    const p = new THREE.PMREMGenerator(gl);
    return p.fromScene(new RoomEnvironment(), 0.04).texture;
  }, [gl]);
  const mats = useMemo(() => ({
    foil: new THREE.MeshStandardMaterial({ color: "#c79a45", metalness: 0.85, roughness: 0.38, envMap: env, envMapIntensity: 0.35 }),
    white: new THREE.MeshStandardMaterial({ color: "#d9d6cf", metalness: 0.1, roughness: 0.6, envMap: env, envMapIntensity: 0.25 }),
    panel: new THREE.MeshStandardMaterial({ map: cellTexture(), metalness: 0.4, roughness: 0.35, envMap: env, envMapIntensity: 0.5, side: THREE.DoubleSide }),
    dark: new THREE.MeshStandardMaterial({ color: "#222", metalness: 0.6, roughness: 0.5 }),
    accent: new THREE.MeshBasicMaterial({ color: new THREE.Color(C.accent).multiplyScalar(2.2 * glow), toneMapped: false }),
  }), [env, glow]);
  const cast = { castShadow: true, receiveShadow: true };
  return (
    <group position={position} rotation={[0, rotationY, 0]} scale={scale}>
      <mesh material={mats.foil} {...cast}><boxGeometry args={[1.8, 1.5, 1.6]} /></mesh>
      <mesh material={mats.white} position={[0, 0.85, 0]} {...cast}><cylinderGeometry args={[0.55, 0.55, 0.2, 32]} /></mesh>
      {/* HGA dish */}
      <mesh material={mats.white} position={[0, 1.25, 0]} rotation={[Math.PI, 0, 0]} {...cast}>
        <sphereGeometry args={[0.75, 48, 16, 0, Math.PI * 2, 0, 0.6]} />
      </mesh>
      {/* round solar wings */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={mats.dark} position={[s * 1.6, 0.1, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.04, 0.04, 1.4, 8]} /></mesh>
          <mesh material={mats.panel} position={[s * 3.5, 0.1, 0]} rotation={[-0.35, 0, 0]} {...cast}><circleGeometry args={[1.9, 64]} /></mesh>
        </group>
      ))}
      {/* sampler boom + head */}
      <mesh material={mats.white} position={[0.3, -1.45, 0.2]} {...cast}><cylinderGeometry args={[0.07, 0.07, 1.4, 12]} /></mesh>
      <mesh material={mats.white} position={[0.3, -2.2, 0.2]} {...cast}><cylinderGeometry args={[0.28, 0.2, 0.22, 24]} /></mesh>
      <mesh material={mats.accent} position={[0.3, -2.33, 0.2]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.24, 0.035, 12, 48]} /></mesh>
      {/* nav light */}
      <mesh material={mats.accent} position={[0.9, 0.6, 0.81]}><sphereGeometry args={[0.06, 12, 12]} /></mesh>
    </group>
  );
};
