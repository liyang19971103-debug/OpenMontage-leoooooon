import React from "react";
import { Composition, Still } from "remotion";
import { Film, Props } from "./Composition";
import { FPS, W, H, TOTAL, HookId } from "./src/timeline";
import { Cover } from "./src/Cover";
import { CoverV, CoverH, Cover34, Cover43 } from "./src/Covers";

const HOOKS: HookId[] = ["H1", "H2", "H3"];

export const Root: React.FC = () => (
  <>
    {/* Full film, one per opening (frames 0–119 differ; 120–3599 shared). */}
    {HOOKS.map((h) => (
      <Composition key={h} id={`Subtraction-${h}`} component={Film} durationInFrames={TOTAL} fps={FPS} width={W} height={H} defaultProps={{ hook: h, audioFile: "music.mp3" } as Props} />
    ))}
    {/* Hook A/B cuts: the first 8 s only (opening + start of the shared scan). */}
    {HOOKS.map((h) => (
      <Composition key={`t-${h}`} id={`HookTest-${h}`} component={Film} durationInFrames={240} fps={FPS} width={W} height={H} defaultProps={{ hook: h, audioFile: "music.mp3" } as Props} />
    ))}
    <Still id="Cover" component={Cover} width={W} height={H} />
    {/* publishing covers (v2) */}
    <Still id="CoverV" component={CoverV} width={1080} height={1920} />
    <Still id="CoverH" component={CoverH} width={1920} height={1080} />
    <Still id="Cover34" component={Cover34} width={1080} height={1440} />
    <Still id="Cover43" component={Cover43} width={1440} height={1080} />
  </>
);
