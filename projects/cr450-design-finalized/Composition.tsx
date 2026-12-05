import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Sequence } from "remotion";
import { C, F, FPS, H, W, sec } from "./src/theme";
import { ensureFonts } from "./src/fonts";
import { Captions, Section } from "./src/Captions";
import { Sc01Hook } from "./src/scenes/Sc01Hook";
import { Sc04Ceiling } from "./src/scenes/Sc04Ceiling";
import { Sc06Section } from "./src/scenes/Sc06Section";

// ATELIER — hand-authored. Art direction: ./art-direction.md
export interface SceneProps {
  sections: Section[];
  scenes: { id: string; start_seconds: number; end_seconds: number }[];
  totalSeconds: number;
}

const IMPL: Record<string, React.FC> = { sc01: Sc01Hook, sc04: Sc04Ceiling, sc06: Sc06Section };

const Pending: React.FC<{ id: string }> = ({ id }) => (
  <AbsoluteFill style={{ background: C.night, color: C.steel, fontFamily: F.mono, fontSize: 40, alignItems: "center", justifyContent: "center" }}>
    {id} · pending
  </AbsoluteFill>
);

export const Scene: React.FC<SceneProps> = ({ sections, scenes }) => {
  ensureFonts(sections.map((s) => s.text).join("") +
    "让空气滑过去车身更矮法国日本新干线天花板十几年卡在出头只开能造高铁早就跑出过为什么你坐的最快只有？京沪试验纪录第一招让空气滑过去车身高度复兴号横截面对比商业运营最高时速各国最快运营车型天花板十几年卡在出头法国日本新干线能造只开");
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {scenes.map((s) => {
        const Comp = IMPL[s.id];
        return (
          <Sequence key={s.id} from={sec(s.start_seconds)} durationInFrames={Math.max(1, sec(s.end_seconds) - sec(s.start_seconds))}>
            {Comp ? <Comp /> : <Pending id={s.id} />}
          </Sequence>
        );
      })}
      <Captions sections={sections} mutedSections={["s1"]} onScreen={["第一批只开 320 FY2030", "360 能造", "第一招 让空气滑过去", "第二招 瘦身", "第三招 换心脏"]} />
    </AbsoluteFill>
  );
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async ({ props }) => ({
  durationInFrames: Math.ceil((props.totalSeconds || 63) * FPS),
  fps: FPS,
  width: W,
  height: H,
});
