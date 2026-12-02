import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { C, FPS, W, H, sec, Overlays, kickPulseReal, FontLoader } from "./lib/core";
import { Captions, VoClip } from "./lib/captions";
import { TIMELINE } from "./lib/data.gen";
import { S01News } from "./scenes/S01_News";
import { S02Quote } from "./scenes/S02_Quote";
import { S03Market } from "./scenes/S03_Market";
import { S04Mirror } from "./scenes/S04_Mirror";
import { S05Crowd } from "./scenes/S05_Crowd";
import { S06Buffett } from "./scenes/S06_Buffett";
import { S07Life } from "./scenes/S07_Life";
import { S08Tribute } from "./scenes/S08_Tribute";

// ----------------------------------------------------------------------------
// 《别人恐惧时，我贪婪》 — atelier composition, 1920×1080 @ 30 fps, ≈75 s.
// Every cut, word slam, pulse and SFX sits on the 95 BPM grid in timeline.json
// (built by tools/build_timeline.py from Doubao word timestamps); the score in
// public/music.wav is synthesized from the same file, so picture, words and
// music cannot drift.
// ----------------------------------------------------------------------------

export type SceneProps = {
  vo: VoClip[]; // narration clips (audio/prepare_props.py)
  musicFile: string; // swap in your own track (public/…) if you like
  musicVolume: number; // music bed level with no VO
  duckTo: number; // music level under VO
  sfxVolume: number;
  voVolume: number;
  showCaptions: boolean;
};

export const defaultSceneProps: SceneProps = {
  vo: [],
  musicFile: "music.wav",
  musicVolume: 0.62,
  duckTo: 0.3,
  sfxVolume: 0.55,
  voVolume: 1.0,
  showCaptions: true,
};

const SCENES: Record<string, React.FC<{ at: number }>> = {
  s01_news: S01News,
  s02_quote: S02Quote,
  s03_market: S03Market,
  s04_mirror: S04Mirror,
  s05_crowd: S05Crowd,
  s06_buffett: S06Buffett,
  s07_life: S07Life,
  s08_tribute: S08Tribute,
};

/** 3-frame warm flash on every hard cut (a light leak, not a glitch — this film is gentle) */
const CutFlash: React.FC = () => {
  const f = useCurrentFrame();
  let d = 99;
  for (const s of TIMELINE.scenes) if (s.start > 0) d = Math.min(d, f - sec(s.start));
  if (d < 0 || d > 4) return null;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        background: "radial-gradient(ellipse 70% 60% at 50% 50%, rgba(255,214,150,0.22), transparent 70%)",
        opacity: 1 - d / 5,
        mixBlendMode: "screen",
      }}
    />
  );
};

export const Scene: React.FC<SceneProps> = (props) => {
  const p = { ...defaultSceneProps, ...props };
  const f = useCurrentFrame();
  const k = kickPulseReal(f);
  const hasVo = p.vo.length > 0;

  const musicVol = (fr: number) => {
    if (!hasVo) return p.musicVolume;
    const t = fr / FPS;
    let duck = 0;
    for (const v of p.vo) {
      const a = interpolate(t, [v.start - 0.15, v.start, v.start + v.duration, v.start + v.duration + 0.3], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duck = Math.max(duck, a);
    }
    return p.musicVolume + (p.duckTo - p.musicVolume) * duck;
  };

  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <FontLoader />
      <AbsoluteFill style={{ transform: `scale(${1 + k * 0.004})` }}>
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
      <CutFlash />
      {p.showCaptions && <Captions vo={p.vo} />}
      <Overlays />

      <Audio src={staticFile(p.musicFile)} volume={musicVol} />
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
