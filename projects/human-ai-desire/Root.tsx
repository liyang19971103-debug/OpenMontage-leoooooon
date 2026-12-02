import React from "react";
import { Composition, Still } from "remotion";
import { CoverLandscape, Cover4x3, Cover3x4 } from "./src/Cover";
import { DesireFilm, Props } from "./Composition";
import { FPS, W, H, TOTAL } from "./src/timeline";

export const Root: React.FC = () => (
  <>
  <Composition
    id="HumanAIDesire"
    component={DesireFilm}
    durationInFrames={TOTAL}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{ audioFile: "music.mp3" } as Props}
  />
  <Still id="CoverLandscape" component={CoverLandscape} width={1920} height={1080} />
  <Still id="Cover4x3" component={Cover4x3} width={1440} height={1080} />
  <Still id="Cover3x4" component={Cover3x4} width={1080} height={1440} />
  </>
);
