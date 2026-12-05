import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { W, H } from "../theme";

export type PCam = { pos: [number, number, number]; look: [number, number, number]; fov: number; up?: [number, number, number] };

// One look for every shot: ACES, transparent background (stars are drawn underneath in SVG),
// restrained bloom that only catches the emissive accent.
export const Rig: React.FC<{ cam?: PCam; ortho?: { zoom: number; pos: [number, number, number] }; bloom?: number; shadows?: boolean }> = ({
  cam, ortho, bloom = 0.5, shadows = false,
}) => {
  const { gl, scene, camera, size, set } = useThree();
  const orthoCam = useMemo(() => {
    if (!ortho) return null;
    const c = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, 1, 20000);
    return c;
  }, [ortho]);
  useEffect(() => { if (orthoCam) set({ camera: orthoCam }); }, [orthoCam, set]);
  const activeCam = (orthoCam ?? camera) as THREE.Camera;

  const composer = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.0;
    gl.setClearColor(0x000000, 0);
    gl.shadowMap.enabled = shadows;
    gl.shadowMap.type = THREE.PCFSoftShadowMap;
    const rt = new THREE.WebGLRenderTarget(size.width, size.height, { type: THREE.HalfFloatType, samples: 8 });
    const comp = new EffectComposer(gl, rt);
    comp.setSize(size.width, size.height);
    comp.addPass(new RenderPass(scene, activeCam));
    comp.addPass(new UnrealBloomPass(new THREE.Vector2(size.width, size.height), bloom, 0.35, 0.9));
    comp.addPass(new OutputPass());
    return comp;
  }, [gl, scene, activeCam, size.width, size.height, bloom, shadows]);
  useEffect(() => () => composer.dispose(), [composer]);

  scene.background = null;
  if (orthoCam && ortho) {
    orthoCam.zoom = ortho.zoom;
    orthoCam.position.set(...ortho.pos);
    orthoCam.lookAt(ortho.pos[0], ortho.pos[1], 0);
    orthoCam.updateProjectionMatrix();
    orthoCam.updateMatrixWorld();
  } else if (cam) {
    const pc = camera as THREE.PerspectiveCamera;
    pc.fov = cam.fov;
    pc.near = 0.5;
    pc.far = 5000;
    pc.up.set(...(cam.up ?? [0, 1, 0]));
    pc.position.set(...cam.pos);
    pc.lookAt(...cam.look);
    pc.updateProjectionMatrix();
    pc.updateMatrixWorld();
  }
  useFrame(() => composer.render(), 1);
  return null;
};

export const project = (cam: PCam, p: [number, number, number]) => {
  const c = new THREE.PerspectiveCamera(cam.fov, W / H, 0.5, 5000);
  c.up.set(...(cam.up ?? [0, 1, 0]));
  c.position.set(...cam.pos);
  c.lookAt(...cam.look);
  c.updateMatrixWorld();
  c.updateProjectionMatrix();
  const v = new THREE.Vector3(...p).project(c);
  return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
};
