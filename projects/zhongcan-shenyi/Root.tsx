import React from "react";
import { Composition, Still } from "remotion";
import { Main } from "./Composition";
import { Cover34A, Cover34B, Cover43A, Cover43B } from "./Cover";
import { FPS, H, TOTAL, W } from "./timeline";
import "./fonts";

export const Root: React.FC = () => (
  <>
    <Composition id="ZhongcanShenyi" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Still id="Cover3x4A" component={Cover34A} width={1080} height={1440} />
    <Still id="Cover3x4B" component={Cover34B} width={1080} height={1440} />
    <Still id="Cover4x3A" component={Cover43A} width={1440} height={1080} />
    <Still id="Cover4x3B" component={Cover43B} width={1440} height={1080} />
  </>
);
