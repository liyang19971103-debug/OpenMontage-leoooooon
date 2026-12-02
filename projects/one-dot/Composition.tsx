import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, staticFile, useCurrentFrame } from "remotion";
// ATELIER — hand-authored. No imports from remotion-composer/src (doctrine).
import "./fonts";
import { HITS, SECTIONS, TOTAL, env, lerp, prog } from "./timeline";
import { C, Grain, HUD, Tone, Vignette } from "./ui";
import { Drop, Hook, Line, Outro, Plane, Point, Volume } from "./scenes";

export type SceneProps = {
  audioFile?: string;
  showHud?: boolean;
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async () => ({
  durationInFrames: TOTAL,
  fps: 30,
  width: 1920,
  height: 1080,
});

type Sec = keyof typeof SECTIONS;
const CHAPTER: Record<Sec, [string, string]> = {
  hook: ["00", "一个点 ONE DOT"],
  point: ["01", "点 POINT"],
  line: ["02", "线 LINE"],
  plane: ["03", "面 PLANE"],
  volume: ["04", "体 VOLUME"],
  drop: ["05", "动 MOTION"],
  outro: ["06", "一个点 ONE DOT"],
};

const sectionOf = (f: number): Sec => {
  for (const k of Object.keys(SECTIONS) as Sec[]) {
    const [a, b] = SECTIONS[k];
    if (f >= a && f < b) return k;
  }
  return "outro";
};

export const Scene: React.FC<SceneProps> = ({ audioFile = "music_master.wav", showHud = true }) => {
  const f = useCurrentFrame();
  const sec = sectionOf(f);

  // background tone per moment
  let bg = C.paper;
  let tone: Tone = "paper";
  if (sec === "line" && f >= 884) bg = C.red;
  if (sec === "plane" && f < 1140) bg = C.red;
  if (sec === "volume") {
    const d = prog(f, 1380, 45);
    if (d > 0.5 || f >= 1425) tone = "night";
  }
  if (sec === "drop") {
    bg = C.night;
    tone = "night";
  }

  // camera: a breath on every kick (heartbeat in hook/outro)
  const kick = env(f, HITS.kick, 5);
  const heart = env(f, HITS.heart, 5);
  const amt = sec === "drop" ? 0.016 : sec === "hook" || sec === "outro" ? 0.004 : 0.007;
  const bump = 1 + amt * (sec === "hook" || sec === "outro" ? heart : kick);

  let body: React.ReactNode = null;
  if (sec === "hook") body = <Hook f={f} />;
  else if (sec === "point") body = <Point f={f} />;
  else if (sec === "line") body = <Line f={f} />;
  else if (sec === "plane") body = <Plane f={f} />;
  else if (sec === "volume") body = <Volume f={f} />;
  else if (sec === "drop") body = <Drop f={f} />;
  else body = <Outro f={f} />;

  const hudOpacity = sec === "hook" ? prog(f, 60, 20) : sec === "outro" ? 1 - prog(f, 2200, 30) : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: "hidden" }}>
      <Audio src={staticFile(audioFile)} />
      <AbsoluteFill style={{ transform: `scale(${bump})` }}>{body}</AbsoluteFill>
      <Vignette tone={tone} />
      {showHud ? <HUD f={f} tone={tone} chapter={CHAPTER[sec][0]} name={CHAPTER[sec][1]} opacity={hudOpacity} /> : null}
      <Grain f={f} tone={tone} strength={lerp(1, 1, 0)} />
    </AbsoluteFill>
  );
};
