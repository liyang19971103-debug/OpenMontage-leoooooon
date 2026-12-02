/**
 * Shared GLSL chunks for the 60s film 《温差》.
 * Pure strings — concatenate them into a fragment shader before `void main()`.
 *
 * Coordinate convention (same as the v2 sample):
 *   uv = (2.0 * gl_FragCoord.xy - iResolution.xy) / iResolution.y
 *   -> y in [-1, 1], x in [-1.78, 1.78] on 16:9
 */

export const GLSL_HEADER = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
`;

/** Locked thermal LUT: #07080D -> #14062E -> #9B1D64 -> #FF6B1A -> #FFF6D6 */
export const GLSL_THERMAL_LUT = `
vec3 thermalLUT(float t) {
  t = clamp(t, 0.0, 1.0);
  vec3 cVoid    = vec3(0.027, 0.031, 0.051);
  vec3 cViolet  = vec3(0.078, 0.024, 0.180);
  vec3 cMagenta = vec3(0.608, 0.114, 0.392);
  vec3 cOrange  = vec3(1.000, 0.420, 0.102);
  vec3 cWhite   = vec3(1.000, 0.965, 0.839);
  if (t < 0.16) return mix(cVoid, cViolet, t / 0.16);
  if (t < 0.45) return mix(cViolet, cMagenta, (t - 0.16) / 0.29);
  if (t < 0.78) return mix(cMagenta, cOrange, (t - 0.45) / 0.33);
  return mix(cOrange, cWhite, (t - 0.78) / 0.22);
}
`;

export const GLSL_NOISE = `
float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.53);
  return fract(p.x * p.y);
}
vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm2(vec2 p) {
  float v = 0.0;
  v += 0.50 * noise2(p); p *= 2.03;
  v += 0.25 * noise2(p); p *= 2.01;
  v += 0.125 * noise2(p);
  return v;
}
mat2 rot2(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
`;

export const GLSL_SDF = `
float sdTaperedCapsule(vec2 p, vec2 a, vec2 b, float r1, float r2) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(r1, r2, h);
}
float sdSegment(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h);
}
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}
`;

/**
 * Open right hand, palm facing camera, fingers up, forearm running off the
 * bottom edge. Revised from the v2 sample:
 *  - thumb rises more steeply from a smaller thenar mound (no white "blob")
 *  - fingers spread a touch wider so the gaps read in thermal
 *  - smaller smin radii between fingers so they never melt together
 * Requires GLSL_SDF.
 *
 * sdHand(p)      : signed distance, p in hand-local space
 * handPalmDist(p): distance to the palm centre (used for heat falloff)
 */
export const GLSL_HAND = `
float sdHand(vec2 p) {
  // wrist ~ y -0.30, knuckle line ~ y 0.04, middle fingertip ~ y 0.34
  float forearm = sdTaperedCapsule(p, vec2(0.03, -4.0), vec2(0.0, -0.30), 0.125, 0.088);
  float palm    = sdTaperedCapsule(p, vec2(0.0, -0.26), vec2(0.004, -0.02), 0.104, 0.132);
  float heel    = length((p - vec2(0.040, -0.17)) * vec2(1.10, 1.00)) - 0.095;
  float thenar  = length((p - vec2(-0.075, -0.150)) * vec2(1.15, 0.95)) - 0.072;
  float knuckle = sdTaperedCapsule(p, vec2(-0.098, 0.020), vec2(0.112, -0.012), 0.050, 0.044);

  // thumb: rises from the side of the palm, two phalanges
  float th1 = sdTaperedCapsule(p, vec2(-0.110, -0.125), vec2(-0.195, -0.040), 0.040, 0.031);
  float th2 = sdTaperedCapsule(p, vec2(-0.195, -0.040), vec2(-0.238, 0.050), 0.030, 0.022);

  float ix1 = sdTaperedCapsule(p, vec2(-0.090, 0.040), vec2(-0.118, 0.170), 0.030, 0.025);
  float ix2 = sdTaperedCapsule(p, vec2(-0.118, 0.170), vec2(-0.134, 0.278), 0.024, 0.018);
  float md1 = sdTaperedCapsule(p, vec2(-0.020, 0.055), vec2(-0.024, 0.195), 0.031, 0.026);
  float md2 = sdTaperedCapsule(p, vec2(-0.024, 0.195), vec2(-0.026, 0.318), 0.025, 0.018);
  float rg1 = sdTaperedCapsule(p, vec2(0.050, 0.045), vec2(0.070, 0.180), 0.029, 0.024);
  float rg2 = sdTaperedCapsule(p, vec2(0.070, 0.180), vec2(0.084, 0.290), 0.023, 0.017);
  float pk1 = sdTaperedCapsule(p, vec2(0.110, 0.005), vec2(0.150, 0.112), 0.025, 0.020);
  float pk2 = sdTaperedCapsule(p, vec2(0.150, 0.112), vec2(0.176, 0.200), 0.019, 0.014);

  float d = smin(forearm, palm, 0.070);
  d = smin(d, heel, 0.050);
  d = smin(d, thenar, 0.045);
  d = smin(d, knuckle, 0.040);
  d = smin(d, smin(th1, th2, 0.020), 0.040);
  d = smin(d, smin(ix1, ix2, 0.016), 0.024);
  d = smin(d, smin(md1, md2, 0.016), 0.024);
  d = smin(d, smin(rg1, rg2, 0.016), 0.024);
  d = smin(d, smin(pk1, pk2, 0.015), 0.026);
  return d;
}
float handPalmDist(vec2 p) {
  return length((p - vec2(-0.005, -0.09)) * vec2(1.05, 0.85));
}
/** 0..1 interior heat: warm palm core, cooler fingertips. */
float handInteriorHeat(vec2 p, float d) {
  float inside = smoothstep(0.010, -0.012, d);
  float pd = handPalmDist(p);
  float core = 1.0 - smoothstep(0.02, 0.42, pd);
  float rim = smoothstep(0.0, -0.05, d);
  return inside * (0.60 + 0.24 * core + 0.08 * rim);
}
`;
