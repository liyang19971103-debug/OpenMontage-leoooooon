import React, { useLayoutEffect, useRef } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p,0.,1.); }`;

/** Shared GLSL helpers (value noise / fBm after shadertoy:4ddXW4 "Noise 3D"). */
export const GLSL_COMMON = `
precision highp float;
uniform vec2 iResolution;
uniform float iTime;
float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f*f*(3.-2.*f);
  return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){ float v=0., a=.5; for(int i=0;i<5;i++){ v+=a*vnoise(p); p=p*2.03+vec2(1.7,9.2); a*=.5; } return v; }
`;

export interface ShaderProps {
  frag: string; // body including main(); GLSL_COMMON is prepended
  time: number;
  uniforms?: Record<string, number>;
  width?: number;
  height?: number;
  style?: React.CSSProperties;
}

/**
 * Deterministic WebGL quad. Draws synchronously in useLayoutEffect from the
 * frame-derived `time` + uniforms — no rAF, no wall clock.
 */
export const Shader: React.FC<ShaderProps> = ({ frag, time, uniforms = {}, width = 1080, height = 1920, style }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef<{ gl: WebGLRenderingContext; prog: WebGLProgram } | null>(null);

  useLayoutEffect(() => {
    const c = ref.current;
    if (!c) return;
    const gl = c.getContext("webgl", { preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) return;
    const mk = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        // eslint-disable-next-line no-console
        console.error(gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, mk(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, mk(gl.FRAGMENT_SHADER, GLSL_COMMON + frag));
    gl.linkProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    st.current = { gl, prog };
    return () => {
      st.current = null;
    };
  }, [frag]);

  useLayoutEffect(() => {
    const s = st.current;
    if (!s) return;
    const { gl, prog } = s;
    gl.viewport(0, 0, width, height);
    gl.useProgram(prog);
    gl.uniform2f(gl.getUniformLocation(prog, "iResolution"), width, height);
    gl.uniform1f(gl.getUniformLocation(prog, "iTime"), time);
    for (const [k, v] of Object.entries(uniforms)) {
      const l = gl.getUniformLocation(prog, k);
      if (l) gl.uniform1f(l, v);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  });

  return (
    <canvas
      ref={ref}
      width={width}
      height={height}
      style={{ position: "absolute", inset: 0, width: "100%", height: "100%", ...style }}
    />
  );
};
