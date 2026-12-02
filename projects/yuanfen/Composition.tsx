import React from "react";
import { AbsoluteFill, Audio, CalculateMetadataFunction, interpolate, Sequence, staticFile, useCurrentFrame } from "remotion";
import { C, CanvasLayer, FPS, H, Overlays, W, kickPulse, prog, ease, sec, useFonts } from "./lib/core";
import { Captions, VoClip } from "./lib/captions";
import { TIMELINE } from "./lib/data.gen";
import { dryBrush, hash, splat, vnoise } from "./lib/ink";
import { S01Hook } from "./scenes/S01_Hook";
import { S02Board } from "./scenes/S02_Board";
import { S03Drift } from "./scenes/S03_Drift";
import { S04Turn } from "./scenes/S04_Turn";
import { S05Moves } from "./scenes/S05_Moves";
import { S07Thesis } from "./scenes/S07_Thesis";
import { S08Outro } from "./scenes/S08_Outro";

// ----------------------------------------------------------------------------
// 《相遇那一刻，缘分就用完了》 — atelier composition, 1920×1080 @ 30 fps, 90 s.
// Scene cuts, stone placements, brush hits and camera pulses sit on the 120 BPM
// grid in timeline.json; public/music.wav is synthesized from the same file.
// ----------------------------------------------------------------------------

export type SceneProps = {
  vo: VoClip[];
  musicVolume: number;
  duckTo: number;
  sfxVolume: number;
  voVolume: number;
  showCaptions: boolean;
};

export const defaultSceneProps: SceneProps = {
  vo: [],
  musicVolume: 0.7,
  duckTo: 0.32,
  sfxVolume: 0.8,
  voVolume: 1.0,
  showCaptions: true,
};

const SCENES: Record<string, React.FC<{ at: number }>> = {
  s01_hook: S01Hook,
  s02_board: S02Board,
  s03_drift: S03Drift,
  s04_turn: S04Turn,
  s05_moves: S05Moves,
  s06_reverse: S05Moves, // same board, continuous — S05Moves handles the un-drawing after 60 s
  s07_thesis: S07Thesis,
  s08_outro: S08Outro,
};

// transitions (from 素材库: atlas:ink-bleed 墨水洇开, motion:878 墨色竖条擦除)
const CUTS: { t: number; type: "ink" | "wash" | "brush" }[] = [
  { t: 6, type: "ink" },
  { t: 18, type: "wash" },
  { t: 28, type: "ink" },
  { t: 36, type: "brush" },
  { t: 62, type: "ink" },
  { t: 76, type: "wash" },
];

const InkCuts: React.FC = () => {
  const f = useCurrentFrame();
  const cut = CUTS.find((c) => Math.abs(f - c.t * FPS) <= 12);
  if (!cut) return null;
  const d = f - cut.t * FPS;
  const draw = (ctx: CanvasRenderingContext2D) => {
    if (cut.type === "brush") {
      // six vertical ink bars (素材库 motion:878 墨色竖条): rough brushed edges,
      // dry-brush bristles at the leading tip; sweep down before the cut, off after
      const bw = W / 6;
      for (let i = 0; i < 6; i++) {
        const x = (i + 0.5) * bw;
        const pin = prog(d, -12 + i * 1.2, -2 + i * 0.5, ease.out);
        const pout = prog(d, 1 + i * 0.9, 11.5, ease.in);
        if (pin <= 0 || pout >= 1) continue;
        const top = -80 + pout * (H + 160);
        const bot = -80 + pin * (H + 160);
        if (bot <= top) continue;
        ctx.fillStyle = "rgba(22,20,15,0.97)";
        ctx.beginPath();
        const L = (y: number) => x - bw / 2 - 6 + vnoise(y * 0.02, i) * 22;
        const R = (y: number) => x + bw / 2 + 6 - vnoise(y * 0.02, i + 9) * 22;
        ctx.moveTo(L(top), top);
        for (let y = top; y <= bot; y += 12) ctx.lineTo(L(y), y);
        // ragged bristle end
        const n = 14;
        for (let k = 0; k <= n; k++) {
          const xx = L(bot) + ((R(bot) - L(bot)) * k) / n;
          const spike = (hash(k, i * 7) - 0.3) * 70 * (k % 2 ? 1 : 0.4);
          ctx.lineTo(xx, bot + spike);
        }
        for (let y = bot; y >= top; y -= 12) ctx.lineTo(R(y), y);
        ctx.closePath();
        ctx.fill();
      }
      return;
    }
    const cover = d <= 0 ? prog(d, -10, 0, ease.in) : 1 - prog(d, 0, 12, ease.out);
    if (cover <= 0) return;
    const col = cut.type === "ink" ? "22,20,15" : "238,231,216";
    for (let i = 0; i < 9; i++) {
      const x = hash(i, cut.t) * W;
      const y = hash(i, cut.t + 1) * H;
      const lag = hash(i, cut.t + 2) * 0.35;
      const c = Math.max(0, (cover - lag) / (1 - lag));
      if (c <= 0) continue;
      splat(ctx, x, y, c * (700 + hash(i, cut.t + 3) * 500), cut.t * 10 + i, 0.97, col);
    }
    if (cover > 0.92) {
      ctx.fillStyle = `rgba(${col},${(cover - 0.92) / 0.08})`;
      ctx.fillRect(0, 0, W, H);
    }
  };
  return <CanvasLayer draw={draw} />;
};

export const Scene: React.FC<SceneProps> = (props) => {
  useFonts();
  const p = { ...defaultSceneProps, ...props };
  const f = useCurrentFrame();
  const k = kickPulse(f);
  const hasVo = p.vo.length > 0;

  const musicVol = (fr: number) => {
    if (!hasVo) return p.musicVolume;
    const t = fr / FPS;
    let duck = 0;
    for (const v of p.vo) {
      const a = interpolate(t, [v.start - 0.15, v.start, v.start + v.duration, v.start + v.duration + 0.3], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      duck = Math.max(duck, a);
    }
    return p.musicVolume + (p.duckTo - p.musicVolume) * duck;
  };

  return (
    <AbsoluteFill style={{ background: C.paper }}>
      <AbsoluteFill style={{ transform: `scale(${1 + k * 0.008})` }}>
        {TIMELINE.scenes.map((s) => {
          const Comp = SCENES[s.id];
          const from = sec(s.start);
          return (
            <Sequence key={s.id} from={from} durationInFrames={sec(s.end) - from} name={s.id}>
              <Comp at={from} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
      <InkCuts />
      <Overlays />
      {p.showCaptions && <Captions vo={p.vo} />}

      <Audio src={staticFile("music.wav")} volume={musicVol} />
      <Audio src={staticFile("sfx.wav")} volume={p.sfxVolume} />
      {p.vo.map((v) => (
        <Sequence key={v.id} from={Math.round(v.start * FPS)} durationInFrames={Math.ceil((v.duration + 0.3) * FPS)} name={`vo-${v.id}`}>
          <Audio src={staticFile(v.file)} volume={p.voVolume} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const calculateMetadata: CalculateMetadataFunction<SceneProps> = async () => ({
  durationInFrames: Math.round(TIMELINE.duration_s * FPS),
  fps: FPS,
  width: W,
  height: H,
});
