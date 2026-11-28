// Fragment shader bodies (GLSL_COMMON is prepended by <Shader/>).

/** Cyber wireframe floor + ceiling (atlas:wireframe-cgi), cyan, horizon glow. */
export const CYBER_GRID = `
uniform float uKick; uniform float uSpeed; uniform float uHorizon; uniform float uBright;
float gridLine(vec2 p, float w){ vec2 g = abs(fract(p)-.5); return smoothstep(w, 0., min(g.x,g.y)); }
void main(){
  vec2 uv = gl_FragCoord.xy/iResolution.xy;
  float y = uv.y - uHorizon;
  vec3 col = vec3(0.);
  float side = sign(y);
  float d = abs(y);
  if (d > .002){
    float z = .35/d;
    vec2 p = vec2((uv.x-.5)*z*2.2, z + iTime*uSpeed);
    float l = gridLine(p*vec2(3.,1.5), .03*z);
    float fade = smoothstep(9., .5, z);
    vec3 c = mix(vec3(0.,.94,1.), vec3(.18,.36,1.), clamp(z/6.,0.,1.));
    col += c * l * fade * (side < 0. ? 1. : .35) * (.8 + uKick*.9);
  }
  col += vec3(0.,.8,1.) * exp(-abs(y)*38.) * (.9 + uKick);      // horizon glow
  float sweep = fract(iTime*.35);
  col += vec3(.6,1.,1.) * smoothstep(.006,0.,abs(uv.y - sweep)) * .25;
  col += vec3(.0,.25,.4) * fbm(uv*vec2(3.,6.) + iTime*.1) * .25;
  gl_FragColor = vec4(col * uBright, 1.);
}`;

/** Droste / log-polar infinite recursion tunnel (atlas:droste-recursion + atlas:radial-zoom-blur). */
export const DROSTE = `
uniform float uPhase; uniform float uSpin; uniform float uKick; uniform float uHeat;
void main(){
  vec2 uv = (gl_FragCoord.xy - .5*iResolution.xy)/iResolution.x;
  float r = length(uv) + 1e-4;
  float a = atan(uv.y, uv.x);
  float lr = log(r);
  // nested rings: every e^1.0 scale repeats
  float u = lr*2.2 - uPhase;
  float v = a/6.28318 + uSpin + lr*.15;
  float ring = fract(u);
  float seg = fract(v*12.);
  float edge = smoothstep(.06,0., abs(ring-.5)-.42) ;
  float spokes = smoothstep(.04,0., abs(seg-.5)-.46);
  float id = floor(u);
  vec3 warm = vec3(1.,.18,.25), cold = vec3(0.,.94,1.);
  vec3 c = mix(warm, cold, mod(id,2.));
  vec3 col = c * (edge*1.2 + spokes*.35*smoothstep(.0,.3,r));
  col += c * .12 * smoothstep(.5,.0,ring) ;
  // radial zoom streaks
  float streak = pow(vnoise(vec2(a*40., 0.)), 6.) * smoothstep(.05,.6,r);
  col += mix(warm,cold,.5+.5*sin(a*3.+uPhase)) * streak * (1.+uHeat*3.);
  col *= smoothstep(.0,.08,r) * (.7 + uKick*.6);
  col += vec3(1.) * exp(-r*30.) * .6;
  gl_FragColor = vec4(col*.5, 1.);
}`;

/** Block-glitch noise field + cymatic shockwave rings for the drop (atlas:block-glitch, atlas:cymatics). */
export const DROP_FIELD = `
uniform float uKick; uniform float uShock; uniform float uSeed; uniform float uInv;
void main(){
  vec2 uv = gl_FragCoord.xy/iResolution.xy;
  vec2 c = (gl_FragCoord.xy - .5*iResolution.xy)/iResolution.x;
  float r = length(c);
  vec3 col = vec3(0.);
  // shockwave rings
  float rad = uShock*1.4;
  float w = smoothstep(.05,0., abs(r - rad)) * (1.-uShock);
  float w2 = smoothstep(.03,0., abs(r - rad*.62)) * (1.-uShock);
  col += vec3(1.,.25,.3)*w*1.6 + vec3(0.,.94,1.)*w2*1.4;
  // cymatic standing pattern
  float cy = sin(r*90. - iTime*8.) * sin(atan(c.y,c.x)*6.);
  col += mix(vec3(1.,.2,.3), vec3(0.,.9,1.), .5+.5*cy) * smoothstep(.85,1.,abs(cy)) * .18 * (.4+uKick);
  // block glitch
  vec2 b = floor(uv*vec2(8., 26.));
  float h = h21(b + floor(uSeed));
  float on = step(.93 - uKick*.12, h);
  vec3 bc = h > .975 ? vec3(1.) : (h > .955 ? vec3(0.,.94,1.) : vec3(1.,.18,.25));
  col += bc * on * .55;
  // scan rows
  col *= .85 + .15*sin(gl_FragCoord.y*2.);
  col = mix(col, vec3(1.) - col*.8, uInv);
  gl_FragColor = vec4(col, 1.);
}`;
