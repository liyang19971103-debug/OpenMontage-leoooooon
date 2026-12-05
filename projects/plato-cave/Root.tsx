import React from "react";
import { Composition, Still } from "remotion";
import { Film } from "./Composition";
import { FPS, W, H, TOTAL } from "./src/timeline";
import { Cover } from "./src/Cover";
import { CoverH43, CoverV34 } from "./src/Covers";

export const Root: React.FC = () => (
  <>
    <Composition id="Cave" component={Film} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ audioFile: "music.mp3" }} />
    <Composition id="CaveHook" component={Film} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{ audioFile: "music.mp3" }} />
    <Still id="Cover" component={Cover} width={W} height={H} />
    <Still id="CoverV34" component={CoverV34} width={1080} height={1440} />
    <Still id="CoverH43" component={CoverH43} width={1440} height={1080} />
  </>
);
