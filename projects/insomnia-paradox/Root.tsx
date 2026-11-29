import React from "react";
import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps, defaultSceneProps } from "./Composition";

export const Root: React.FC = () => (
  <Composition
    id="InsomniaParadox"
    component={Scene}
    durationInFrames={108 * 30}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={defaultSceneProps as SceneProps}
    calculateMetadata={calculateMetadata}
  />
);
