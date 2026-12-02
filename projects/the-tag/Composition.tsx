import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Sequence, staticFile, useCurrentFrame, interpolate } from "remotion";
import { FPS, W, H, TL, sec, tb, Grain, Vignette, LightLeak, kickEnv, snareEnv, inBreakdown, dawnAt, pal, ensureFonts } from "./lib/core";
import { Captions, VoClip } from "./lib/type";
import { S00Now, S00Bridge } from "./scenes/act0";
import { S01Hook, S02Shoes, S03Bowls, S04Perfume, S05Note, S06Empty, S07Mirror, SceneP } from "./scenes/act1";
import { S08Dress, S09Place, S10Gift, S11TagRain } from "./scenes/act2";
import { S12EatWearUse, S13Ledger, S14LifeTag } from "./scenes/act3";
import { S15Path, S16Curtain } from "./scenes/act4";
import { S17Everyday, S18Snip, S19Go, S20Use, S21Calendar, S22Today, S23End } from "./scenes/act5";

// ----------------------------------------------------------------------------
// 《别等以后》 — atelier composition, 1920×1080 @ 30 fps, ~94 s (v2: 86 BPM, new opening).
// Scene cuts, entrances, tag swings and text hits sit on the 70 BPM grid of
// timeline.json (music/prepare_music.py splices the track on those bar lines), so
// picture and music cannot drift. Micro-motion reads measured kick/snare hits.
// ----------------------------------------------------------------------------

export type SceneProps = {
  vo: VoClip[];
  musicVolume: number;
  duckTo: number;
  sfxVolume: number;
  voVolume: number;
  showCaptions: boolean;
};

export const defaultSceneProps: SceneProps = { vo: [], musicVolume: 0.56, duckTo: 0.42, sfxVolume: 0.7, voVolume: 0.88, showCaptions: true };

const SCENES: Record<string, React.FC<SceneP>> = {
  s00_now: S00Now, s00_bridge: S00Bridge,
  s01_hook: S01Hook, s02_shoes: S02Shoes, s03_bowls: S03Bowls, s04_perfume: S04Perfume, s05_note: S05Note, s06_empty: S06Empty, s07_mirror: S07Mirror,
  s08_dress: S08Dress, s09_place: S09Place, s10_gift: S10Gift, s11_tagrain: S11TagRain,
  s12_eat_wear_use: S12EatWearUse, s13_ledger: S13Ledger, s14_lifetag: S14LifeTag,
  s15_path: S15Path, s16_curtain: S16Curtain,
  s17_everyday: S17Everyday, s18_snip: S18Snip, s19_go: S19Go, s20_use: S20Use, s21_calendar: S21Calendar, s22_today: S22Today, s23_end: S23End,
};

ensureFonts();

/** global "breath": the whole frame leans into each kick (off during the breakdown) */
const Pulse: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useCurrentFrame() / FPS;
  const k = inBreakdown(t) ? 0 : kickEnv(t);
  const s = inBreakdown(t) ? 0 : snareEnv(t);
  return (
    <AbsoluteFill style={{ transform: `scale(${1 + k * 0.0045})`, filter: `brightness(${1 + s * 0.025})` }}>{children}</AbsoluteFill>
  );
};

const Overlays: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  const d = dawnAt(t);
  const k = inBreakdown(t) ? 0 : kickEnv(t);
  return (
    <>
      <Vignette strength={0.62 - 0.4 * d} />
      <Grain opacity={(0.1 - 0.035 * d) * (1 + 0.6 * k)} />
      <LightLeak t={t} at={tb(23, 2.2)} dur={1.4} color="255,215,150" />
      <LightLeak t={t} at={tb(28)} dur={1.1} />
      {/* end fade */}
      <AbsoluteFill style={{ background: pal(t).bg, opacity: interpolate(t, [TL.duration_s - 1.2, TL.duration_s], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) }} />
    </>
  );
};

export const Scene: React.FC<SceneProps> = (props) => {
  const p = { ...defaultSceneProps, ...props };
  const hasVo = p.vo.length > 0;

  const musicVol = (fr: number) => {
    const t = fr / FPS;
    let duck = 0;
    if (hasVo)
      for (const v of p.vo) {
        const a = interpolate(t, [v.start - 0.15, v.start, v.start + v.duration, v.start + v.duration + 0.35], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        duck = Math.max(duck, a);
      }
    // curtain: the room goes quiet before the return
    const hush = interpolate(t, [tb(20, 2), tb(21, 0.5), tb(21, 3), tb(22)], [1, 0.35, 0.35, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
    return (p.musicVolume + (p.duckTo - p.musicVolume) * duck) * hush;
  };

  return (
    <AbsoluteFill style={{ background: "#14100C", width: W, height: H }}>
      <Pulse>
        {TL.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = sec(s.start);
          return (
            <Sequence key={s.id} from={from} durationInFrames={sec(s.end) - from} name={s.id}>
              <Comp s={from / FPS} e={sec(s.end) / FPS} />
            </Sequence>
          );
        })}
      </Pulse>
      {p.showCaptions && <Captions vo={p.vo} />}
      <Overlays />

      <Audio src={staticFile("music.mp3")} volume={musicVol} />
      <Audio src={staticFile("sfx.mp3")} volume={p.sfxVolume} />
      {p.vo.map((v) => (
        <Sequence key={v.id} from={Math.round(v.start * FPS)} durationInFrames={Math.ceil((v.duration + 0.3) * FPS)} name={`vo-${v.id}`}>
          <Audio src={staticFile(v.file)} volume={p.voVolume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async () => ({
  durationInFrames: Math.round(TL.duration_s * FPS),
  fps: FPS,
  width: W,
  height: H,
});
