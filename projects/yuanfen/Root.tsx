import React from "react";
import { Composition } from "remotion";
import { Scene, calculateMetadata, SceneProps, defaultSceneProps } from "./Composition";
import { Cover } from "./covers/Cover";

const COVERS = (["A", "B", "C"] as const).flatMap((v) => [
  { id: `Cover${v}-3x4`, v, w: 1200, h: 1600 },
  { id: `Cover${v}-4x3`, v, w: 1600, h: 1200 },
]);

export const Root: React.FC = () => (
  <>
  <Composition
    id="Yuanfen"
    component={Scene}
    durationInFrames={90 * 30}
    fps={30}
    width={1920}
    height={1080}
    defaultProps={defaultSceneProps as SceneProps}
    calculateMetadata={calculateMetadata}
  />
  {COVERS.map((c) => (
    <Composition key={c.id} id={c.id} component={Cover} durationInFrames={1} fps={30} width={c.w} height={c.h} defaultProps={{ variant: c.v, w: c.w, h: c.h }} />
  ))}
  </>
);
