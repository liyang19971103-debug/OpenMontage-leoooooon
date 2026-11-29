import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { C, FPS, W, H, sec, Overlays, kickPulse, seeded } from "./lib/core";
import { Captions, VoClip } from "./lib/captions";
import { TIMELINE } from "./lib/data.gen";
import { S01Hook } from "./scenes/S01_Hook";
import { S02Anchor } from "./scenes/S02_Anchor";
import { SBelike, SB1Pillow, SB2Replay, SB3Clock, SB4Music, SB5Phone, SReveal } from "./scenes/S02_Night";
import { S03Paradox } from "./scenes/S03_Paradox";
import { S04Autonomic } from "./scenes/S04_Autonomic";
import { S05Scale } from "./scenes/S05_Scale";
import { S06Override } from "./scenes/S06_Override";
import { S07Rename } from "./scenes/S07_Rename";
import { S08Permit } from "./scenes/S08_Permit";
import { S09Kpi } from "./scenes/S09_Kpi";
import { S10Release } from "./scenes/S10_Release";

// ----------------------------------------------------------------------------
// 《越努力，越睡不着》 — atelier composition, 1080×1920 @ 30 fps, 108 s.
// Everything (scene cuts, text hits, flashes, pulses) sits on the 120 BPM grid
// defined in timeline.json; the score in public/music.wav is synthesized from
// the same file, so picture and music cannot drift.
// ----------------------------------------------------------------------------

export type SceneProps = {
  vo: VoClip[]; // written by audio/prepare_audio.py after TTS
  musicVolume: number; // music bed level with no VO
  duckTo: number; // music level under VO
  sfxVolume: number;
  voVolume: number;
  showCaptions: boolean;
};

export const defaultSceneProps: SceneProps = {
  vo: [],
  musicVolume: 0.55,
  duckTo: 0.2,
  sfxVolume: 0.7,
  voVolume: 0.92,
  showCaptions: true,
};

const SCENES: Record<string, React.FC<{ at: number }>> = {
  s01_hook: S01Hook,
  s01b_belike: SBelike,
  s02_b1_pillow: SB1Pillow,
  s03_b2_replay: SB2Replay,
  s04_b3_clock: SB3Clock,
  s05_b4_music: SB4Music,
  s06_b5_phone: SB5Phone,
  s07_reveal: SReveal,
  s08_rx: S02Anchor,
  s09_paradox: S03Paradox,
  s10_autonomic: S04Autonomic,
  s11_scale: S05Scale,
  s12_test: S06Override,
  s13_truth: S07Rename,
  s14_permit: S08Permit,
  s15_task: S09Kpi,
  s16_release: S10Release,
};

/** 4-frame signal-tear on every scene cut (except into the 35.5 s blackout). */
const CutTear: React.FC = () => {
  const f = useCurrentFrame();
  let d = 99;
  for (const s of TIMELINE.scenes) if (s.start > 0) d = Math.min(d, Math.abs(f - sec(s.start)));
  if (d > 2) return null;
  const amt = 1 - d / 3;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 9 }).map((_, i) => {
        const r = (k: string) => seeded(`tear-${f}-${i}-${k}`);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (r("x") - 0.5) * 300,
              top: r("y") * H,
              width: W * (0.6 + r("w") * 0.8),
              height: 8 + r("h") * 70,
              background: r("c") > 0.5 ? C.cyan : C.red,
              opacity: 0.55 * amt,
              mixBlendMode: "screen",
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

export const Scene: React.FC<SceneProps> = (props) => {
  const p = { ...defaultSceneProps, ...props };
  const f = useCurrentFrame();
  const k = kickPulse(f);
  const hasVo = p.vo.length > 0;

  const musicVol = (fr: number) => {
    if (!hasVo) return p.musicVolume;
    const t = fr / FPS;
    let duck = 0;
    for (const v of p.vo) {
      const a = interpolate(t, [v.start - 0.12, v.start, v.start + v.duration, v.start + v.duration + 0.25], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duck = Math.max(duck, a);
    }
    return p.musicVolume + (p.duckTo - p.musicVolume) * duck;
  };

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <AbsoluteFill style={{ transform: `scale(${1 + k * 0.006})` }}>
        {TIMELINE.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = sec(s.start);
          return (
            <Sequence key={s.id} from={from} durationInFrames={sec(s.end) - from} name={s.id}>
              <Comp at={from} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <CutTear />
      {p.showCaptions && <Captions vo={p.vo} />}
      <Overlays />

      <Audio src={staticFile("music.wav")} volume={musicVol} />
      <Audio src={staticFile("sfx.wav")} volume={p.sfxVolume} />
      {p.vo.map((v) => (
        <Sequence key={v.id} from={Math.round(v.start * FPS)} durationInFrames={Math.ceil((v.duration + 0.3) * FPS)} name={`vo-${v.id}`}>
          <Audio src={staticFile(v.file)} volume={p.voVolume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async () => ({
  durationInFrames: Math.round(TIMELINE.duration_s * FPS),
  fps: FPS,
  width: W,
  height: H,
});
