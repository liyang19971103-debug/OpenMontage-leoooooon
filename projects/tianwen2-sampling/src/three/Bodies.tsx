import React, { useMemo } from "react";
import * as THREE from "three";
import { useCurrentFrame } from "remotion";
import { HO3, HO3_SCALE, MOON } from "./rock";
import { makeNoise, rng } from "./noise";
import { C } from "../theme";

const rockMat = () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 });

export const Ho3: React.FC<{ position?: [number, number, number]; rotation?: [number, number, number]; scale?: number; shadows?: boolean }> = ({
  position = [0, 0, 0], rotation = [0, 0, 0], scale = HO3_SCALE, shadows,
}) => {
  const geo = useMemo(() => HO3(), []);
  const mat = useMemo(rockMat, []);
  return <mesh geometry={geo} material={mat} position={position} rotation={rotation} scale={scale} castShadow={shadows} receiveShadow={shadows} />;
};

export const Moon: React.FC<{ scale?: number; rotation?: [number, number, number] }> = ({ scale = 18, rotation = [0, 0, 0] }) => {
  const geo = useMemo(() => MOON(), []);
  const mat = useMemo(rockMat, []);
  return <mesh geometry={geo} material={mat} scale={scale} rotation={rotation} />;
};

// Procedural Earth: equirectangular canvas texture (ocean / land / cloud), thin atmosphere shell.
export const Earth: React.FC<{ position: [number, number, number]; radius: number; spin?: number }> = ({ position, radius, spin = 0 }) => {
  const tex = useMemo(() => {
    const { fbm } = makeNoise(77);
    const w = 512, h = 256, cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d")!, img = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const lon = (x / w) * Math.PI * 2, lat = (y / h - 0.5) * Math.PI;
      const dx = Math.cos(lat) * Math.cos(lon), dy = Math.sin(lat), dz = Math.cos(lat) * Math.sin(lon);
      const land = fbm(dx * 1.8 + 3, dy * 1.8, dz * 1.8, 5);
      const cloud = fbm(dx * 3 + 9, dy * 6, dz * 3, 4);
      let r = 6, gg = 22, b = 48;
      if (land > 0.05) { r = 58 + land * 60; gg = 60 + land * 40; b = 44 + land * 20; }
      if (Math.abs(lat) > 1.3) { r = gg = b = 200; }
      const cl = Math.max(0, cloud - 0.08) * 2.2;
      const i = (y * w + x) * 4;
      img.data[i] = Math.min(255, r + cl * 200); img.data[i + 1] = Math.min(255, gg + cl * 200); img.data[i + 2] = Math.min(255, b + cl * 200); img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  return (
    <group position={position}>
      <mesh rotation={[0.4, spin, 0]}><sphereGeometry args={[radius, 96, 48]} /><meshStandardMaterial map={tex} roughness={0.8} metalness={0} /></mesh>
      <mesh><sphereGeometry args={[radius * 1.035, 64, 32]} /><meshBasicMaterial color="#5aa0ff" transparent opacity={0.12} side={THREE.BackSide} /></mesh>
    </group>
  );
};

// Minimal white astronaut silhouette (~1.8 m). step: 0..1 leg swing.
export const Astronaut: React.FC<{ position: [number, number, number]; rotation?: [number, number, number]; step?: number }> = ({ position, rotation = [0, 0, 0], step = 0 }) => {
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#a9a6a0", roughness: 0.7 }), []);
  const visor = useMemo(() => new THREE.MeshStandardMaterial({ color: "#1a1208", metalness: 0.9, roughness: 0.15, emissive: new THREE.Color(C.accent), emissiveIntensity: 0.08 }), []);
  const sw = Math.sin(step * Math.PI) * 0.5;
  return (
    <group position={position} rotation={rotation}>
      <mesh material={mat} position={[0, 1.6, 0]} castShadow><sphereGeometry args={[0.2, 24, 24]} /></mesh>
      <mesh material={visor} position={[0, 1.62, 0.1]}><sphereGeometry args={[0.15, 24, 12, 0, Math.PI * 2, 0, 1.1]} /></mesh>
      <mesh material={mat} position={[0, 1.15, 0]} castShadow><capsuleGeometry args={[0.22, 0.45, 6, 16]} /></mesh>
      <mesh material={mat} position={[0, 1.2, -0.25]} castShadow><boxGeometry args={[0.4, 0.5, 0.18]} /></mesh>
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh material={mat} position={[s * 0.32, 1.12, 0]} rotation={[s * sw * 0.6, 0, s * 0.18]} castShadow><capsuleGeometry args={[0.08, 0.45, 4, 10]} /></mesh>
          <group position={[s * 0.12, 0.78, 0]} rotation={[s * sw, 0, 0]}>
            <mesh material={mat} position={[0, -0.36, 0]} castShadow><capsuleGeometry args={[0.1, 0.55, 4, 10]} /></mesh>
          </group>
        </group>
      ))}
    </group>
  );
};

// Deterministic particle burst (dust / ejecta). t in seconds since burst.
export const Burst: React.FC<{ origin: [number, number, number]; normal: [number, number, number]; t: number; n?: number; speed?: number; size?: number; color?: string; spread?: number }> = ({
  origin, normal, t, n = 400, speed = 6, size = 0.12, color = "#cfc8bd", spread = 0.9,
}) => {
  const base = useMemo(() => {
    const r = rng(9), N = new THREE.Vector3(...normal).normalize();
    return Array.from({ length: n }, () => {
      const v = new THREE.Vector3(r() - 0.5, r() - 0.5, r() - 0.5).normalize().multiplyScalar(spread).add(N).normalize();
      return { v, s: speed * (0.3 + r() * 0.9) };
    });
  }, [n, normal, speed, spread]);
  const geo = useMemo(() => new THREE.BufferGeometry(), []);
  const arr = new Float32Array(n * 3);
  base.forEach((b, i) => {
    arr[i * 3] = origin[0] + b.v.x * b.s * t; arr[i * 3 + 1] = origin[1] + b.v.y * b.s * t; arr[i * 3 + 2] = origin[2] + b.v.z * b.s * t;
  });
  geo.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  const fade = Math.max(0, 1 - t / 2.2);
  return <points geometry={geo}><pointsMaterial color={color} size={size} sizeAttenuation transparent opacity={fade} depthWrite={false} /></points>;
};

export const useSec = () => useCurrentFrame() / 30;
