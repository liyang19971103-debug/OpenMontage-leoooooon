import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { B, BEAT, C, SEC, SecKey, TOTAL, secDur, secFrom } from "./timeline";
import { SUBS } from "./subs";
import { SANS_B } from "./fonts";
import { Grain, Vignette, clamp, kickAt, lin, spr } from "./ui";
import { Hook, NotDish, Name, How, When, Whom, Seven, Items } from "./scenes/act1";
import { Globe, Queue, World, First } from "./scenes/act2";
import { Who, Faces, Build, Drop, You, Meaning, Cta } from "./scenes/act3";

type SceneC = React.FC<{ f: number; abs: number; dur: number }>;
const SCENES: [SecKey, SceneC][] = [
  ["hook", Hook], ["notDish", NotDish], ["name", Name], ["how", How], ["when", When], ["whom", Whom], ["seven", Seven], ["items", Items],
  ["globe", Globe], ["queue", Queue], ["world", World], ["first", First],
  ["who", Who], ["faces", Faces], ["build", Build], ["drop", Drop], ["you", You], ["meaning", Meaning], ["cta", Cta],
];
// heavy hits → camera shake (beat, strength)
const IMPACTS: [number, number][] = [[0, 16], [21, 6], [42.5, 8], [70, 18], [104, 24], [118, 12], [128, 6], [140, 10]];

const SceneHost: React.FC<{ k: SecKey; C: SceneC }> = ({ k, C: Comp }) => {
  const f = useCurrentFrame();
  const from = secFrom(k);
  return <Comp f={f} abs={from + f} dur={secDur(k)} />;
};

const Subtitle: React.FC<{ f: number }> = ({ f }) => {
  const st = (x: { a: number }) => (x.a === 0 ? 0 : B(x.a));
  const s = SUBS.find((x) => f >= st(x) && f < B(x.b));
  if (!s) return null;
  const lf = f - st(s) + (s.a === 0 ? 6 : 0);
  const out = B(s.b) - f;
  const op = clamp(lf / 4) * clamp(out / 3);
  const parts = s.text.split(/(\{[^}]+\})/).filter(Boolean);
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: 1286, display: "flex", justifyContent: "center", opacity: op,
      transform: `translateY(${(1 - clamp(lf / 6)) * 14}px)` }}>
      <div style={{ fontFamily: SANS_B, fontSize: 54, lineHeight: 1.35, color: C.cream, textAlign: "center", letterSpacing: "0.04em",
        textShadow: "0 0 3px rgba(0,0,0,0.95), 0 3px 14px rgba(0,0,0,0.85), 0 0 34px rgba(0,0,0,0.55)" }}>
        {parts.map((p, i) =>
          p.startsWith("{") ? <span key={i} style={{ color: C.goldHi }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>,
        )}
      </div>
    </div>
  );
};

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const k = kickAt(f);
  let shx = 0, shy = 0, punch = 0;
  for (const [b, amp] of IMPACTS) {
    const t = f - B(b);
    if (t >= 0 && t < 14) {
      const d = Math.pow(1 - t / 14, 2);
      shx += Math.sin(t * 2.7 + b) * amp * d;
      shy += Math.cos(t * 3.1 + b) * amp * 0.7 * d;
      punch += 0.035 * d * (amp / 16);
    }
  }
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Audio src={staticFile("music.mp3")} />
      <AbsoluteFill style={{ transform: `translate(${shx}px, ${shy}px) scale(${1 + k * 0.012 + punch})` }}>
        {SCENES.map(([key, Comp]) => (
          <Sequence key={key} from={secFrom(key)} durationInFrames={secDur(key)} name={key}>
            <SceneHost k={key} C={Comp} />
          </Sequence>
        ))}
      </AbsoluteFill>
      <Vignette k={0.7} />
      <Subtitle f={f} />
      <Grain f={f} opacity={0.1} />
    </AbsoluteFill>
  );
};
export { TOTAL };
