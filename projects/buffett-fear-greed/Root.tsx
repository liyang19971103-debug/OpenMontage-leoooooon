import React from "react";
import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps, defaultSceneProps } from "./Composition";

export const Root: React.FC = () => (
  <Composition
    id="BuffettFearGreed"
    component={Scene}
    durationInFrames={2729}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={defaultSceneProps as SceneProps}
    calculateMetadata={calculateMetadata}
  />
);
