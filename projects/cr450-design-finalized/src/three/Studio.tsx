import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { useCurrentFrame } from "remotion";
import { H, W } from "../theme";

// Shared "dark studio" look for every 3D shot (art-direction §3B v2):
// ACES tone mapping, soft image-based reflections, restrained bloom, fog.
export type Cam = { pos: [number, number, number]; look: [number, number, number]; fov: number };

export const StudioRig: React.FC<{ cam: Cam; bg?: string; fogNear?: number; fogFar?: number; bloom?: number; env?: number }> = ({
  cam, bg = "#05090F", fogNear = 30, fogFar = 70, bloom = 0.35, env = 0.5,
}) => {
  const { gl, scene, camera, size } = useThree();
  const { composer, envTex, pmrem } = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    const p = new THREE.PMREMGenerator(gl);
    const e = p.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = e;
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType, samples: 4 });
    const comp = new EffectComposer(gl, rt);
    comp.setSize(size.width, size.height);
    comp.addPass(new RenderPass(scene, camera));
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), bloom, 0.5, 0.82));
    comp.addPass(new OutputPass());
    return { composer: comp, envTex: e, pmrem: p };
  }, [gl, scene, camera, size.width, size.height, bloom]);
  useEffect(() => () => { composer.dispose(); envTex.dispose(); pmrem.dispose(); }, [composer, envTex, pmrem]);

  scene.environmentIntensity = env;
  scene.background = new THREE.Color(bg);
  scene.fog = new THREE.Fog(bg, fogNear, fogFar);
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = cam.fov;
  pc.position.set(...cam.pos);
  pc.lookAt(...cam.look);
  pc.updateProjectionMatrix();
  pc.updateMatrixWorld();
  useFrame(() => composer.render(), 1);
  return null;
};

// World → screen pixel, using the same camera as the rig (for HTML annotations).
export const project = (cam: Cam, p: [number, number, number]) => {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.1, 500);
  c.position.set(...cam.pos);
  c.lookAt(...cam.look);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
};

// Soft back-light glow behind the subject: gives the black depth.
export const glowTexture = (inner: string, outer = "rgba(0,0,0,0)") => {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, inner);
  gr.addColorStop(1, outer);
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};

// Film finish shared by every shot: grain + vignette (unifies 3D with live footage).
export const FilmFinish: React.FC<{ vignette?: number; grain?: number }> = ({ vignette = 0.55, grain = 0.09 }) => {
  const f = useCurrentFrame();
  return (
    <>
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 75% 60% at 50% 46%, rgba(0,0,0,0) 55%, rgba(0,0,0,${vignette}) 100%)` }} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: grain, mixBlendMode: "overlay" }}>
        <filter id={`grain${f % 8}`}><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 8} /></filter>
        <rect width={W} height={H} filter={`url(#grain${f % 8})`} />
      </svg>
    </>
  );
};
