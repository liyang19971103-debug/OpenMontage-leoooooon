import React from "react";
import { Composition } from "remotion";
import { F1Opening } from "./src/frames/F1Opening";
import { F2Sync } from "./src/frames/F2Sync";
import { F3Readouts } from "./src/frames/F3Readouts";
import { W, H, FPS } from "./src/theme";

export const Root: React.FC = () => (
  <>
    <Composition id="F1Opening" component={F1Opening} durationInFrames={96} fps={FPS} width={W} height={H} />
    <Composition id="F2Sync" component={F2Sync} durationInFrames={90} fps={FPS} width={W} height={H} />
    <Composition id="F3Readouts" component={F3Readouts} durationInFrames={90} fps={FPS} width={W} height={H} />
  </>
);
