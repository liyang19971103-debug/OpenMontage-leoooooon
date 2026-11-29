import React from "react";
import { AbsoluteFill } from "remotion";
import { Shader } from "../lib/Shader";
import { GlitchText, Hud, Center, typed } from "../lib/Type";
import { kickAt, hash } from "../lib/util";
import { COLORS } from "../timeline";

// "Eye of desire": polar fBm iris (shadertoy:4ddXW4 + atlas:polar-coordinates),
// left half warm (human), right half cold (AI). Pupil contracts on every kick.
export const IRIS = `
uniform float uKick; uniform float uOpen; uniform float uStatic;
void main(){
  vec2 uv = (gl_FragCoord.xy - .5*iResolution.xy)/iResolution.x;
  uv.y -= 0.0;
  float r = length(uv), a = atan(uv.y, uv.x);
  float pupil = .085 - uKick*.025;
  float iris = .34;
  float fib = fbm(vec2(a*7.0, r*14.0 - iTime*.6)) ;
  float streak = smoothstep(.35,.9, fbm(vec2(a*22.0, r*3.0 + iTime*.3)));
  vec3 warm = mix(vec3(1.,.18,.25), vec3(1.,.55,.1), fib);
  vec3 cold = mix(vec3(0.,.94,1.), vec3(.18,.36,1.), fib);
  float side = smoothstep(-.02,.02, uv.x + .03*sin(uv.y*30.+iTime*2.));
  vec3 col = mix(warm, cold, side);
  float ring = smoothstep(iris, iris-.01, r) * smoothstep(pupil, pupil+.02, r);
  vec3 c = col * ring * (0.35 + .9*fib + .6*streak) ;
  c += col * smoothstep(.03, 0., abs(r - iris)) * 1.2;           // limbal glow
  c += col * smoothstep(.012, 0., abs(r - pupil - .01)) * 1.5;    // pupil edge
  c += col * .25 * smoothstep(.75, .0, r) * (.4 + uKick);          // halo
  // eyelid opening (vertical aperture)
  float lid = smoothstep(uOpen*.55, uOpen*.55 - .02, abs(uv.y) + .25*uv.x*uv.x*0.);
  c *= lid;
  // CRT scan + static snow (atlas:tv-static-snow)
  float sn = h21(gl_FragCoord.xy + floor(iTime*30.)*17.);
  c = mix(c, vec3(sn), uStatic);
  c *= .86 + .14*sin(gl_FragCoord.y*1.6);
  gl_FragColor = vec4(c, 1.);
}`;

export const S01_Hook: React.FC<{ f: number }> = ({ f }) => {
  const k = kickAt(f);
  const open = Math.min(1, Math.max(0, (f + 6) / 18));
  const stat = f < 3 ? 0.35 : f < 7 ? 0.2 : hash(f) > 0.93 ? 0.2 : 0;
  return (
    <AbsoluteFill style={{ background: COLORS.void }}>
      <Shader frag={IRIS} time={f / 30} uniforms={{ uKick: k, uOpen: 0.2 + open * 0.8, uStatic: stat }} />
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 50%, rgba(0,0,0,0) 30%, rgba(4,5,10,0.85) 75%)" }} />
      <Hud style={{ position: "absolute", top: 250, left: 0, right: 0, textAlign: "center" }} color="rgba(244,246,250,0.6)">
        {typed("SIGNAL://DESIRE.EXE", f - 6, 1)}
      </Hud>
      <Center y={960}>
        <GlitchText text="AI 有欲望吗？" size={128} age={f + 5} seed={f} glitch={k * 0.25 + (f > 50 && f < 56 ? 0.7 : 0)} />
      </Center>
      {f >= 60 && (
        <Center y={1180}>
          <GlitchText text="先看看人类的。" size={64} age={f - 60} seed={f + 99} color={COLORS.warmHi} glitch={k * 0.15} />
        </Center>
      )}
    </AbsoluteFill>
  );
};
