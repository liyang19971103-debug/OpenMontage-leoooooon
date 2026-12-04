import React from "react";
import { Composition, Still } from "remotion";
import { Main } from "./Composition";
import { Cover } from "./Cover";
import { FPS, H, TOTAL, W } from "./timeline";
import "./fonts";

export const Root: React.FC = () => (
  <>
    <Composition id="ZhongcanShenyi" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Cover3x4" component={Cover} width={1080} height={1440} />
    <Still id="Cover9x16" component={Cover} width={1080} height={1920} />
  </>
);
