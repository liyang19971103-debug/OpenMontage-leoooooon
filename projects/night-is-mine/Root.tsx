import React from "react";
import { Composition, Still } from "remotion";
import { Cover } from "./Cover";
import { COVERS, coverSize } from "./Covers";
import { Scene, SceneProps, defaultSceneProps } from "./Composition";
import { TOTAL } from "./lib/core";

export const Root: React.FC = () => (
  <>
  <Composition
    id="NightIsMine"
    component={Scene}
    durationInFrames={TOTAL}
    fps={30}
    width={1080}
    height={1920}
    defaultProps={defaultSceneProps as SceneProps}
  />
  <Still id="Cover" component={Cover} width={1080} height={1920} />
  {COVERS.flatMap(({ id, C: Comp }) => (["3x4", "4x3"] as const).map((r) => (
    <Still key={`${id}_${r}`} id={`${id.replace("_", "-")}-${r}`} component={() => <Comp r={r} />} width={coverSize(r).w} height={coverSize(r).h} />
  )))}
  </>
);
