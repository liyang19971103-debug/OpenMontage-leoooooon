import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { DROP_FIELD } from "../lib/shaders";
import { GlitchText, Center, ZH, Hud, typed } from "../lib/Type";
import { kickAt, snareAt, clamp, prog, easeOutExpo, hash, fitSize } from "../lib/util";
import { COLORS, DROP_WORDS } from "../timeline";

// Shattered "无解" (block glitch shards) on the drop impact.
const SHARDS: [number, number][][] = [
  [[0, 0], [38, 0], [30, 45], [0, 38]],
  [[38, 0], [70, 0], [55, 40], [30, 45]],
  [[70, 0], [100, 0], [100, 35], [55, 40]],
  [[0, 38], [30, 45], [22, 100], [0, 100]],
  [[30, 45], [55, 40], [62, 100], [22, 100]],
  [[55, 40], [100, 35], [100, 100], [62, 100]],
];

const Shatter: React.FC<{ f: number }> = ({ f }) => {
  const age = f - 960;
  const e = easeOutExpo(clamp(age / 26));
  const size = 360;
  return (
    <div style={{ position: "relative", width: size * 2.2, height: size * 1.2 }}>
      {SHARDS.map((poly, i) => {
        const cxp = poly.reduce((s, p) => s + p[0], 0) / poly.length - 50;
        const cyp = poly.reduce((s, p) => s + p[1], 0) / poly.length - 50;
        const fly = age < 2 ? 0 : (0.25 + 0.75 * (1 - e)) * 1.2 * Math.max(0, 1 - age / 30);
        const dx = cxp * 9 * fly;
        const dy = cyp * 9 * fly;
        const rot = (hash(i * 9.1) - 0.5) * 40 * fly;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: ZH,
              fontWeight: 900,
              fontSize: size,
              lineHeight: 1,
              color: i % 3 === 0 ? COLORS.red : i % 3 === 1 ? COLORS.white : COLORS.cyan,
              clipPath: `polygon(${poly.map((p) => `${p[0]}% ${p[1]}%`).join(",")})`,
              transform: `translate(${dx}px, ${dy}px) rotate(${rot}deg)`,
              mixBlendMode: "screen",
            }}
          >
            无解
          </div>
        );
      })}
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: ZH, fontWeight: 900, fontSize: size, lineHeight: 1, color: COLORS.white, opacity: clamp((age - 8) / 14) }}>
        无解
      </div>
    </div>
  );
};

export const S10_Drop: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const sn = snareAt(f);
  let cur = -1;
  for (let i = 0; i < DROP_WORDS.length; i++) if (f >= DROP_WORDS[i].f) cur = i;
  const w = f < 1080 && cur >= 0 ? DROP_WORDS[cur] : null;
  const inv = w?.style === "inv" ? 1 : 0;
  const shock = prog(f, 960, 990);
  const tail = f >= 1080;
  const fade = 1 - prog(f, 1128, 1140) * 0.7;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={DROP_FIELD} time={f / 30} uniforms={{ uKick: k, uShock: f < 990 ? shock : 1, uSeed: Math.floor(f / 2), uInv: inv }} style={{ opacity: tail ? 0.45 * fade : 1 }} />
      {f < 990 && (
        <Center y={940}>
          <div style={{ transform: `scale(${1 + k * 0.06})` }}>
            <Shatter f={f} />
          </div>
        </Center>
      )}
      {f < 990 && f >= 966 && (
        <Hud style={{ position: "absolute", top: 1260, left: 0, right: 0, textAlign: "center" }} color={COLORS.white} size={28}>
          {"ERROR: UNDEFINED"}
        </Hud>
      )}
      {w && (
        <>
          <Center y={950}>
            <GlitchText
              text={w.text}
              size={fitSize(w.text, 230, 940)}
              age={f - w.f}
              seed={f}
              glitch={k * 0.5 + sn * 0.3}
              color={inv ? "#05060A" : w.style === "cyan" ? COLORS.cyan : COLORS.red}
              split={inv ? ["#FF2E3F", "#2D5BFF"] : [COLORS.red, COLORS.cyan]}
            />
          </Center>
          <Hud style={{ position: "absolute", top: 1180, left: 0, right: 0, textAlign: "center" }} color={inv ? "#05060A" : "rgba(244,246,250,.7)"} size={28}>
            {["NEVER TIRED", "NEVER STOPS", "NEVER SAYS NO"][cur]}
          </Hud>
        </>
      )}
      {tail && (
        <>
          <Center y={880}>
            <GlitchText text={typed("也永远不会", f - 1080, 2.5)} size={120} age={20} seed={f} glitch={f >= 1110 && f < 1120 ? 0.8 : k * 0.2} slam={false} />
          </Center>
          <Center y={1040}>
            <GlitchText text={typed("对你说——", f - 1096, 2.5)} size={120} age={20} seed={f + 3} glitch={f >= 1110 && f < 1120 ? 0.8 : k * 0.2} slam={false} color={COLORS.coldHi} />
          </Center>
        </>
      )}
    </AbsoluteFill>
  );
};
