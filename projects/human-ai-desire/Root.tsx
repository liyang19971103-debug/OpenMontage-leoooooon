import React from "react";
import { Composition } from "remotion";
import { DesireFilm, Props } from "./Composition";
import { FPS, W, H, TOTAL } from "./src/timeline";

export const Root: React.FC = () => (
  <Composition
    id="HumanAIDesire"
    component={DesireFilm}
    durationInFrames={TOTAL}
    fps={FPS}
    width={W}
    height={H}
    defaultProps={{ audioFile: "music.mp3" } as Props}
  />
);
