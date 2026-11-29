import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/noto-serif-sc/400.css";
import "@fontsource/noto-serif-sc/900.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/700.css";
import { CUE } from "./src/beatmap";
import { ALL_TEXT, C, HookId, SCENES } from "./src/timeline";
import { storageAt } from "./src/story";
import { Hook } from "./src/hooks/Hooks";
import { Scan, Add, Laozi } from "./src/scenes/S1_Full";
import { Delete, ErrorScene, Proc } from "./src/scenes/S2_Delete";
import { Last, Silence } from "./src/scenes/S3_Last";
import { Remain, Gold, Outro } from "./src/scenes/S4_Remain";
import { Camera, Flash, GlitchBars, PixelGrid, Vignette, finish } from "./src/lib/Post";
import { HUD } from "./src/lib/UI";
import { prog } from "./src/lib/util";
import { NarratorLine } from "./src/lib/Type";
import { SUB_TEXT, subAt } from "./src/subs";

export interface Props {
  hook?: HookId;
  audioFile?: string;
}

const inS = (f: number, r: readonly [number, number]) => f >= r[0] && f < r[1];

/** Block rendering until every glyph on screen is loaded (no fallback-font frames). */
const GLYPHS = ALL_TEXT + SUB_TEXT;
const useFonts = () => {
  const [h] = useState(() => delayRender("fonts: Noto Sans SC / Noto Serif SC / IBM Plex Mono"));
  useEffect(() => {
    const t = setTimeout(() => continueRender(h), 25000);
    Promise.all([
      document.fonts.load(`900 100px "Noto Sans SC"`, GLYPHS),
      document.fonts.load(`500 100px "Noto Sans SC"`, GLYPHS),
      document.fonts.load(`900 100px "Noto Serif SC"`, GLYPHS),
      document.fonts.load(`400 100px "Noto Serif SC"`, GLYPHS),
      document.fonts.load(`500 40px "IBM Plex Mono"`, "0123456789.%+-=:/ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz×·"),
      document.fonts.load(`700 40px "IBM Plex Mono"`, "0123456789.%CPU"),
    ])
      .then(() => document.fonts.ready)
      .finally(() => {
        clearTimeout(t);
        continueRender(h);
      });
  }, [h]);
};

/** Camera energy per section: amplitude (impact shake px) and kick zoom punch. Subtracts over the film. */
const cameraFor = (f: number): [number, number] => {
  if (f >= CUE.h3 && f < CUE.scan) return [0, 0]; // hook freeze
  if (inS(f, SCENES.hook)) return [12, 0.008];
  if (inS(f, SCENES.scan)) return [6, 0.01];
  if (inS(f, SCENES.add)) return [8, 0.016];
  if (inS(f, SCENES.laozi)) return [10, 0];
  if (inS(f, SCENES.del)) return [6, 0.008];
  if (inS(f, SCENES.err)) return [14, 0.006];
  if (inS(f, SCENES.proc)) return [4, 0.006];
  if (inS(f, SCENES.last)) return [8, 0.01];
  if (inS(f, SCENES.silence)) return [0, 0];
  if (inS(f, SCENES.remain)) return [6, 0.006];
  return [0, 0];
};

export const Film: React.FC<Props> = ({ hook = "H1", audioFile = "music.mp3" }) => {
  useFonts();
  const f = useCurrentFrame();
  const fin = finish(f);
  const [amp, punch] = cameraFor(f);
  const hudOn = f >= CUE.scanList - 10 && f < CUE.silence;
  const hudFade = prog(f, CUE.scanList - 10, 10) * (1 - prog(f, CUE.silence - 8, 8));
  const line = subAt(f, hook);
  return (
    <AbsoluteFill style={{ background: fin.bg, overflow: "hidden" }}>
      <Audio src={staticFile(audioFile)} />
      <Camera f={f} amp={amp} punch={punch}>
        {inS(f, SCENES.hook) && <Hook f={f} id={hook} />}
        {inS(f, SCENES.scan) && <Scan f={f} />}
        {inS(f, SCENES.add) && <Add f={f} />}
        {inS(f, SCENES.laozi) && <Laozi f={f} />}
        {inS(f, SCENES.del) && <Delete f={f} />}
        {inS(f, SCENES.err) && <ErrorScene f={f} />}
        {inS(f, SCENES.proc) && <Proc f={f} />}
        {inS(f, SCENES.last) && <Last f={f} />}
        {inS(f, SCENES.silence) && <Silence f={f} />}
        {inS(f, SCENES.remain) && <Remain f={f} />}
        {inS(f, SCENES.gold) && <Gold f={f} />}
        {inS(f, SCENES.outro) && <Outro f={f} />}
      </Camera>
      {hudOn && <HUD f={f} storage={storageAt(f)} opacity={hudFade} />}
      {line && (
        <NarratorLine f={f} at={line.sub.at} end={line.end} text={line.sub.text} keyword={line.sub.key} tone={line.sub.tone} paper={f >= CUE.drop} />
      )}
      <PixelGrid opacity={fin.grid * 0.35} />
      <Vignette opacity={fin.vignette} />
      <GlitchBars f={f} cues={[CUE.h1, CUE.scan, CUE.full, CUE.err]} colors={[C.red, C.cyan, C.amber, C.magenta]} />
      <Flash f={f} color={fin.flash} strength={fin.flashStrength} />
    </AbsoluteFill>
  );
};
