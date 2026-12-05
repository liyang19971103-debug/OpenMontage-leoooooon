import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { Rig, project, PCam } from "../three/Rig";
import { buildRock } from "../three/rock";
import { Probe } from "../three/Probe";
import { Stars } from "../Stars";
import { Subtitle, TopTag, FilmFinish } from "../UI";
import { W, H, C, FONT_MONO, FONT_CN, SAFE } from "../theme";
import { ensureFonts } from "../fonts";

// Camera locked to the asteroid's rotating frame: rock + probe hold still, the sky wheels past.
const cam: PCam = { pos: [9, 60, 50], look: [0, 30, 0], fov: 50 };
const PROBE: [number, number, number] = [0, 43, 0];

export const F2Sync: React.FC = () => {
  ensureFonts("转得跟它一模一样，才敢往下贴。高度相对转速同步锁定自主导航天问二号小行星采样");
  const f = useCurrentFrame();
  const geo = useMemo(() => buildRock({ kind: "elongated", seed: 5, radius: 12, detail: 128, craters: 6, boulders: 140, albedo: [0.13, 0.122, 0.112] }), []);
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, metalness: 0 }), []);
  const head = project(cam, [PROBE[0] + 0.3, PROBE[1] - 2.35, PROBE[2] + 0.2]);
  const ground = project(cam, [0.3, 10.6, 0.2]);
  const ticks = Array.from({ length: 7 }, (_, i) => i / 6);
  return (
    <AbsoluteFill>
      <Stars seed={9} count={380} trail={0.07} cx={W * 0.62} cy={-260} squash={0.55} />
      <ThreeCanvas width={W} height={H} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} shadows>
        <Rig cam={cam} bloom={0.55} shadows />
        <ambientLight intensity={0.02} />
        <directionalLight position={[-40, 80, 30]} intensity={3.6} color="#fff4e6" castShadow
          shadow-mapSize-width={4096} shadow-mapSize-height={4096} shadow-camera-left={-40} shadow-camera-right={40}
          shadow-camera-top={40} shadow-camera-bottom={-40} shadow-camera-near={10} shadow-camera-far={200} shadow-bias={-0.0004} />
        <mesh geometry={geo} material={mat} rotation={[0.08, 0.35, 0.02]} receiveShadow castShadow />
        <Probe position={PROBE} rotationY={0.15 + f * 0} />
      </ThreeCanvas>
      {/* altimeter */}
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        <line x1={head.x} y1={head.y + 6} x2={ground.x} y2={ground.y} stroke={C.accent} strokeWidth={1.6} strokeDasharray="6 8" />
        {ticks.map((t) => {
          const y = head.y + 6 + (ground.y - head.y - 6) * t;
          return <line key={t} x1={head.x - 10} y1={y} x2={head.x + 10} y2={y} stroke={C.accent} strokeWidth={1.4} opacity={0.8} />;
        })}
        <circle cx={ground.x} cy={ground.y} r={5} fill="none" stroke={C.accent} strokeWidth={2} />
      </svg>
      <div style={{ position: "absolute", left: head.x + 34, top: (head.y + ground.y) / 2 - 40, fontFamily: FONT_MONO, color: C.accent }}>
        <div style={{ fontSize: 22, letterSpacing: "0.12em", opacity: 0.85 }}>ALT</div>
        <div style={{ fontSize: 60, fontWeight: 300, lineHeight: 1 }}>30.0<span style={{ fontSize: 30 }}> m</span></div>
      </div>
      {/* telemetry block */}
      <div style={{ position: "absolute", right: 64, top: 300, textAlign: "right", fontFamily: FONT_MONO, color: C.text, fontSize: 24, lineHeight: 1.9, letterSpacing: "0.06em" }}>
        {[["相对转速", "0.00 °/s"], ["姿态", "已匹配"], ["导航", "自主"]].map(([k, v]) => (
          <div key={k} style={{ display: "flex", gap: 24, justifyContent: "flex-end" }}>
            <span style={{ fontFamily: FONT_CN, color: C.textDim, width: 120 }}>{k}</span><span>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 10, display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 12, color: C.accent }}>
          <div style={{ width: 10, height: 10, borderRadius: 5, background: C.accent, boxShadow: `0 0 12px ${C.accent}` }} />
          <span style={{ fontWeight: 500 }}>SYNC LOCK</span>
        </div>
      </div>
      <TopTag />
      <Subtitle lines={["转得跟它一模一样，", "才敢往下贴。"]} />
      <FilmFinish />
    </AbsoluteFill>
  );
};
