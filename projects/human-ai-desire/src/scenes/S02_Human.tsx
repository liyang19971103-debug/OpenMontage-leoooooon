import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { GlitchText, Hud, Center, ZH, MONO } from "../lib/Type";
import { kickAt, snareAt, fitSize, clamp, easeOutExpo, hash } from "../lib/util";
import { COLORS, HUMAN_WORDS } from "../timeline";

// Warm halftone dot field (atlas:halftone-dot-screen / atlas:ben-day-dots).
// Dot radius = moving fBm luminance + a shockwave ring launched by each kick.
const HALFTONE = `
uniform float uKick; uniform float uSnare; uniform float uCell; uniform float uHeat;
void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 cell = floor(frag/uCell)*uCell + .5*uCell;
  vec2 uv = (cell - .5*iResolution.xy)/iResolution.x;
  float n = fbm(uv*2.2 + vec2(iTime*.25, -iTime*.4));
  float r = length(uv);
  float wave = smoothstep(.12, 0., abs(r - (1.-uKick)*.9)) * uKick;
  float lum = clamp(n*1.25 - .35 + wave*.9 + uHeat*.25*(1.-r), 0., 1.);
  float d = length(frag - cell)/uCell;
  float dotm = smoothstep(lum*.55, lum*.55 - .08, d);
  vec3 a = vec3(.35,.02,.05), b = vec3(1.,.18,.25), c = vec3(1.,.55,.12);
  vec3 col = mix(a, b, lum); col = mix(col, c, smoothstep(.6,1.,lum));
  col *= dotm;
  col += vec3(1.,.3,.2) * uSnare * .12;
  gl_FragColor = vec4(col*(.55 + .45*uKick), 1.);
}`;

const Meter: React.FC<{ pct: number; f: number }> = ({ pct, f }) => {
  const blocks = 20;
  const on = Math.round((pct / 100) * blocks);
  return (
    <div style={{ position: "absolute", top: 300, left: 90, right: 90 }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, color: COLORS.warmHi, fontSize: 26, letterSpacing: 3 }}>
        <span>HUMAN.DESIRE</span>
        <span style={{ color: COLORS.white, fontWeight: 800 }}>{String(pct).padStart(2, "0")}%</span>
      </div>
      <div style={{ display: "flex", gap: 6, marginTop: 14 }}>
        {Array.from({ length: blocks }).map((_, i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 18,
              background: i < on ? (i > 15 ? COLORS.white : COLORS.red) : "rgba(255,46,63,0.15)",
              boxShadow: i < on ? `0 0 12px ${COLORS.red}` : undefined,
              opacity: i === on - 1 && hash(f) > 0.5 ? 0.6 : 1,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export const S02_Human: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const sn = snareAt(f);
  const local = f - 120;
  // current word
  let cur = -1;
  for (let i = 0; i < HUMAN_WORDS.length; i++) if (f >= HUMAN_WORDS[i].f) cur = i;
  const pct = cur >= 0 ? HUMAN_WORDS[cur].pct : 8;
  const word = cur >= 0 ? HUMAN_WORDS[cur] : null;
  const age = word ? f - word.f : 0;
  const echoScale = 1 + easeOutExpo(clamp(age / 30)) * 0.9;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={HALFTONE} time={f / 30} uniforms={{ uKick: k, uSnare: sn, uCell: 22, uHeat: (cur + 1) / 7 }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(4,5,10,.85) 0%, rgba(4,5,10,.15) 30%, rgba(4,5,10,.15) 70%, rgba(4,5,10,.9) 100%)" }} />
      <Meter pct={pct} f={f} />

      {/* title card f120–149 */}
      {f < 150 && (
        <>
          <Hud style={{ position: "absolute", top: 760, left: 0, right: 0, textAlign: "center" }} color={COLORS.warmHi}>
            {"// 01  HUMAN"}
          </Hud>
          <Center y={940}>
            <GlitchText text="人类的欲望" size={150} age={local} seed={f} glitch={k * 0.3} />
          </Center>
        </>
      )}

      {word && (
        <>
          {/* giant outlined echo behind */}
          <Center y={960}>
            <div
              style={{
                fontFamily: ZH,
                fontWeight: 900,
                fontSize: fitSize(word.word, 420, 1500),
                color: "transparent",
                WebkitTextStroke: `3px rgba(255,46,63,${0.55 * (1 - clamp(age / 30))})`,
                transform: `scale(${echoScale})`,
                whiteSpace: "pre",
              }}
            >
              {word.word}
            </div>
          </Center>
          <Center y={720}>
            <GlitchText text="想要" size={72} age={age + 4} seed={f + 3} color={COLORS.warmHi} slam={false} glitch={k * 0.2} />
          </Center>
          <Center y={985}>
            <GlitchText text={word.word} size={fitSize(word.word, 300, 920)} age={age} seed={f} glitch={k * 0.35} />
          </Center>
          <Hud style={{ position: "absolute", top: 1270, left: 0, right: 0, textAlign: "center" }} color="rgba(255,211,168,.7)" size={24}>
            {`WANT[${String(cur + 1).padStart(2, "0")}]  >>  ${["MONEY", "LOVE", "ATTENTION", "WIN", "SPEED", "FOREVER YOUNG", "EVERYTHING"][cur]}`}
          </Hud>
        </>
      )}
    </AbsoluteFill>
  );
};
