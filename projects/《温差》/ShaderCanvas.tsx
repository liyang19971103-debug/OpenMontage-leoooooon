import React, { useEffect, useRef } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

const VERTEX_SHADER = `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

export interface ShaderCanvasProps {
  fragmentShader: string;
  width?: number;
  height?: number;
  timeOffset?: number;
  timeScale?: number;
  uniforms?: Record<string, number>;
  style?: React.CSSProperties;
}

/**
 * Deterministic WebGL fragment shader host for Remotion.
 * Driven strictly by useCurrentFrame() / fps (zero requestAnimationFrame, zero Date.now).
 * Uses preserveDrawingBuffer: true so headless Chromium frame capture is always rock-solid.
 */
export const ShaderCanvas: React.FC<ShaderCanvasProps> = ({
  fragmentShader,
  width = 1920,
  height = 1080,
  timeOffset = 0,
  timeScale = 1,
  uniforms = {},
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glStateRef = useRef<{
    gl: WebGLRenderingContext;
    program: WebGLProgram;
    buffer: WebGLBuffer;
  } | null>(null);

  // Compile shader once per fragmentShader string
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", {
      preserveDrawingBuffer: true,
      antialias: true,
      alpha: false,
      premultipliedAlpha: false,
    });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("Shader compile error:", gl.getShaderInfoLog(sh));
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, fragmentShader);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("Program link error:", gl.getProgramInfoLog(program));
      return;
    }

    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    glStateRef.current = { gl, program, buffer };

    return () => {
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      glStateRef.current = null;
    };
  }, [fragmentShader]);

  // Render deterministically whenever frame / uniforms change
  useEffect(() => {
    const state = glStateRef.current;
    if (!state) return;
    const { gl, program } = state;

    gl.viewport(0, 0, width, height);
    gl.useProgram(program);

    const resLoc = gl.getUniformLocation(program, "iResolution");
    if (resLoc) gl.uniform2f(resLoc, width, height);

    const timeLoc = gl.getUniformLocation(program, "iTime");
    const t = timeOffset + (frame / fps) * timeScale;
    if (timeLoc) gl.uniform1f(timeLoc, t);

    for (const [key, val] of Object.entries(uniforms)) {
      const loc = gl.getUniformLocation(program, key);
      if (loc) gl.uniform1f(loc, val);
    }

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }, [frame, fps, width, height, timeOffset, timeScale, uniforms]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width: "100%",
        height: "100%",
        display: "block",
        ...style,
      }}
    />
  );
};
