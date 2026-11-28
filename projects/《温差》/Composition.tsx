import React from "react";
import {
  AbsoluteFill,
  Audio,
  CalculateMetadataFunction,
  Sequence,
  staticFile,
} from "remotion";
import { CosmicNoiseCursorScene } from "./scenes/CosmicNoiseCursorScene";
import { CellToCrimsonMatrixScene } from "./scenes/CellToCrimsonMatrixScene";
import { ThermalSpectrumScene } from "./scenes/ThermalSpectrumScene";
import { BilingualSubtitle } from "./components/BilingualSubtitle";

export interface SceneProps {
  durationInFrames?: number;
  audioFile?: string;
}

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async ({
  props,
}) => {
  return {
    durationInFrames: props.durationInFrames ?? 450, // 15s @ 30fps
    fps: 30,
    width: 1920,
    height: 1080,
  };
};

export const Scene: React.FC<SceneProps> = ({
  audioFile = "sample_master.mp3",
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: "#07080D" }}>
      {/* Master 15s Audio: Doubao TTS + Pixabay Ambient Piano (FFmpeg sidechain ducking) + physical Sub/Tick SFX */}
      <Audio src={staticFile(audioFile)} />

      {/* 0–5s (frames 0–149): Prototype A — Cursor Voiceprint & Cosmic Noise Field */}
      <Sequence from={0} durationInFrames={150}>
        <CosmicNoiseCursorScene />
      </Sequence>

      {/* 5–10s (frames 150–299): Prototype B — Voronoi Cell Mitosis -> Hard Cut -> Crimson Typography Matrix */}
      <Sequence from={150} durationInFrames={150}>
        <CellToCrimsonMatrixScene />
      </Sequence>

      {/* 10–15s (frames 300–449): Prototype C — 307° Thermal False-Color Shader */}
      <Sequence from={300} durationInFrames={150}>
        <ThermalSpectrumScene />
      </Sequence>

      {/* Minimalist Bilingual Subtitles (zero overlap/duplication: Voronoi shows first half only; Crimson relies on centered monumental typography) */}
      <BilingualSubtitle
        zh="在一切开始之前，光先抵达。"
        en="Before all things began, light arrived first."
        startFrame={22}
        endFrame={118}
        tone="dark"
      />
      <BilingualSubtitle
        zh="细胞分裂。"
        en="Cells divide."
        startFrame={158}
        endFrame={214}
        tone="dark"
      />
      <BilingualSubtitle
        zh="三百零七度，是宇宙到掌心的距离。"
        en="307 degrees: the distance from cosmos to palm."
        startFrame={314}
        endFrame={435}
        tone="thermal"
      />
    </AbsoluteFill>
  );
};
