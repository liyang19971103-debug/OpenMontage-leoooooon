import React from "react";
import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps } from "./Composition";

export const Root: React.FC = () => (
  <Composition
    id="CarbonSiliconGazeSample"
    component={Scene}
    durationInFrames={450}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={{
      durationInFrames: 450,
      audioFile: "sample_master.mp3",
    } as SceneProps}
    calculateMetadata={calculateMetadata}
  />
);
