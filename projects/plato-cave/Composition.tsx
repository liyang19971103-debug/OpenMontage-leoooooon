import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/ibm-plex-mono/500.css";
import { SCENES, TEXT } from "./src/timeline";
import { SUB_TEXT, subAt } from "./src/subs";
import { Hook, Cave, Mirror } from "./src/scenes/S1";
import { Escape, Outside, Return, Socrates } from "./src/scenes/S2";
import { Awaken, Meta, Cta } from "./src/scenes/S3";
import { Camera, Flash, Grain, Vignette } from "./src/lib/Post";
import { NarratorLine } from "./src/lib/Type";

export interface Props {
  audioFile?: string;
}

const inS = (f: number, r: readonly [number, number]) => f >= r[0] && f < r[1];

const GLYPHS = TEXT + SUB_TEXT;
const useFonts = () => {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    const t = setTimeout(() => continueRender(h), 25000);
    Promise.all([
      document.fonts.load(`900 100px "Noto Serif SC"`, GLYPHS),
      document.fonts.load(`400 100px "Noto Serif SC"`, GLYPHS),
      document.fonts.load(`700 100px "Noto Sans SC"`, GLYPHS),
      document.fonts.load(`500 100px "Noto Sans SC"`, GLYPHS),
      document.fonts.load(`500 40px "IBM Plex Mono"`, "0123456789:.·ABCDEFGHIJKLMNOPQRSTUVWXYZc–"),
    ])
      .then(() => document.fonts.ready)
      .finally(() => {
        clearTimeout(t);
        continueRender(h);
      });
  }, [h]);
};

/** camera energy per section: [impact shake px, kick zoom punch] */
const cameraFor = (f: number): [number, number] => {
  if (inS(f, SCENES.hook)) return [10, 0.006];
  if (inS(f, SCENES.cave)) return [8, 0.008];
  if (inS(f, SCENES.mirror)) return [8, 0.014];
  if (inS(f, SCENES.escape)) return [12, 0.012];
  if (inS(f, SCENES.outside)) return [6, 0.004];
  if (inS(f, SCENES.ret)) return [10, 0.01];
  if (inS(f, SCENES.socr)) return [6, 0];
  if (inS(f, SCENES.awaken)) return [8, 0.012];
  if (inS(f, SCENES.meta)) return [0, 0];
  return [4, 0.005];
};

export const Film: React.FC<Props> = ({ audioFile = "music.mp3" }) => {
  useFonts();
  const f = useCurrentFrame();
  const [amp, punch] = cameraFor(f);
  const line = subAt(f);
  const light = inS(f, SCENES.outside);
  return (
    <AbsoluteFill style={{ background: "#050405", overflow: "hidden" }}>
      <Audio src={staticFile(audioFile)} />
      <Camera f={f} amp={amp} punch={punch}>
        {inS(f, SCENES.hook) && <Hook f={f} />}
        {inS(f, SCENES.cave) && <Cave f={f} />}
        {inS(f, SCENES.mirror) && <Mirror f={f} />}
        {inS(f, SCENES.escape) && <Escape f={f} />}
        {inS(f, SCENES.outside) && <Outside f={f} />}
        {inS(f, SCENES.ret) && <Return f={f} />}
        {inS(f, SCENES.socr) && <Socrates f={f} />}
        {inS(f, SCENES.awaken) && <Awaken f={f} />}
        {inS(f, SCENES.meta) && <Meta f={f} />}
        {inS(f, SCENES.cta) && <Cta f={f} />}
      </Camera>
      <Vignette opacity={light ? 0.15 : 0.75} />
      {line && <NarratorLine f={f} at={line.sub.at} end={line.end} text={line.sub.text} keyword={line.sub.key} tone={line.sub.tone} light={light} />}
      <Grain f={f} opacity={light ? 0.04 : 0.07} />
      <Flash f={f} color={light ? "#ffffff" : "#FFE2B0"} strength={0.14} />
    </AbsoluteFill>
  );
};
