import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { C, FPS, W, H, sec, Overlays, FontLoader, SplitFilters, shake, prog, ease, decay } from "./lib/core";
import { Captions, VoClip } from "./lib/captions";
import { TIMELINE } from "./lib/data.gen";
import { SCENES } from "./scenes";

// ----------------------------------------------------------------------------
// 《巴菲特刚走两天，比特币跌出天际》 — atelier composition, 1080×1920 @ 30 fps, 71.5 s.
// One clock: timeline.json (120 BPM, 1 beat = 15 frames). Scene cuts sit on beats,
// slams sit on the spoken frame of their word (Doubao timestamps), and the synthesized
// score + SFX are rendered from the same file — picture, words and music cannot drift.
// ----------------------------------------------------------------------------

export type SceneProps = {
  vo: VoClip[];
  musicFile: string;
  musicVolume: number;
  duckTo: number;
  sfxVolume: number;
  voVolume: number;
  showCaptions: boolean;
};

export const defaultSceneProps: SceneProps = {
  vo: [],
  musicFile: "music.wav",
  musicVolume: 0.36,
  duckTo: 0.1,
  sfxVolume: 0.75,
  voVolume: 1.0,
  showCaptions: true,
};

/** every cut: 2-frame white-hot flash + the new shot punches in from 1.08× */
const cutPunch = (f: number) => {
  let d = 99;
  for (const s of TIMELINE.scenes) if (s.start > 0) d = Math.min(d, f - sec(s.start) >= 0 ? f - sec(s.start) : 99);
  return d;
};

export const Scene: React.FC<SceneProps> = (props) => {
  const p = { ...defaultSceneProps, ...props };
  const f = useCurrentFrame();
  const hasVo = p.vo.length > 0;
  const sh = shake(f);
  const d = cutPunch(f);
  const punch = d < 8 ? 1 + 0.08 * (1 - prog(d, 0, 7, ease.out)) : 1;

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
    <AbsoluteFill style={{ background: C.bg, overflow: "hidden" }}>
      <FontLoader />
      <SplitFilters />
      <AbsoluteFill style={{ transform: `translate(${sh.x}px,${sh.y}px) rotate(${sh.r}deg) scale(${punch})` }}>
        {TIMELINE.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = sec(s.start);
          if (!Comp) return null;
          return (
            <Sequence key={s.id} from={from} durationInFrames={sec(s.end) - from} name={s.id}>
              <Comp at={from} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      {d < 3 && <AbsoluteFill style={{ background: "#fff", opacity: 0.35 * (1 - d / 3), mixBlendMode: "screen" }} />}
      {p.showCaptions && <Captions />}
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
