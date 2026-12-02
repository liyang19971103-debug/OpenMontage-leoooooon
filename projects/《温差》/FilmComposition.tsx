import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, Easing, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BilingualSubtitle } from "./components/BilingualSubtitle";
import { TemperatureRuler } from "./components/TemperatureRuler";
import { ACTS, FILM_FRAMES, LINES, leftTemp, rightTemp } from "./film/timeline";
import { CosmosCoolingScene } from "./scenes/film/CosmosCoolingScene";
import { IceWaterScene } from "./scenes/film/IceWaterScene";
import { CellWarmingScene } from "./scenes/film/CellWarmingScene";
import { ThermalHandScene } from "./scenes/film/ThermalHandScene";
import { TwoHandsScene } from "./scenes/film/TwoHandsScene";

/**
 * 《温差》— 60s art film (1800 frames @ 30fps). Storyboard v1: 5 acts, 14 shots.
 * The 15s v2 sample (Composition.tsx / CarbonSiliconGazeSample) is left untouched.
 */
export interface FilmProps {
  /** Optional master mix in public/. Leave empty for a silent animatic. */
  audioFile?: string;
}

export const calculateFilmMetadata: CalculateMetadataFunction<FilmProps> = async () => ({
  durationInFrames: FILM_FRAMES,
  fps: 30,
  width: 1920,
  height: 1080,
});

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Incoming act fades in over `dissolve` frames on top of the outgoing act, which keeps running underneath. */
const Act: React.FC<{ from: number; to: number; dissolve: number; tail: number; children: React.ReactNode }> = ({
  from,
  to,
  dissolve,
  tail,
  children,
}) => (
  <Sequence from={from} durationInFrames={to - from + tail}>
    <FadeIn frames={dissolve}>{children}</FadeIn>
  </Sequence>
);

const FadeIn: React.FC<{ frames: number; children: React.ReactNode }> = ({ frames, children }) => {
  const f = useCurrentFrame();
  const o = frames <= 0 ? 1 : interpolate(f, [0, frames], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};

/** Per-boundary dissolve lengths (frames). The longer one covers the pose change from one hand to two. */
const D = { water: 24, life: 18, human: 18, flow: 30, title: 24 };

const Rulers: React.FC = () => {
  const f = useCurrentFrame();
  const r = rightTemp(f);
  const rightOpacity = interpolate(f, [30, 90, 1680, 1730], [0, 1, 1, 0], clamp);
  const delta = interpolate(f, [1135, 1180, 1300, 1330], [0, 1, 1, 0], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  const leftOpacity = interpolate(f, [1335, 1370, 1640, 1680], [0, 1, 1, 0], clamp);
  const leftX = interpolate(f, [1590, 1670], [196, 1708], { ...clamp, easing: Easing.inOut(Easing.cubic) });

  return (
    <>
      <TemperatureRuler id="r" x={1708} temp={r.temp} hot={r.hot} opacity={rightOpacity} showNeedle={f >= 120} delta={delta} side="left" />
      <TemperatureRuler id="l" x={leftX} temp={leftTemp(f)} opacity={leftOpacity} side="right" />
    </>
  );
};

const TitleCard: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [D.title, D.title + 18, 56, 60], [0, 1, 1, 1], clamp);
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D", alignItems: "center", justifyContent: "center" }}>
      <div style={{ opacity: o, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
          style={{
            fontFamily: '"Songti SC", "STSong", "Noto Serif SC", "Noto Serif CJK SC", serif',
            fontSize: 96,
            fontWeight: 600,
            letterSpacing: "0.42em",
            marginRight: "-0.42em",
            color: "#F5F3EE",
          }}
        >
          温差
        </div>
        <div
          style={{
            marginTop: 26,
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontStyle: "italic",
            fontSize: 22,
            letterSpacing: "0.16em",
            color: "rgba(245, 243, 238, 0.62)",
          }}
        >
          Warmth flows · 307°
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const FilmScene: React.FC<FilmProps> = ({ audioFile }) => (
  <AbsoluteFill style={{ backgroundColor: "#07080D" }}>
    {audioFile ? <Audio src={staticFile(audioFile)} /> : null}

    <Act from={ACTS.cosmos.from} to={ACTS.cosmos.to} dissolve={0} tail={D.water}>
      <CosmosCoolingScene />
    </Act>
    <Act from={ACTS.water.from} to={ACTS.water.to} dissolve={D.water} tail={D.life}>
      <IceWaterScene />
    </Act>
    <Act from={ACTS.life.from} to={ACTS.life.to} dissolve={D.life} tail={D.human}>
      <CellWarmingScene />
    </Act>
    <Act from={ACTS.human.from} to={ACTS.human.to} dissolve={D.human} tail={D.flow}>
      <ThermalHandScene />
    </Act>
    <Act from={ACTS.flow.from} to={ACTS.flow.to} dissolve={D.flow} tail={D.title}>
      <TwoHandsScene />
    </Act>
    <Act from={ACTS.title.from} to={ACTS.title.to} dissolve={D.title} tail={0}>
      <TitleCard />
    </Act>

    <Rulers />

    {LINES.map((l, i) => (
      <BilingualSubtitle key={i} zh={l.zh} en={l.en} startFrame={l.from} endFrame={l.to} tone={l.tone ?? "dark"} />
    ))}
  </AbsoluteFill>
);
