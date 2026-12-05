import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { ALL } from "./scenes/Scenes";
import { SC, FR, HITS, T } from "./lib";
import { TopTag, FilmFinish } from "./UI";
import { Captions } from "./Captions";
import { ensureFonts } from "./fonts";
import { rng } from "./three/noise";

const ORDER: [keyof typeof SC, keyof typeof ALL][] = [
  ["S1", "S1Lineup"], ["S2", "S2Spin"], ["S3a", "S3aStep"], ["S3b", "S3bTouch"], ["S4", "S4Moon"], ["S5", "S5Spin"],
  ["S6", "S6Signal"], ["S7", "S7Sync"], ["S8", "S8Footage"], ["S9a", "S9aWhy"], ["S9b", "S9bImpact"], ["S9c", "S9cOrbit"],
  ["S10a", "S10aHome"], ["S10b", "S10bAsk"],
];

// Three (well, five) hits: 4-frame decaying shake.
const useShake = () => {
  const f = useCurrentFrame();
  for (const h of HITS) {
    const d = f - FR(h);
    if (d >= 0 && d < 5) {
      const r = rng(FR(h) * 7 + d), a = 9 * (1 - d / 5);
      return { x: (r() - 0.5) * 2 * a, y: (r() - 0.5) * 2 * a };
    }
  }
  return { x: 0, y: 0 };
};

const ALL_TEXT = T.cues.map((c) => c.text).join("") + "实拍画面来源国家航天局新华社龙宫日本贝努美国天问二号小行星采样几乎零重力不到半小时转一圈地面来不及遥控逃逸速度估算自转周期信号往返你走路瞄准点落点自转一圈地球相对转速姿态已匹配导航自主接近中触地激励采样复飞距离示意月球起源为科学假说准卫星距地随地球转动的坐标系与";

export const Main: React.FC = () => {
  ensureFonts(ALL_TEXT);
  const s = useShake();
  return (
    <AbsoluteFill style={{ background: "#030405" }}>
      <AbsoluteFill style={{ transform: `translate(${s.x}px, ${s.y}px)` }}>
        {ORDER.map(([sc, comp]) => {
          const [a, b] = SC[sc];
          const C = ALL[comp];
          return (
            <Sequence key={sc} from={FR(a)} durationInFrames={Math.max(1, FR(b) - FR(a))} name={`${sc} ${comp}`}>
              <C />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <TopTag />
      <Captions />
      <FilmFinish />
      <Audio src={staticFile("audio/mix.wav")} />
    </AbsoluteFill>
  );
};
