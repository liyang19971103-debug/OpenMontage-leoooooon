import React, { useMemo, useRef, useState, useEffect } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import {
  AbsoluteFill,
  Audio,
  continueRender,
  delayRender,
  Easing,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

// Standing on the shoulders of giants: Official MIT Three.js addons & generators (same DNA as v6.5)
// @ts-ignore
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
// @ts-ignore
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
// @ts-ignore
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
// @ts-ignore
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
// @ts-ignore
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
// @ts-ignore
import { Sky } from "three/addons/objects/Sky.js";
// @ts-ignore
import { SkyscraperGenerator } from "three/addons/generators/city/SkyscraperGenerator.js";
// @ts-ignore
import { PersonGenerator } from "three/addons/generators/city/PersonGenerator.js";
// @ts-ignore
import { TerrainGenerator } from "three/addons/generators/TerrainGenerator.js";
// @ts-ignore
import { ForestGenerator } from "three/addons/generators/ForestGenerator.js";

// ============================================================================
// S04-S09 UPPER-HALF PROTOTYPE (1260 frames = 42s @ 30fps)
// Seamlessly continues from v6.5 frame 300 (0:10) -> 0:52:
//   S04 (0-210f / 0-7s):   Forest canopy flyover through 3 floating 3D glass
//                          real-video viewports (Chimp group, Forest patrol, Bonobo hug)
//   S05 (210-360f / 7-12s): Pullback to City/Forest; crimson divider rises into
//                          2003 PNAS Genus Homo 3D architectural caliper
//   S06 (360-540f / 12-18s): Exhibition stage: 3 real-video 3:4 species monoliths
//                          (Gorilla recedes/dims; Common Chimp & Bonobo highlight)
//   S07 (540-690f / 18-23s): Orbital push into 3D glowing evolutionary tube tree
//                          (depth = time scale: Gorilla far fork vs Human+Chimp near fork)
//   S08 (690-960f / 23-32s): Archival glass plinths: Panthera (Lion+Tiger) &
//                          Equus (Horse+Zebra) real-video cards smoothly lock in
//   S09 (960-1260f / 32-42s): Homo plinth: Human card seated, Chimp slides in ->
//                          CRIMSON GATE slams down at frame 1060, recoiling Chimp!
//                          Years tick 2003 -> 2026 -> push into crimson void for Act 3.
// ============================================================================

const TOTAL_FRAMES = 1260;

// Shared world coordinates (centered cleanly at x=0 for S04-S09, matching v6.5 relative offsets!)
// In v6.5: MISMATCH_X = 109.14, FOREST_CENTER_X = MISMATCH_X + 14.4
// Here we shift origin by -MISMATCH_X so divider is at x = 0, Forest at x = +14.4, City at x = -11.5!
const FOREST_CENTER_X = 14.4;
const STAGE_Z = -48.0; // S06-S09 dark architectural exhibition gallery sits seamlessly beyond horizon

function smooth01(frame: number, a: number, b: number): number {
  return interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.cubic),
  });
}

function easeOut01(frame: number, a: number, b: number): number {
  return interpolate(frame, [a, b], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}

// ============================================================================
// Camera Rig (Exact v6.5 frame-300 handoff at frame 0 -> continuous 42s move)
// ============================================================================
function getCameraState(frame: number) {
  // v6.5 frame 300 relative to MISMATCH_X:
  // camPos = (1.20, 11.28, 26.85), lookAt = (0.40, 4.45, -2.10)
  const p = new THREE.Vector3(1.2, 11.28, 26.85);
  const l = new THREE.Vector3(0.4, 4.45, -2.1);

  if (frame <= 210) {
    // S04: Bank smoothly into the right forest canopy and glide past 3 floating video glass screens
    const tIn = smooth01(frame, 0, 58);
    const tGlide = interpolate(frame, [35, 210], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.quad),
    });
    p.set(
      THREE.MathUtils.lerp(1.2, 13.4, tIn) + Math.sin(tGlide * Math.PI) * 1.1,
      THREE.MathUtils.lerp(11.28, 6.2, tIn) - tGlide * 0.4,
      THREE.MathUtils.lerp(26.85, 16.5, tIn) - tGlide * 21.5
    );
    l.set(
      THREE.MathUtils.lerp(0.4, 13.8, tIn) + Math.sin(tGlide * Math.PI * 1.3) * 0.6,
      THREE.MathUtils.lerp(4.45, 5.6, tIn) - tGlide * 0.35,
      THREE.MathUtils.lerp(-2.1, 6.0, tIn) - tGlide * 21.5
    );
  } else if (frame <= 360) {
    // S05: Pull back cleanly to the grand City + Forest panorama as the 2003 PNAS caliper rises
    const t = smooth01(frame, 210, 295);
    const settle = easeOut01(frame, 295, 360);
    const pStart = new THREE.Vector3(13.4, 5.8, -5.0);
    const lStart = new THREE.Vector3(13.8, 5.25, -15.5);
    p.lerpVectors(pStart, new THREE.Vector3(1.8 + settle * 0.6, 10.6 + settle * 0.5, 25.5 + settle * 1.4), t);
    l.lerpVectors(lStart, new THREE.Vector3(2.2, 4.7, -1.5), t);
  } else if (frame <= 540) {
    // S06: Fly smoothly forward into the dark twilight exhibition gallery (STAGE_Z = -48)
    const t = smooth01(frame, 360, 425);
    const drift = easeOut01(frame, 425, 540);
    const pStart = new THREE.Vector3(2.4, 11.1, 26.9);
    const lStart = new THREE.Vector3(2.2, 4.7, -1.5);
    // Focus shifts gently toward center-right as Gorilla recedes on the left
    const focusX = interpolate(frame, [450, 520], [0.0, 1.35], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.cubic),
    });
    p.lerpVectors(pStart, new THREE.Vector3(focusX * 0.75, 4.15, STAGE_Z + 15.8 - drift * 1.0), t);
    l.lerpVectors(lStart, new THREE.Vector3(focusX, 3.65, STAGE_Z), t);
  } else if (frame <= 690) {
    // S07: Orbit 36° to the right and elevate to reveal 3D evolutionary tree depth (Gorilla far vs Human+Chimp near)
    const tOrbit = smooth01(frame, 540, 625);
    const tPush = easeOut01(frame, 610, 690);
    const pStart = new THREE.Vector3(1.01, 4.15, STAGE_Z + 14.8);
    const lStart = new THREE.Vector3(1.35, 3.65, STAGE_Z);
    p.lerpVectors(pStart, new THREE.Vector3(9.6 - tPush * 2.2, 6.8 - tPush * 1.0, STAGE_Z + 13.8 - tPush * 3.4), tOrbit);
    l.lerpVectors(lStart, new THREE.Vector3(0.2, 1.85, STAGE_Z - 3.8 + tPush * 2.2), tOrbit);
  } else if (frame <= 960) {
    // S08: Smooth gallery pan across Plinth 1 (Panthera: Lion+Tiger at x=+24) -> Plinth 2 (Equus: Horse+Zebra at x=+40)
    const tTo1 = smooth01(frame, 690, 755);
    const tTo2 = smooth01(frame, 825, 895);
    const pStart = new THREE.Vector3(7.4, 5.8, STAGE_Z + 10.4);
    const lStart = new THREE.Vector3(0.2, 1.85, STAGE_Z - 1.6);
    const p1 = new THREE.Vector3(24.0, 3.9, STAGE_Z + 12.8);
    const l1 = new THREE.Vector3(24.0, 3.45, STAGE_Z);
    const p2 = new THREE.Vector3(40.0, 3.9, STAGE_Z + 12.8);
    const l2 = new THREE.Vector3(40.0, 3.45, STAGE_Z);
    if (frame < 825) {
      p.lerpVectors(pStart, p1, tTo1);
      l.lerpVectors(lStart, l1, tTo1);
    } else {
      p.lerpVectors(p1, p2, tTo2);
      l.lerpVectors(l1, l2, tTo2);
    }
  } else {
    // S09: Pan to Plinth 3 (Homo at x=+56), watch Crimson Gate SLAM at frame 1060, then push into crimson seam!
    const tTo3 = smooth01(frame, 960, 1020);
    const tPush = smooth01(frame, 1145, 1260);
    // Subtle physical camera shake right on frame 1060 gate slam
    const slamDt = frame - 1060;
    const shake = slamDt >= 0 && slamDt < 16 ? Math.sin(slamDt * 2.2) * Math.exp(-slamDt * 0.24) * 0.14 : 0;
    const p2 = new THREE.Vector3(40.0, 3.9, STAGE_Z + 12.8);
    const l2 = new THREE.Vector3(40.0, 3.45, STAGE_Z);
    const p3 = new THREE.Vector3(56.0, 3.9 + shake, STAGE_Z + 12.4 - tPush * 11.2);
    const l3 = new THREE.Vector3(56.0, 3.45 + shake * 0.5, STAGE_Z - tPush * 4.0);
    p.lerpVectors(p2, p3, tTo3);
    l.lerpVectors(l2, l3, tTo3);
  }

  return { camPos: p, lookAt: l };
}

// ============================================================================
// Deterministic 3D GPU Video-Atlas Screen (6x6 = 36 real video frames @ 10fps)
// Zero static image feel, zero <video> seek glitches, documentary filmic grade!
// ============================================================================
const ATLAS_FILES = [
  "s04_chimp_1_atlas.jpg",
  "s04_chimp_2_atlas.jpg",
  "s04_bonobo_hug_atlas.jpg",
  "s06_gorilla_atlas.jpg",
  "s06_chimp_atlas.jpg",
  "s06_bonobo_atlas.jpg",
  "s08_lion_atlas.jpg",
  "s08_tiger_atlas.jpg",
  "s08_horse_atlas.jpg",
  "s08_zebra_atlas.jpg",
] as const;

const AtlasContext = React.createContext<Record<string, THREE.Texture>>({});

interface VideoAtlasPlaneProps {
  atlasFile: string;
  width: number;
  height: number;
  frame: number;
  startFrameOffset?: number;
  dimFactor?: number; // 0..1 brightness multiplier
  warmTint?: number; // 0 = cool slate documentary, 1 = warm golden highlight
  borderColor?: string;
  opacity?: number;
  showStrike?: number; // 0..1 subtle red exclusion line (for Gorilla)
}

const VideoAtlasScreen: React.FC<VideoAtlasPlaneProps> = ({
  atlasFile,
  width,
  height,
  frame,
  startFrameOffset = 0,
  dimFactor = 1.0,
  warmTint = 0.25,
  borderColor = "#94B8D8",
  opacity = 1.0,
  showStrike = 0,
}) => {
  const atlasMap = React.useContext(AtlasContext);
  const texture = atlasMap[atlasFile] || null;

  const shaderMat = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      fog: false,
      uniforms: {
        uMap: { value: texture },
        uHasMap: { value: texture ? 1.0 : 0.0 },
        uCell: { value: 0 },
        uDim: { value: 1.0 },
        uWarm: { value: 0.25 },
        uOpacity: { value: 1.0 },
        uStrike: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uHasMap;
        uniform float uCell;
        uniform float uDim;
        uniform float uWarm;
        uniform float uOpacity;
        uniform float uStrike;
        varying vec2 vUv;
        void main() {
          float cols = 6.0;
          float rows = 6.0;
          float col = mod(uCell, cols);
          float row = floor(uCell / cols);
          vec2 cellUv = vec2((col + vUv.x) / cols, ((rows - 1.0 - row) + vUv.y) / rows);
          vec3 colRgb = uHasMap > 0.5 ? texture2D(uMap, cellUv).rgb : vec3(0.12, 0.16, 0.22);

          // Documentary film grade: restrained saturation + cool twilight shadow + gentle warm rim
          float luma = dot(colRgb, vec3(0.299, 0.587, 0.114));
          vec3 graded = mix(vec3(luma), colRgb, 0.80);
          vec3 coolGrade = graded * vec3(0.93, 0.98, 1.05);
          vec3 warmGrade = graded * vec3(1.06, 1.00, 0.90);
          graded = mix(coolGrade, warmGrade, uWarm);

          // Soft cinema vignette & subtle glass reflection sheen
          vec2 d = vUv - 0.5;
          float vig = 1.0 - smoothstep(0.38, 0.82, length(d));
          graded *= (0.85 + 0.17 * vig);
          float sheen = smoothstep(0.62, 0.96, vUv.x * 0.45 + vUv.y * 0.65) * 0.04;
          graded += vec3(0.75, 0.88, 1.0) * sheen;

          // Dimming (e.g., Gorilla receding)
          graded *= uDim;

          // Optional crisp muted-red diagonal exclusion hairline
          if (uStrike > 0.01) {
            float diag = abs((vUv.x - 0.5) * 0.85 + (vUv.y - 0.5) * 0.85);
            float lineMask = 1.0 - smoothstep(0.008, 0.014, diag);
            float progress = step(vUv.x, uStrike);
            graded = mix(graded, vec3(0.88, 0.22, 0.22), lineMask * progress * 0.88);
          }

          // Convert sRGB-graded display color to linear so OutputPass ACESFilmic maps it crisply!
          graded = pow(max(graded, vec3(0.0)), vec3(2.2)) * 0.92;
          gl_FragColor = vec4(graded, uOpacity);
        }
      `,
    });
  }, [texture]);

  // Smooth ping-pong across 36 frames @ 10fps (every 3 render frames = 1 video frame)
  const rawIdx = Math.floor((frame + startFrameOffset) / 3) % 70;
  const cell = rawIdx < 36 ? rawIdx : 70 - rawIdx;

  shaderMat.uniforms.uMap.value = texture;
  shaderMat.uniforms.uHasMap.value = texture ? 1.0 : 0.0;
  shaderMat.uniforms.uCell.value = cell;
  shaderMat.uniforms.uDim.value = dimFactor;
  shaderMat.uniforms.uWarm.value = warmTint;
  shaderMat.uniforms.uOpacity.value = opacity;
  shaderMat.uniforms.uStrike.value = showStrike;

  // Thin architectural frosted glass backing + razor-thin frame edges
  const pad = 0.08;
  return (
    <group>
      {/* Frosted glass backing slab */}
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[width + pad * 2, height + pad * 2, 0.06]} />
        <meshStandardMaterial
          color="#162234"
          roughness={0.22}
          metalness={0.35}
          transparent
          opacity={opacity * 0.72}
        />
      </mesh>
      {/* Real moving wildlife video plane */}
      <mesh position={[0, 0, 0.005]} material={shaderMat}>
        <planeGeometry args={[width, height]} />
      </mesh>
      {/* Razor-thin glowing perimeter hairline */}
      <mesh position={[0, height / 2 + pad, 0.01]}>
        <boxGeometry args={[width + pad * 2, 0.022, 0.02]} />
        <meshBasicMaterial color={borderColor} transparent opacity={opacity * 0.85} />
      </mesh>
      <mesh position={[0, -(height / 2 + pad), 0.01]}>
        <boxGeometry args={[width + pad * 2, 0.022, 0.02]} />
        <meshBasicMaterial color={borderColor} transparent opacity={opacity * 0.55} />
      </mesh>
      <mesh position={[-(width / 2 + pad), 0, 0.01]}>
        <boxGeometry args={[0.022, height + pad * 2, 0.02]} />
        <meshBasicMaterial color={borderColor} transparent opacity={opacity * 0.55} />
      </mesh>
      <mesh position={[width / 2 + pad, 0, 0.01]}>
        <boxGeometry args={[0.022, height + pad * 2, 0.02]} />
        <meshBasicMaterial color={borderColor} transparent opacity={opacity * 0.55} />
      </mesh>
    </group>
  );
};

// ============================================================================
// Twilight Sky + Starfield (Exact v6.5 calibrated Sky.js + night-sky.png)
// ============================================================================
const TwilightSky: React.FC<{ frame: number }> = ({ frame }) => {
  // Also adjust S04 sky exposure slightly so twilight clouds stay rich & moody (not washed out)
  const skyObj = useMemo(() => {
    const sky = new Sky();
    sky.scale.setScalar(4500);
    const mat = sky.material as THREE.ShaderMaterial;
    mat.uniforms.uSkyDim = { value: 1.0 };
    mat.fragmentShader = mat.fragmentShader
      .replace("void main() {", "uniform float uSkyDim;\nvoid main() {")
      .replace("#include <tonemapping_fragment>", "")
      .replace("#include <colorspace_fragment>", "")
      .replace(
        "gl_FragColor = vec4( texColor, 1.0 );",
        "gl_FragColor = vec4( mix(vec3(0.008, 0.014, 0.028), texColor * 0.014, uSkyDim), 1.0 );"
      );
    mat.needsUpdate = true;

    const u = mat.uniforms;
    u.turbidity.value = 3.2;
    u.rayleigh.value = 1.85;
    u.mieCoefficient.value = 0.0045;
    u.mieDirectionalG.value = 0.82;
    const phi = THREE.MathUtils.degToRad(90 - 11.5);
    const theta = THREE.MathUtils.degToRad(138);
    const sun = new THREE.Vector3().setFromSphericalCoords(450000, phi, theta);
    u.sunPosition.value.copy(sun);
    return sky;
  }, []);

  const [starTex, setStarTex] = useState<THREE.Texture | null>(null);
  const [starHandle] = useState(() => delayRender("load-night-sky"));
  useEffect(() => {
    new THREE.TextureLoader().load(
      staticFile("night-sky.png"),
      (t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        setStarTex(t);
        continueRender(starHandle);
      },
      undefined,
      () => continueRender(starHandle)
    );
  }, [starHandle]);

  // Dim sky cleanly into deep navy gallery night during S06-S09
  const galleryDark = smooth01(frame, 355, 425);
  (skyObj.material as THREE.ShaderMaterial).uniforms.uSkyDim.value = 1.0 - galleryDark * 0.94;

  return (
    <group>
      <primitive object={skyObj} />
      {starTex && (
        <mesh scale={[4100, 4100, 4100]}>
          <sphereGeometry args={[1, 32, 24]} />
          <meshBasicMaterial
            map={starTex}
            side={THREE.BackSide}
            transparent
            opacity={0.14 + galleryDark * 0.32}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
};

// ============================================================================
// S04-S05 World: v6.5 City + Forest Sandbox + 3 Floating Video Screens + 2003 PNAS Caliper
// ============================================================================
const Act1ForestAndCaliper: React.FC<{ frame: number }> = ({ frame }) => {
  // Build v6.5 Terrain + Forest + Left City Skyline (exact v6.5 TerrainGenerator/ForestGenerator API!)
  const world = useMemo(() => {
    const terrain = new TerrainGenerator({
      seed: 14,
      size: 28,
      segments: 128,
      heightScale: 10.2,
      frequency: 0.084,
      octaves: 5,
      erosion: 0.72,
      warp: 0.36,
      valleyBias: 1.12,
      seaLevel: 0.14,
      talus: 0.95,
      talusPasses: 10,
    });
    terrain.build();
    const terrainGeo = terrain.geometry as THREE.BufferGeometry;
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    const normAttr = terrainGeo.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(posAttr.count * 3);
    const minY = terrain.minY;
    const span = Math.max(0.01, terrain.maxY - minY);
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vy = posAttr.getY(i);
      const edgeFade = THREE.MathUtils.smoothstep(vx, -14.0, -10.2);
      const newY = Math.max(0, (vy - minY) * edgeFade);
      posAttr.setY(i, newY);
      const alt = newY / span;
      const ny = normAttr.getY(i);
      const cliff = 1 - THREE.MathUtils.smoothstep(ny, 0.54, 0.85);
      const c = new THREE.Color("#1E462E")
        .lerp(new THREE.Color("#346B3C"), THREE.MathUtils.smoothstep(alt, 0.04, 0.44))
        .lerp(new THREE.Color("#6A914E"), THREE.MathUtils.smoothstep(alt, 0.44, 0.86))
        .lerp(new THREE.Color("#736A5E"), cliff * 0.82);
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    posAttr.needsUpdate = true;
    terrainGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();
    const N = terrain.gridSize;
    for (let i = 0; i < N * N; i++) terrain.heights[i] = posAttr.getY(i);
    terrain.minY = 0;
    terrain.maxY = span;

    const forest = new ForestGenerator({
      seed: 21,
      count: 6500,
      detail: 0,
      radius: 0.24,
      height: 0.66,
      distortion: 0.45,
      sink: 0.08,
      altitudeMin: 0.05,
      altitudeMax: 0.75,
      minSlope: 0.54,
      densityFrequency: 0.13,
      minScale: 0.7,
      maxScale: 1.55,
      castShadow: false,
    });
    forest.build(terrain);
    const forestMesh = forest.mesh as THREE.InstancedMesh;
    forestMesh.material = new THREE.MeshStandardMaterial({
      color: "#4F8A47",
      roughness: 0.88,
      metalness: 0.02,
    });

    // Left-side architectural skyline (clean stepped slate-and-glass towers, zero camera obstruction!)
    const cityGroup = new THREE.Group();
    const towerMat = new THREE.MeshStandardMaterial({
      color: "#6E85A1",
      roughness: 0.42,
      metalness: 0.34,
    });
    const winMat = new THREE.MeshStandardMaterial({
      color: "#9CBAD8",
      emissive: "#E8C988",
      emissiveIntensity: 0.24,
      roughness: 0.25,
    });
    for (let gx = 0; gx < 6; gx++) {
      for (let gz = 0; gz < 5; gz++) {
        const bx = -3.4 - gx * 2.45;
        const bz = -9.5 + gz * 3.8;
        const h = 2.8 + ((gx * 7 + gz * 13) % 9) * 0.92;
        const w = 1.45 + ((gx + gz) % 3) * 0.25;
        const tower = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), towerMat);
        tower.position.set(bx, h / 2, bz);
        cityGroup.add(tower);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(w * 0.88, 0.14, w * 0.88), winMat);
        cap.position.set(bx, h - 0.35, bz);
        cityGroup.add(cap);
      }
    }

    return { terrainGeo, forestMesh, cityGroup };
  }, []);

  // Only visible during S04-S05 + smooth departure into S06 (frames 0..430)
  if (frame > 445) return null;
  const fadeOut = 1.0 - smooth01(frame, 365, 435);

  // S05 Caliper animation (frames 235..360)
  const caliperRise = smooth01(frame, 232, 285);
  const caliperExpand = smooth01(frame, 275, 330); // right dashed bracket expands across forest

  // 3 Floating 16:9 real-video glass screens along the forest flyover path (S04)
  const s04Op = (1.0 - smooth01(frame, 200, 232)) * fadeOut;

  return (
    <group>
      {/* Left City */}
      <primitive object={world.cityGroup} position={[0, -0.1, 0]} />

      {/* Right Forest Sandbox */}
      <group position={[FOREST_CENTER_X, -0.1, 0]}>
        <mesh geometry={world.terrainGeo} receiveShadow>
          <meshStandardMaterial vertexColors roughness={0.86} metalness={0.04} />
        </mesh>
        <primitive object={world.forestMesh} />
      </group>

      {/* Radial-fading ground (zero dead-black horizon!) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.16, 0]}>
        <planeGeometry args={[180, 180]} />
        <shaderMaterial
          transparent
          depthWrite={false}
          vertexShader={`varying vec2 vPos; void main() { vPos = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`}
          fragmentShader={`varying vec2 vPos; void main() { float r = length(vPos); float a = (1.0 - smoothstep(26.0, 74.0, r)) * 0.85; gl_FragColor = vec4(0.06, 0.09, 0.14, a); }`}
        />
      </mesh>

      {/* Steady crimson center divider line (zero blinking!) */}
      <mesh position={[0, 0.06, 0]}>
        <boxGeometry args={[0.14, 0.12, 34]} />
        <meshStandardMaterial color="#B8292F" emissive="#8F1D22" emissiveIntensity={0.45} roughness={0.35} />
      </mesh>

      {/* S04: 3 Floating 3D Real-Video Glass Viewports anchored into the forest canopy */}
      {s04Op > 0.01 && (
        <group>
          {/* Viewport 1: 01 · 结盟权谋 (z = 8.0) */}
          <group position={[11.6, 5.7, 8.2]} rotation={[0, -0.14, 0]}>
            <VideoAtlasScreen
              atlasFile="s04_chimp_1_atlas.jpg"
              width={4.6}
              height={2.58}
              frame={frame}
              warmTint={0.45}
              borderColor="#E6B668"
              opacity={s04Op}
            />
            {/* Slender light anchor down into canopy */}
            <mesh position={[0, -2.9, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 3.2, 8]} />
              <meshBasicMaterial color="#E6B668" transparent opacity={s04Op * 0.45} />
            </mesh>
          </group>

          {/* Viewport 2: 02 · 四年战争 (z = -1.2) */}
          <group position={[15.5, 5.4, -1.2]} rotation={[0, 0.15, 0]}>
            <VideoAtlasScreen
              atlasFile="s04_chimp_2_atlas.jpg"
              width={4.6}
              height={2.58}
              frame={frame}
              startFrameOffset={18}
              warmTint={0.12}
              borderColor="#8AB2D4"
              opacity={s04Op}
            />
            <mesh position={[0, -2.9, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 3.2, 8]} />
              <meshBasicMaterial color="#8AB2D4" transparent opacity={s04Op * 0.45} />
            </mesh>
          </group>

          {/* Viewport 3: 03 · 拥抱与分享 (z = -10.8) */}
          <group position={[12.8, 5.15, -10.8]} rotation={[0, -0.1, 0]}>
            <VideoAtlasScreen
              atlasFile="s04_bonobo_hug_atlas.jpg"
              width={4.8}
              height={2.7}
              frame={frame}
              startFrameOffset={10}
              warmTint={0.78}
              borderColor="#F5C97B"
              opacity={s04Op}
            />
            <mesh position={[0, -2.9, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 3.2, 8]} />
              <meshBasicMaterial color="#F5C97B" transparent opacity={s04Op * 0.5} />
            </mesh>
          </group>
        </group>
      )}

      {/* S05: 2003 PNAS Architectural Classification Caliper rising from crimson center line */}
      {caliperRise > 0.01 && (
        <group position={[0, 0, 2.5]}>
          {/* Rising crimson vertical spine */}
          <mesh position={[0, caliperRise * 4.9, 0]}>
            <boxGeometry args={[0.12, caliperRise * 9.8, 0.12]} />
            <meshStandardMaterial
              color="#D9383E"
              emissive="#A62228"
              emissiveIntensity={0.55}
              transparent
              opacity={fadeOut}
            />
          </mesh>
          {/* Left solid Genus Homo bracket enclosing City side */}
          <mesh position={[-7.2, caliperRise * 9.6, 0]}>
            <boxGeometry args={[14.4, 0.09, 0.09]} />
            <meshBasicMaterial color="#9DC5EA" transparent opacity={caliperRise * fadeOut * 0.85} />
          </mesh>
          <mesh position={[-14.4, caliperRise * 4.8, 0]}>
            <boxGeometry args={[0.09, caliperRise * 9.6, 0.09]} />
            <meshBasicMaterial color="#9DC5EA" transparent opacity={caliperRise * fadeOut * 0.65} />
          </mesh>
          {/* Right amber expansion caliper arm reaching across Forest to include Chimps! */}
          {caliperExpand > 0.01 && (
            <group>
              <mesh position={[caliperExpand * 8.2, 9.6, 0]}>
                <boxGeometry args={[caliperExpand * 16.4, 0.11, 0.11]} />
                <meshBasicMaterial color="#F2B857" transparent opacity={caliperExpand * fadeOut * 0.92} />
              </mesh>
              <mesh position={[caliperExpand * 16.4, 4.8, 0]}>
                <boxGeometry args={[0.11, 9.6, 0.11]} />
                <meshBasicMaterial color="#F2B857" transparent opacity={caliperExpand * fadeOut * 0.85} />
              </mesh>
              {/* Translucent amber glass scan sheet sweeping across forest */}
              <mesh position={[caliperExpand * 8.2, 4.8, 0]}>
                <planeGeometry args={[caliperExpand * 16.4, 9.5]} />
                <meshBasicMaterial
                  color="#F2B857"
                  transparent
                  opacity={caliperExpand * fadeOut * 0.075}
                  side={THREE.DoubleSide}
                  depthWrite={false}
                />
              </mesh>
            </group>
          )}
        </group>
      )}
    </group>
  );
};

// ============================================================================
// S06-S09 Dark Twilight Exhibition Gallery (Species Video Monoliths, 3D Tree,
// Panthera/Equus Archival Plinths, and the Dramatic Homo Crimson Gate Slam!)
// ============================================================================
const Act2GalleryAndCrimsonGate: React.FC<{ frame: number }> = ({ frame }) => {
  // Build sculptural Human silhouette using official PersonGenerator (WebGL override!)
  const humanGeo = useMemo(() => {
    const pGen = new PersonGenerator();
    (pGen as any).material = new THREE.MeshStandardMaterial({ color: "#B8D2EC" });
    pGen.build([new THREE.Matrix4()]);
    return (pGen as any).geometries?.stand || new THREE.CapsuleGeometry(0.35, 1.2, 8, 16);
  }, []);

  // Build 3D Glowing Evolutionary Tube Tree (S07)
  const treeGeos = useMemo(() => {
    // Trunk runs from deep back (z = -17) toward foreground (z = -1)
    const trunk = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.15, -17.5),
        new THREE.Vector3(0.0, 0.15, -11.5),
        new THREE.Vector3(0.8, 0.15, -6.5),
        new THREE.Vector3(1.4, 0.15, -2.5),
      ]),
      40,
      0.13,
      12,
      false
    );
    // Early Gorilla branch splits far back at z = -11.5 -> left (-4.6, z = -4.5)
    const gorillaBranch = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 0.15, -11.5),
        new THREE.Vector3(-2.6, 0.15, -9.2),
        new THREE.Vector3(-4.6, 0.15, -4.5),
      ]),
      32,
      0.085,
      10,
      false
    );
    // Near fork at z = -2.5 -> Human (left-front) + Common Chimp (center-front) + Bonobo (right-front)
    const humanBranch = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.4, 0.15, -2.5),
        new THREE.Vector3(-0.6, 0.15, 0.2),
        new THREE.Vector3(-2.35, 0.15, 2.6),
      ]),
      24,
      0.095,
      10,
      false
    );
    const chimpBranch = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.4, 0.15, -2.5),
        new THREE.Vector3(1.3, 0.15, -0.9),
        new THREE.Vector3(0.7, 0.15, 0.2),
      ]),
      24,
      0.095,
      10,
      false
    );
    const bonoboBranch = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.4, 0.15, -2.5),
        new THREE.Vector3(3.1, 0.15, -1.2),
        new THREE.Vector3(4.5, 0.15, 0.2),
      ]),
      24,
      0.095,
      10,
      false
    );
    return { trunk, gorillaBranch, humanBranch, chimpBranch, bonoboBranch };
  }, []);

  if (frame < 340) return null;

  // S06 animation progress
  const s06Rise = smooth01(frame, 375, 425);
  const gorillaRecede = smooth01(frame, 442, 495);
  const chimpHighlight = smooth01(frame, 480, 525);

  // S07 evolutionary tree reveal
  const treeReveal = smooth01(frame, 550, 610);

  // S08 Panthera (Lion+Tiger) & Equus (Horse+Zebra) archival clasps
  const pantheraClose = smooth01(frame, 755, 795);
  const pantheraLocked = easeOut01(frame, 788, 815);
  const equusClose = smooth01(frame, 888, 928);
  const equusLocked = easeOut01(frame, 920, 948);

  // S09 Homo Plinth + CRIMSON GATE SLAM at frame 1060!
  const chimpApproach = smooth01(frame, 1005, 1058);
  const gateSlam = easeOut01(frame, 1054, 1066); // crisp 0.4s vertical slam
  // Elastic tether recoil when Chimp hits the crimson gate at frame 1060
  const recoilT = easeOut01(frame, 1060, 1098);
  const chimpX = THREE.MathUtils.lerp(4.4, 1.95, chimpApproach) + recoilT * 2.35;

  return (
    <group position={[0, 0, STAGE_Z]}>
      {/* Sleek reflective dark slate exhibition floor spanning x = -15..+75 */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[28, -0.02, -4]}>
        <planeGeometry args={[120, 56]} />
        <meshStandardMaterial color="#0A101B" roughness={0.34} metalness={0.45} />
      </mesh>
      {/* Subtle architectural reference grid lines on floor */}
      <gridHelper args={[110, 44, "#1C2E45", "#121D2D"]} position={[28, 0.0, -4]} />

      {/* ================================================================ */}
      {/* S06 & S07: 3 Real-Video 3:4 Species Monoliths + 3D Evolutionary Tree */}
      {/* ================================================================ */}
      <group>
        {/* Left: Gorilla — dims & glides back into deep Z */}
        <group position={[-4.6, s06Rise * 3.25 - 1.2 + 1.2, -gorillaRecede * 4.5]}>
          <VideoAtlasScreen
            atlasFile="s06_gorilla_atlas.jpg"
            width={3.1}
            height={4.15}
            frame={frame}
            dimFactor={1.0 - gorillaRecede * 0.56}
            warmTint={0.1}
            borderColor={gorillaRecede > 0.3 ? "#5A6578" : "#94B8D8"}
            opacity={s06Rise}
            showStrike={smooth01(frame, 452, 488)}
          />
        </group>

        {/* Center: Common Chimpanzee — slides slightly forward & lights warm gold rim */}
        <group position={[0.7, s06Rise * 3.25, chimpHighlight * 0.5]}>
          <VideoAtlasScreen
            atlasFile="s06_chimp_atlas.jpg"
            width={3.2}
            height={4.28}
            frame={frame}
            startFrameOffset={8}
            dimFactor={1.0}
            warmTint={0.25 + chimpHighlight * 0.35}
            borderColor={chimpHighlight > 0.2 ? "#F2BE68" : "#94B8D8"}
            opacity={s06Rise}
          />
        </group>

        {/* Right: Bonobo — slides slightly forward & lights warm gold rim */}
        <group position={[4.5, s06Rise * 3.25, chimpHighlight * 0.5]}>
          <VideoAtlasScreen
            atlasFile="s06_bonobo_atlas.jpg"
            width={3.2}
            height={4.28}
            frame={frame}
            startFrameOffset={15}
            dimFactor={1.0}
            warmTint={0.3 + chimpHighlight * 0.4}
            borderColor={chimpHighlight > 0.2 ? "#F2BE68" : "#94B8D8"}
            opacity={s06Rise}
          />
        </group>

        {/* S07: 3D Glowing Evolutionary Tube Tree + Human Sculpture on Foreground Fork */}
        {treeReveal > 0.01 && (
          <group>
            <mesh geometry={treeGeos.trunk}>
              <meshStandardMaterial
                color="#5AA8EA"
                emissive="#2B6CA3"
                emissiveIntensity={0.5 * treeReveal}
                transparent
                opacity={treeReveal}
              />
            </mesh>
            <mesh geometry={treeGeos.gorillaBranch}>
              <meshStandardMaterial
                color="#6D7C91"
                emissive="#3A475A"
                emissiveIntensity={0.3 * treeReveal}
                transparent
                opacity={treeReveal * 0.72}
              />
            </mesh>
            <mesh geometry={treeGeos.humanBranch}>
              <meshStandardMaterial
                color="#79C0FF"
                emissive="#3E8ED0"
                emissiveIntensity={0.6 * treeReveal}
                transparent
                opacity={treeReveal}
              />
            </mesh>
            <mesh geometry={treeGeos.chimpBranch}>
              <meshStandardMaterial
                color="#F2BE68"
                emissive="#A67428"
                emissiveIntensity={0.55 * treeReveal}
                transparent
                opacity={treeReveal}
              />
            </mesh>
            <mesh geometry={treeGeos.bonoboBranch}>
              <meshStandardMaterial
                color="#F2BE68"
                emissive="#A67428"
                emissiveIntensity={0.55 * treeReveal}
                transparent
                opacity={treeReveal}
              />
            </mesh>
            {/* Node spheres at key divergence forks */}
            <mesh position={[0.0, 0.18, -11.5]}>
              <sphereGeometry args={[0.24, 16, 16]} />
              <meshBasicMaterial color="#8A9AB0" transparent opacity={treeReveal * 0.85} />
            </mesh>
            <mesh position={[1.4, 0.18, -2.5]}>
              <sphereGeometry args={[0.28, 16, 16]} />
              <meshBasicMaterial color="#F2BE68" transparent opacity={treeReveal} />
            </mesh>
            {/* Sculptural Human figure standing at the near foreground fork (-2.35, 0, 2.6) */}
            <group position={[-2.35, 0.05, 2.6]} scale={[1.35 * treeReveal, 1.35 * treeReveal, 1.35 * treeReveal]}>
              <mesh geometry={humanGeo}>
                <meshStandardMaterial
                  color="#9EC8EE"
                  emissive="#3B6E9C"
                  emissiveIntensity={0.38}
                  roughness={0.35}
                  metalness={0.3}
                />
              </mesh>
              <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
                <ringGeometry args={[0.45, 0.54, 32]} />
                <meshBasicMaterial color="#79C0FF" transparent opacity={treeReveal * 0.8} side={THREE.DoubleSide} />
              </mesh>
            </group>
          </group>
        )}
      </group>

      {/* ================================================================ */}
      {/* S08 PLINTH 1 (x = +24): Panthera (Lion + Tiger lock into same genus) */}
      {/* ================================================================ */}
      <group position={[24.0, 0, 0]}>
        {/* Architectural glass archive base */}
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[7.8, 0.28, 3.2]} />
          <meshStandardMaterial color="#152236" roughness={0.3} metalness={0.5} />
        </mesh>
        {/* Glowing white archival lock frame around both cards */}
        <mesh position={[0, 3.15, -0.25]}>
          <boxGeometry args={[6.9, 4.75, 0.04]} />
          <meshBasicMaterial color="#DCEBFF" transparent opacity={pantheraLocked * 0.12} />
        </mesh>
        <mesh position={[0, 5.55, -0.2]}>
          <boxGeometry args={[6.9, 0.05, 0.05]} />
          <meshBasicMaterial color="#E6F1FF" transparent opacity={0.3 + pantheraLocked * 0.65} />
        </mesh>
        {/* Lion (left -> glides to -1.62) */}
        <group position={[THREE.MathUtils.lerp(-3.5, -1.62, pantheraClose), 3.15, 0]}>
          <VideoAtlasScreen
            atlasFile="s08_lion_atlas.jpg"
            width={2.95}
            height={3.95}
            frame={frame}
            warmTint={0.5}
            borderColor={pantheraLocked > 0.4 ? "#F5E4BE" : "#94B8D8"}
          />
        </group>
        {/* Tiger (right -> glides to +1.62) */}
        <group position={[THREE.MathUtils.lerp(3.5, 1.62, pantheraClose), 3.15, 0]}>
          <VideoAtlasScreen
            atlasFile="s08_tiger_atlas.jpg"
            width={2.95}
            height={3.95}
            frame={frame}
            startFrameOffset={12}
            warmTint={0.5}
            borderColor={pantheraLocked > 0.4 ? "#F5E4BE" : "#94B8D8"}
          />
        </group>
      </group>

      {/* ================================================================ */}
      {/* S08 PLINTH 2 (x = +40): Equus (Horse + Zebra lock into same genus) */}
      {/* ================================================================ */}
      <group position={[40.0, 0, 0]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[7.8, 0.28, 3.2]} />
          <meshStandardMaterial color="#152236" roughness={0.3} metalness={0.5} />
        </mesh>
        <mesh position={[0, 3.15, -0.25]}>
          <boxGeometry args={[6.9, 4.75, 0.04]} />
          <meshBasicMaterial color="#DCEBFF" transparent opacity={equusLocked * 0.12} />
        </mesh>
        <mesh position={[0, 5.55, -0.2]}>
          <boxGeometry args={[6.9, 0.05, 0.05]} />
          <meshBasicMaterial color="#E6F1FF" transparent opacity={0.3 + equusLocked * 0.65} />
        </mesh>
        {/* Horse */}
        <group position={[THREE.MathUtils.lerp(-3.5, -1.62, equusClose), 3.15, 0]}>
          <VideoAtlasScreen
            atlasFile="s08_horse_atlas.jpg"
            width={2.95}
            height={3.95}
            frame={frame}
            warmTint={0.35}
            borderColor={equusLocked > 0.4 ? "#F5E4BE" : "#94B8D8"}
          />
        </group>
        {/* Zebra */}
        <group position={[THREE.MathUtils.lerp(3.5, 1.62, equusClose), 3.15, 0]}>
          <VideoAtlasScreen
            atlasFile="s08_zebra_atlas.jpg"
            width={2.95}
            height={3.95}
            frame={frame}
            startFrameOffset={6}
            warmTint={0.25}
            borderColor={equusLocked > 0.4 ? "#F5E4BE" : "#94B8D8"}
          />
        </group>
      </group>

      {/* ================================================================ */}
      {/* S09 PLINTH 3 (x = +56): Homo Archive — CRIMSON GATE SLAMS DOWN!  */}
      {/* ================================================================ */}
      <group position={[56.0, 0, 0]}>
        <mesh position={[0, 0.14, 0]}>
          <boxGeometry args={[9.2, 0.28, 3.6]} />
          <meshStandardMaterial color="#152236" roughness={0.3} metalness={0.5} />
        </mesh>

        {/* Left: Seated Human architectural glass monolith + PersonGenerator sculpture */}
        <group position={[-1.95, 3.15, 0]}>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[3.1, 4.15, 0.08]} />
            <meshStandardMaterial color="#132238" roughness={0.25} metalness={0.4} transparent opacity={0.85} />
          </mesh>
          <mesh position={[0, 2.08, 0.01]}>
            <boxGeometry args={[3.1, 0.03, 0.03]} />
            <meshBasicMaterial color="#9DC5EA" />
          </mesh>
          <mesh position={[0, -2.08, 0.01]}>
            <boxGeometry args={[3.1, 0.03, 0.03]} />
            <meshBasicMaterial color="#9DC5EA" />
          </mesh>
          <group position={[0, -1.35, 0.35]} scale={[1.65, 1.65, 1.65]}>
            <mesh geometry={humanGeo}>
              <meshStandardMaterial
                color="#B8D8F8"
                emissive="#3A6E9E"
                emissiveIntensity={0.35}
                roughness={0.3}
                metalness={0.35}
              />
            </mesh>
          </group>
        </group>

        {/* Right: Common Chimpanzee real-video card sliding in -> bounced back by Crimson Gate! */}
        <group position={[chimpX, 3.15, 0]}>
          <VideoAtlasScreen
            atlasFile="s06_chimp_atlas.jpg"
            width={2.95}
            height={3.95}
            frame={frame}
            startFrameOffset={4}
            warmTint={0.3}
            borderColor={gateSlam > 0.5 ? "#D9444B" : "#F2BE68"}
          />
        </group>

        {/* THE CRIMSON ARCHITECTURAL CLIPPING GATE (slams down from y=+14 to y=3.6 at frame 1060) */}
        {gateSlam > 0.005 && (
          <group position={[0.15, THREE.MathUtils.lerp(14.5, 3.6, gateSlam), 0.1]}>
            {/* Translucent ruby glass barrier slab */}
            <mesh>
              <boxGeometry args={[0.11, 7.2, 4.2]} />
              <meshStandardMaterial
                color="#B81D24"
                emissive="#8F141A"
                emissiveIntensity={0.55}
                roughness={0.18}
                metalness={0.3}
                transparent
                opacity={0.74}
              />
            </mesh>
            {/* Front luminous crimson leading edge (same visual motif as v6.5 divider!) */}
            <mesh position={[0, 0, 2.12]}>
              <boxGeometry args={[0.14, 7.2, 0.06]} />
              <meshBasicMaterial color="#F24B52" />
            </mesh>
          </group>
        )}

        {/* Subtle floor impact shockwave ring on frame 1060 */}
        {frame >= 1060 && frame < 1105 && (
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0.15, 0.3, 0.1]}
            scale={[1 + (frame - 1060) * 0.22, 1 + (frame - 1060) * 0.22, 1]}
          >
            <ringGeometry args={[0.44, 0.49, 48]} />
            <meshBasicMaterial
              color="#E84850"
              transparent
              opacity={Math.max(0, 1 - (frame - 1060) / 45) * 0.65}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
      </group>
    </group>
  );
};

// ============================================================================
// Scene Rig: Lighting, RoomEnvironment IBL, EffectComposer + Camera Sync
// ============================================================================
const SceneRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { gl, scene, camera, size } = useThree();

  const { composer, envTex, pmrem } = useMemo(() => {
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.05;
    const p = new THREE.PMREMGenerator(gl);
    const env = p.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;

    const rt = new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const comp = new EffectComposer(gl, rt);
    comp.setPixelRatio(gl.getPixelRatio());
    comp.setSize(size.width, size.height);
    comp.addPass(new RenderPass(scene, camera));
    const bloom = new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.14, 0.42, 0.96);
    comp.addPass(bloom);
    comp.addPass(new OutputPass());
    return { composer: comp, envTex: env, pmrem: p };
  }, [gl, scene, camera, size.width, size.height]);

  useEffect(() => {
    return () => {
      composer.dispose();
      envTex.dispose();
      pmrem.dispose();
    };
  }, [composer, envTex, pmrem]);

  // Synchronous camera update (same pattern as v6.5 MatchCutCameraRigV65)
  const { camPos, lookAt } = getCameraState(frame);
  camera.position.copy(camPos);
  camera.lookAt(lookAt);
  camera.updateMatrixWorld();

  useFrame(() => {
    composer.render();
  }, 1);

  const galleryDark = smooth01(frame, 360, 440);
  const fogColor = useMemo(() => {
    return new THREE.Color("#23344A").lerp(new THREE.Color("#070C15"), galleryDark);
  }, [galleryDark]);

  return (
    <>
      <color attach="background" args={[fogColor.getStyle()]} />
      <fog attach="fog" args={[fogColor.getStyle(), 36, 135]} />
      <hemisphereLight args={["#BBD4F2", "#1A2636", 0.72 - galleryDark * 0.22]} />
      <directionalLight position={[28, 34, 24]} intensity={1.75 - galleryDark * 0.45} color="#FFF1D8" />
      <directionalLight position={[-22, 18, -32]} intensity={0.75} color="#7CB3E8" />
      {/* Dedicated gallery rim lights for S06-S09 plinths */}
      <directionalLight position={[32, 16, STAGE_Z + 18]} intensity={1.15 * galleryDark} color="#E8F1FF" />
      <TwilightSky frame={frame} />
      <Act1ForestAndCaliper frame={frame} />
      <Act2GalleryAndCrimsonGate frame={frame} />
    </>
  );
};

// ============================================================================
// Safe-Zone Swiss Documentary Overlay (Bottom >= 18%, Left/Right >= 8%, Zero Black Boxes!)
// ============================================================================
const OverlayTypography: React.FC<{ frame: number }> = ({ frame }) => {
  // Determine active shot caption & subtle contextual badge
  let topTag = "";
  let headline = "";
  let sub = "";
  let accent = "#F2BE68";

  if (frame < 72) {
    topTag = "01 · 结盟权谋";
    headline = "它们留在森林里——却照样拉帮结派搞宫斗";
    sub = "荷兰阿纳姆 · 真实灵长类政治记录";
  } else if (frame < 142) {
    topTag = "02 · 四年战争";
    headline = "发动长达四年的有组织战争";
    sub = "1974–1978 坦桑尼亚贡贝 · 静默巡逻伏击";
    accent = "#8AB8E6";
  } else if (frame < 210) {
    topTag = "03 · 拥抱与分享";
    headline = "甚至懂得用拥抱和分享平息冲突";
    sub = "刚果河对岸 · 倭黑猩猩真实安慰影像（PLOS ONE）";
    accent = "#F5C97B";
  } else if (frame < 360) {
    topTag = "WILDMAN ET AL., PNAS · 2003";
    headline = "早在 2003 年，科学家就正式提议：把黑猩猩划进“人属”";
    sub = "Genus Homo 扩张提案 · 基因相似度 99.4%";
    accent = "#F2B857";
  } else if (frame < 540) {
    topTag = "SPECIES CLARIFICATION · 物种纠偏";
    headline = "不是宽肩的大猩猩，而是普通黑猩猩与倭黑猩猩";
    sub = "排除 Gorilla（左）  ·  保留 Pan troglodytes / Pan paniscus";
    accent = "#F2BE68";
  } else if (frame < 690) {
    topTag = "EVOLUTIONARY DEPTH · 演化分叉尺度";
    headline = "黑猩猩跟人类的血缘，比它跟大猩猩还要亲";
    sub = "远景 ~800–1000 万年前分叉（大猩猩）  ·  近景 ~600 万年前（人 & 黑猩猩同枝）";
    accent = "#79C0FF";
  } else if (frame < 825) {
    topTag = "TAXONOMY · 豹属 PANTHERA";
    headline = "狮子和老虎长得完全不像，照样写在同一本“家族户口本”";
    sub = "Panthera leo + Panthera tigris  →  同属归档";
    accent = "#DCEBFF";
  } else if (frame < 960) {
    topTag = "TAXONOMY · 马属 EQUUS";
    headline = "马和斑马花纹都不一样，依然算作同一属";
    sub = "Equus caballus + Equus zebra  →  同属归档";
    accent = "#DCEBFF";
  } else if (frame < 1060) {
    topTag = "GENUS HOMO · 人属档案";
    headline = "可偏偏轮到人类自己——黑猩猩亲到这个份上";
    sub = "Homo sapiens + Pan troglodytes";
    accent = "#F2BE68";
  } else {
    const yr = Math.round(interpolate(frame, [1065, 1145], [2003, 2026], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
    topTag = `GENUS HOMO · ${yr} · 拒之门外`;
    headline = frame < 1145 ? "二十多年过去，人类却死活不肯把它写进自己的户口本" : "我们到底在怕什么？";
    sub = frame < 1145 ? "2003 → 2026  ·  那条 0.6% 的红线依然横在门前" : "进入第三幕 · 荷兰阿纳姆 / 坦桑尼亚贡贝 / 刚果河";
    accent = "#F24B52";
  }

  // Soft fade near shot boundaries
  const endFade = 1.0 - smooth01(frame, 1215, 1260);

  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        fontFamily: '"PingFang SC", "Noto Sans SC", "Inter", sans-serif',
        opacity: endFade,
      }}
    >
      {/* Top-left subtle documentary chapter indicator (inside 8% horizontal safe zone) */}
      <div
        style={{
          position: "absolute",
          top: "7.5%",
          left: "8.2%",
          display: "flex",
          alignItems: "center",
          gap: 12,
        }}
      >
        <div style={{ width: 22, height: 2, backgroundColor: accent }} />
        <span
          style={{
            color: accent,
            fontSize: 18,
            fontWeight: 600,
            letterSpacing: "0.14em",
            textShadow: "0 2px 10px rgba(0,0,0,0.75)",
          }}
        >
          {topTag}
        </span>
      </div>

      {/* Bottom safe-zone Swiss typography (bottom >= 18% = 195px from bottom!) */}
      <div
        style={{
          position: "absolute",
          bottom: "18.5%",
          left: "8.2%",
          right: "8.2%",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          gap: 8,
        }}
      >
        <div
          style={{
            color: "#F4F8FC",
            fontSize: frame >= 1145 ? 46 : 36,
            fontWeight: 700,
            letterSpacing: "0.02em",
            lineHeight: 1.28,
            textShadow: "0 3px 18px rgba(0,0,0,0.88), 0 1px 4px rgba(0,0,0,0.95)",
          }}
        >
          {headline}
        </div>
        <div
          style={{
            color: "rgba(214, 228, 244, 0.86)",
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: "0.06em",
            textShadow: "0 2px 12px rgba(0,0,0,0.9)",
          }}
        >
          {sub}
        </div>
      </div>

      {/* Final smooth fade-to-dark into Act 3 starfield */}
      {frame > 1210 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "#04070D",
            opacity: smooth01(frame, 1210, 1260),
          }}
        />
      )}
    </AbsoluteFill>
  );
};

// ============================================================================
// Root Composition Export (Preloads all 10 wildlife video atlases BEFORE mounting ThreeCanvas!)
// ============================================================================
export const S04ToS09UpperHalf: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const [atlasMap, setAtlasMap] = useState<Record<string, THREE.Texture> | null>(null);
  const [preloadHandle] = useState(() => delayRender("preload-all-wildlife-atlases"));

  useEffect(() => {
    let cancelled = false;
    Promise.all(
      ATLAS_FILES.map(
        (file) =>
          new Promise<[string, THREE.Texture | null]>((resolve) => {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.onload = () => {
              const t = new THREE.Texture(img);
              t.colorSpace = THREE.NoColorSpace;
              t.minFilter = THREE.LinearFilter;
              t.magFilter = THREE.LinearFilter;
              t.generateMipmaps = false;
              t.needsUpdate = true;
              resolve([file, t]);
            };
            img.onerror = () => resolve([file, null]);
            img.src = staticFile(`wildlife/${file}`);
          })
      )
    ).then((entries) => {
      if (cancelled) return;
      const map: Record<string, THREE.Texture> = {};
      for (const [k, v] of entries) {
        if (v) map[k] = v;
      }
      setAtlasMap(map);
      continueRender(preloadHandle);
    });
    return () => {
      cancelled = true;
    };
  }, [preloadHandle]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#070C15" }}>
      <Audio src={staticFile("s04_s09_audio.wav")} />
      {atlasMap && (
        <ThreeCanvas
          width={width}
          height={height}
          camera={{ fov: 42, near: 0.1, far: 8000 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
        >
          <AtlasContext.Provider value={atlasMap}>
            <SceneRig frame={frame} />
          </AtlasContext.Provider>
        </ThreeCanvas>
      )}
      <OverlayTypography frame={frame} />
    </AbsoluteFill>
  );
};

export const S04_S09_DURATION = TOTAL_FRAMES;
