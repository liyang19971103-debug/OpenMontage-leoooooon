import React from "react";
import { Composition, Still } from "remotion";
import { CoverLandscape } from "./src/Cover";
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
  </>
);
