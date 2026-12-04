import React from "react";
import { AbsoluteFill, Img, staticFile, useVideoConfig } from "remotion";
import { C } from "./timeline";
import { BRUSH, SERIF, SERIF_M } from "./fonts";
import { GoldText, Seal } from "./ui";

// 三层海报：一个发光主图（金色「中餐」+ 朱印）· 一句大标题 · 一行核心对比。其余留黑。
export const Cover: React.FC = () => {
  const { height } = useVideoConfig();
  const top = (height - 1440) / 2; // keep everything inside the middle 3:4 area
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 45% at 50% ${top + 520}px, #3a1a10 0%, ${C.ink} 70%)` }}>
      <Img src={staticFile("img/feast.jpg")} style={{ position: "absolute", width: "100%", height: "100%", objectFit: "cover", opacity: 0.22, filter: "blur(2px) sepia(0.3)" }} />
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% ${top + 470}px, transparent 0%, rgba(11,8,7,0.9) 60%)` }} />
      <div style={{ position: "absolute", top: top + 230, width: "100%", display: "flex", justifyContent: "center" }}>
        <GoldText size={420} font={BRUSH} glow={0.75}>中餐</GoldText>
      </div>
      <Seal id="cover" text="申遗成功" size={170} f={100} at={0} style={{ left: 810, top: top + 260 }} rot={8} />
      <div style={{ position: "absolute", top: top + 790, width: "100%", textAlign: "center", fontFamily: SERIF, fontSize: 110, color: C.cream, letterSpacing: "0.04em" }}>
        申的不是一道菜
      </div>
      <div style={{ position: "absolute", top: top + 990, width: "100%", textAlign: "center", fontFamily: SERIF_M, fontSize: 54, color: C.gold, letterSpacing: "0.12em" }}>
        14亿中国人，都是传承人
      </div>
    </AbsoluteFill>
  );
};
