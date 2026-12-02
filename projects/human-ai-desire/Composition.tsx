import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/jetbrains-mono/500.css";
import "@fontsource/jetbrains-mono/800.css";
import { SCENES, ALL_TEXT, COLORS } from "./src/timeline";
import { Shake, Post } from "./src/lib/Post";
import { S01_Hook } from "./src/scenes/S01_Hook";
import { S02_Human } from "./src/scenes/S02_Human";
import { S03_Flood } from "./src/scenes/S03_Flood";
import { S04_Infinity } from "./src/scenes/S04_Infinity";
import { S05_AIQuestion } from "./src/scenes/S05_AIQuestion";
import { S06_Terminal } from "./src/scenes/S06_Terminal";
import { S07_Wave } from "./src/scenes/S07_Wave";
import { S08_Loop } from "./src/scenes/S08_Loop";
import { S09_Clash } from "./src/scenes/S09_Clash";
import { S10_Drop } from "./src/scenes/S10_Drop";
import { S11_Enough, S12_Outro } from "./src/scenes/S11_Outro";

export interface Props {
  audioFile?: string;
}

const inS = (f: number, r: readonly [number, number]) => f >= r[0] && f < r[1];

/** Block the first frame until every on-screen glyph is loaded (no fallback-font flashes). */
const useFonts = () => {
  const [handle] = useState(() => delayRender("Loading Noto Sans SC / JetBrains Mono"));
  useEffect(() => {
    const done = () => continueRender(handle);
    const timer = setTimeout(done, 20000);
    Promise.all([
      document.fonts.load(`900 100px "Noto Sans SC"`, ALL_TEXT),
      document.fonts.load(`500 40px "JetBrains Mono"`, "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789/:.>()[]%=∞×→−"),
      document.fonts.load(`800 40px "JetBrains Mono"`, "loss→0=?×∞▌0123456789"),
    ])
      .then(() => document.fonts.ready)
      .then(() => {
        clearTimeout(timer);
        done();
      })
      .catch(() => {
        clearTimeout(timer);
        done();
      });
  }, [handle]);
};

export const DesireFilm: React.FC<Props> = ({ audioFile = "music.mp3" }) => {
  useFonts();
  const f = useCurrentFrame();
  // shake amplitude per section (px)
  const amp = inS(f, SCENES.drop) ? 14 : inS(f, SCENES.loop) || inS(f, SCENES.clash) ? 7 : inS(f, SCENES.human) || inS(f, SCENES.flood) ? 6 : f >= 1140 ? 0 : 4;
  return (
    <AbsoluteFill style={{ background: COLORS.void, overflow: "hidden" }}>
      <Audio src={staticFile(audioFile)} />
      <Shake f={f} amp={amp}>
        {inS(f, SCENES.hook) && <S01_Hook f={f} />}
        {inS(f, SCENES.human) && <S02_Human f={f} />}
        {inS(f, SCENES.flood) && <S03_Flood f={f} />}
        {inS(f, SCENES.inf) && <S04_Infinity f={f} />}
        {inS(f, SCENES.aiq) && <S05_AIQuestion f={f} />}
        {inS(f, SCENES.term) && <S06_Terminal f={f} />}
        {inS(f, SCENES.wave) && <S07_Wave f={f} />}
        {inS(f, SCENES.loop) && <S08_Loop f={f} />}
        {inS(f, SCENES.clash) && <S09_Clash f={f} />}
        {inS(f, SCENES.drop) && <S10_Drop f={f} />}
        {inS(f, SCENES.enough) && <S11_Enough f={f} />}
        {inS(f, SCENES.outro) && <S12_Outro f={f} />}
      </Shake>
      <Post f={f} flash={f >= 1140 || f < 6 ? 0 : 1} scan={f >= 1140 ? 0.05 : 0.12} grain={f >= 1140 ? 0.18 : 0.1} />
    </AbsoluteFill>
  );
};
