import React from "react";
import { Composition, Still } from "remotion";
import { Film } from "./Composition";
import { FPS, W, H, TOTAL } from "./src/timeline";
import { Cover } from "./src/Cover";

export const Root: React.FC = () => (
  <>
    <Composition id="Cave" component={Film} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ audioFile: "music.mp3" }} />
    <Composition id="CaveHook" component={Film} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{ audioFile: "music.mp3" }} />
    <Still id="Cover" component={Cover} width={W} height={H} />
  </>
);
