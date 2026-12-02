import React from "react";
import { AbsoluteFill } from "remotion";
import {
  HITS,
  bar,
  clamp,
  easeInExpo,
  easeInOutCubic,
  easeOutBack,
  easeOutExpo,
  env,
  hitIndex,
  lastHit,
  lerp,
  prog,
  snap,
} from "./timeline";
import { C, Caption, RegMark, Tone, fg } from "./ui";
import {
  BigGlyph,
  Canvas2D,
  Cube,
  DotsLayer,
  Harmonograph,
  OpLines,
  Poster,
  Sunburst,
  Truchet,
  harmono,
  latticePos,
  phylloPos,
  sphereField,
} from "./primitives";
import { CJK_HEAVY, LATIN_DISPLAY, MONO } from "./fonts";

const W = 1920;
const H = 1080;

// ===================================================================== 00 HOOK
// "这是一个点。看它能变成什么。"  A red dot with a heartbeat.
export const Hook: React.FC<{ f: number }> = ({ f }) => {
  const hearts = HITS.heart;
  const lub = env(f, hearts, 4);
  const dub = env(f - 7, hearts, 4);
  // anticipation before the first split at 180
  const squash = prog(f, 162, 18, easeInExpo);
  const sx = 1 + 0.3 * squash;
  const sy = 1 - 0.22 * squash;
  const r = 20 * (1 + 0.34 * lub + 0.16 * dub);
  const cross = prog(f, 60, 24, easeOutExpo);
  const reg = snap(f, 150);
  const ripples = hearts
    .filter((h) => h <= f && f - h < 46 && h < 180)
    .map((h) => {
      const k = (f - h) / 46;
      return (
        <div
          key={h}
          style={{
            position: "absolute",
            left: W / 2 - (24 + k * 300),
            top: H / 2 - (24 + k * 300),
            width: (24 + k * 300) * 2,
            height: (24 + k * 300) * 2,
            borderRadius: "50%",
            border: `1.5px solid ${C.ink}`,
            opacity: (1 - k) * 0.35,
          }}
        />
      );
    });
  return (
    <AbsoluteFill>
      {/* construction hairlines through the dot — the Swiss grid is born from it */}
      <div style={{ position: "absolute", top: H / 2, left: W / 2 - (W / 2) * cross, width: W * cross, height: 1, background: C.ink, opacity: 0.28 }} />
      <div style={{ position: "absolute", left: W / 2, top: H / 2 - (H / 2) * cross, height: H * cross, width: 1, background: C.ink, opacity: 0.28 }} />
      {ripples}
      {f >= 150 ? <RegMark x={W / 2} y={H / 2} r={46 * reg} color={C.ink} opacity={0.7 * (1 - squash)} /> : null}
      <div
        style={{
          position: "absolute",
          left: W / 2 - r,
          top: H / 2 - r,
          width: r * 2,
          height: r * 2,
          borderRadius: "50%",
          background: C.red,
          transform: `scale(${sx}, ${sy})`,
        }}
      />
      {f > 60 ? (
        <div style={{ position: "absolute", left: W / 2 + 40, top: H / 2 + 18, fontFamily: MONO, fontSize: 16, letterSpacing: "0.2em", color: C.ink, opacity: 0.6 * cross }}>
          x 960 · y 540 · r {r.toFixed(1)}
        </div>
      ) : null}
      <Caption f={f} a={6} b={80} zh="这是一个点。" en="THIS IS A DOT." tone="paper" />
      <Caption f={f} a={92} b={166} zh="看它能变成什么。" en="WATCH WHAT IT BECOMES." tone="paper" accentLast={false} />
    </AbsoluteFill>
  );
};

// ===================================================================== 01 POINT
// Cell division on every ping -> 512-dot lattice -> halftone sphere -> phyllotaxis -> collapse.
const MAXG = 9;
export function pointDots(f: number, tone: Tone, opts: { local?: boolean } = {}) {
  const S = 180;
  const pings = HITS.ping.filter((p) => p >= S && p < 540);
  const kicks = HITS.kick;
  const gi = clamp(pings.filter((p) => p <= f).length, 0, MAXG);
  const lastSplit = gi > 0 ? pings[gi - 1] : S;
  const g = gi;
  const n = 1 << g;
  const sp = snap(f, lastSplit, 0.5, 0.22);
  const rG = Math.max(9, 20 * Math.pow(0.9, g));
  // halftone blend
  const ht = prog(f, 330, 26, easeInOutCubic);
  // field switch at bar 7 (420): rings driven by kicks
  const rings = prog(f, 420, 10, easeOutExpo);
  const kIdx = hitIndex(f, kicks);
  const kEnv = env(f, kicks, 5);
  const ringPhase = kIdx * 0.9 + (1 - Math.exp(-(f - lastHit(f, kicks)) / 4)) * 0.9;
  // phyllotaxis at bar 8 (480)
  const ph = snap(f, 480, 0.3, 0.12);
  const phOn = f >= 480 ? clamp(ph, 0, 1.15) : 0;
  const rot = (f - 480) * 0.012 + Math.max(0, kIdx - 32) * 0.12;
  // collapse 512 -> 1 at 512..540
  const col = prog(f, 510, 30, easeInExpo);
  const pts: { x: number; y: number; r: number; red?: boolean }[] = [];
  for (let i = 0; i < n; i++) {
    let [x, y] = latticePos(i, g);
    if (g > 0 && sp < 1.2) {
      const [px, py] = latticePos(i >> 1, g - 1);
      x = lerp(px, x, sp);
      y = lerp(py, y, sp);
    }
    let r = rG;
    if (ht > 0) {
      const s = sphereField(x, y);
      const d = Math.hypot(x - W / 2, y - H / 2);
      const ringV = 0.5 + 0.5 * Math.sin(d * 0.028 - ringPhase * 2.2);
      const field = lerp(s, ringV, rings);
      r = lerp(rG, 2 + 22 * field, ht);
      // kick ripple travelling outwards
      const kh = lastHit(f, kicks);
      if (kh >= 0) {
        const front = (f - kh) * 70;
        r += 5 * Math.exp(-(f - kh) / 7) * Math.exp(-Math.pow((d - front) / 90, 2));
      }
    }
    if (phOn > 0) {
      const [qx, qy] = phylloPos(i, rot, 19.5);
      x = lerp(x, qx, phOn);
      y = lerp(y, qy, phOn);
      const s2 = sphereField(qx, qy, W / 2, H / 2, 470);
      r = lerp(r, 3 + 15 * s2 + 4 * kEnv, clamp(phOn));
    }
    if (col > 0) {
      x = lerp(x, W / 2, col);
      y = lerp(y, H / 2, col);
      r = lerp(r, i === 0 ? 20 : 0, col);
    }
    pts.push({ x, y, r, red: i === 0 && (g === 0 || col > 0.5) });
  }
  return { pts, kEnv, g };
}

export const Point: React.FC<{ f: number }> = ({ f }) => {
  const { pts, kEnv } = pointDots(f, "paper");
  const misreg = f >= 330 ? 3 + 9 * kEnv : 0;
  return (
    <AbsoluteFill>
      <DotsLayer pts={pts} tone="paper" misreg={misreg} deps={[f]} />
      <Caption f={f} a={192} b={296} zh="点，重复——" en="A DOT, REPEATED" tone="paper" plate />
      <Caption f={f} a={302} b={470} zh="就成了图案。" en="= PATTERN" tone="paper" plate accentLast />
    </AbsoluteFill>
  );
};

// ===================================================================== 02 LINE
export const Line: React.FC<{ f: number }> = ({ f }) => {
  const kEnv = env(f, HITS.kick, 5);
  const nodes: React.ReactNode[] = [];
  // A) 540-672 harmonograph drawn by the red pen, camera pulls out
  if (f < 676) {
    const p = prog(f, 540, 132, (t) => t * (0.6 + 0.4 * t));
    const tt = 95 * p;
    const [px, py] = harmono(tt);
    const z = lerp(3.2, 1, prog(f, 556, 70, easeInOutCubic));
    const cx = lerp(px, W / 2, prog(f, 556, 70, easeInOutCubic));
    const cy = lerp(py, H / 2, prog(f, 556, 70, easeInOutCubic));
    const fade = 1 - prog(f, 660, 14);
    nodes.push(
      <AbsoluteFill key="h" style={{ opacity: fade }}>
        <Harmonograph t1={tt} tone="paper" width={2.4} penR={13 * (1 + 0.35 * kEnv)} cam={{ zoom: z, cx, cy }} />
      </AbsoluteFill>,
    );
  }
  // B) 660-780 op-art lines; each line draws on with a 16th hat
  if (f >= 660 && f < 784) {
    const hats = HITS.hat.filter((h) => h >= 660);
    const drawOn = (i: number) => {
      const h = hats[i] ?? 9999;
      return easeOutExpo(clamp((f - h) / 9));
    };
    const lensX = W / 2 + 360 * Math.sin((f - 660) * 0.035);
    nodes.push(
      <OpLines key="o" f={f} tone="paper" amp={0.55 + 0.6 * kEnv} lensX={lensX} wave={18 + 30 * kEnv} drawOn={drawOn} redIndex={14} />,
    );
  }
  // C) 780-900 sunburst -> enclosure -> square -> red fill -> full-bleed
  if (f >= 780) {
    const beatsIn = Math.floor((f - 780) / 15);
    const within = (f - 780) % 15;
    const rot = (beatsIn + easeOutExpo(within / 6)) * (Math.PI / 28);
    const hats = HITS.hat;
    const lens = (i: number) => {
      const grow = prog(f, 780 + i * 0.6, 10, easeOutExpo);
      const flick = env(f, hats, 3) * (((i + hitIndex(f, hats)) % 4 === 0) ? 0.25 : 0);
      return grow * (0.72 + flick) * (1 - prog(f, 872, 10, easeInExpo));
    };
    const ring = prog(f, 840, 22, easeInOutCubic);
    const squareness = prog(f, 866, 8, easeOutBack);
    const fill = prog(f, 882, 4);
    const scale = 1 + easeInExpo(clamp((f - 888) / 12)) * 4.2;
    nodes.push(
      <Sunburst key="s" f={f} tone="paper" rot={rot} rays={28} lens={lens} ring={ring} squareness={squareness} fill={fill} scale={scale} />,
    );
  }
  return (
    <AbsoluteFill>
      {nodes}
      <Caption f={f} a={552} b={650} zh="点，移动——" en="A DOT, MOVING" tone="paper" plate />
      <Caption f={f} a={662} b={772} zh="就成了线。" en="= LINE" tone="paper" plate accentLast />
      <Caption f={f} a={842} b={884} zh="线，围合——" en="A LINE, ENCLOSED" tone="paper" plate />
    </AbsoluteFill>
  );
};

// ===================================================================== 03 PLANE
export function posterState(f: number, tone: Tone) {
  const stabs = HITS.stab.filter((s) => s >= 900 && s < 1140);
  const k = stabs.filter((s) => s <= f).length; // # stabs so far
  const at = (i: number) => (stabs[i] !== undefined ? easeOutExpo(clamp((f - stabs[i]) / 6)) : 0);
  const show = {
    paper: at(0),
    circle: stabs[1] !== undefined ? clamp(snap(f, stabs[1], 0.55, 0.2), 0, 1.2) : 0,
    quarter: stabs[2] !== undefined ? clamp(snap(f, stabs[2], 0.55, 0.2), 0, 1.2) : 0,
    glyph: at(3),
    bar: at(4),
    dot: stabs[5] !== undefined ? clamp(snap(f, stabs[5], 0.6, 0.18), 0, 1.3) : 0,
  };
  // from stab 6 on: every stab jumps to the next layout
  const jumps = Math.max(0, k - 6);
  const lastJ = jumps > 0 ? stabs[5 + jumps] : 0;
  const t = jumps > 0 ? easeOutExpo(clamp((f - lastJ) / 7)) : 0;
  const from = Math.max(0, jumps - 1);
  const to = jumps;
  const misreg = 14 * env(f, HITS.clap, 4);
  return { show, from, to, t, misreg, tone };
}

export const Plane: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1140) {
    const s = posterState(f, "paper");
    return (
      <AbsoluteFill>
        <Poster {...s} />
        <Caption f={f} a={912} b={1010} zh="就成了面。" en="= PLANE" tone="paper" plate accentLast />
      </AbsoluteFill>
    );
  }
  // 1140-1260 truchet tiles turning on the beat, then collapse to the red square
  const collapse = prog(f, 1222, 30, (t) => t);
  const sq = prog(f, 1236, 16, easeOutExpo);
  return (
    <AbsoluteFill>
      <Truchet f={f} start={1140} tone="paper" collapse={collapse} />
      <div
        style={{
          position: "absolute",
          left: W / 2 - 150,
          top: H / 2 - 150,
          width: 300,
          height: 300,
          background: C.red,
          border: `4px solid ${C.ink}`,
          boxSizing: "border-box",
          transform: `scale(${sq})`,
        }}
      />
    </AbsoluteFill>
  );
};

// ===================================================================== 04 VOLUME
export const Volume: React.FC<{ f: number }> = ({ f }) => {
  const sn = HITS.snare;
  const unfold = prog(f, 1260, 10, easeOutExpo);
  const tilt = prog(f, 1275, 12, easeOutExpo);
  const fold = clamp(snap(f, 1290, 0.45, 0.2), 0, 1.08);
  const lid = clamp(snap(f, 1305, 0.45, 0.2), 0, 1.08);
  // rotations: one 90deg step per snare from 1320
  const steps = sn.filter((s) => s >= 1320 && s <= f);
  const lastS = steps.length ? steps[steps.length - 1] : 0;
  const stepEase = steps.length ? easeOutExpo(clamp((f - lastS) / 5)) : 0;
  const spin = (Math.max(0, steps.length - 1) + stepEase) * 90;
  const grow = 1 + 0.45 * prog(f, 1380, 45, easeInExpo);
  const rx = lerp(0, -28, tilt);
  const rz = lerp(0, 0, tilt);
  const ry = lerp(0, 38, tilt) + spin;
  const dark = prog(f, 1380, 45, easeInExpo);
  const gap = f >= 1425;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: C.night, opacity: gap ? 1 : dark * 0.94 }} />
      {!gap ? (
        <Cube unfold={unfold} fold={fold} lid={lid} rx={rx} ry={ry} rz={rz} scale={grow} tone={dark > 0.5 ? "night" : "paper"} />
      ) : (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div style={{ width: 16, height: 16, borderRadius: "50%", background: C.red, opacity: env(f, HITS.tick, 6) * 0.9 + 0.1 }} />
        </AbsoluteFill>
      )}
      <Caption f={f} a={1262} b={1318} zh="面，折叠——" en="A PLANE, FOLDED" tone="paper" plate />
      <Caption f={f} a={1322} b={1376} zh="就成了体。" en="= VOLUME" tone="paper" plate accentLast />
      <Caption f={f} a={1384} b={1438} zh="再加上时间——" en="+ TIME" tone={dark > 0.5 ? "night" : "paper"} align="center" y={830} size={80} />
    </AbsoluteFill>
  );
};

// ===================================================================== 05 DROP
const Impact: React.FC<{ f: number }> = ({ f }) => {
  const k = env(f, HITS.kick, 5);
  const land = easeOutExpo(clamp((f - 1440) / 10));
  const sc = lerp(1.45, 1, land) * (1 + 0.04 * k);
  const shake = Math.exp(-(f - 1440) / 8) * 26;
  const sx = Math.sin(f * 2.1) * shake;
  const sy = Math.cos(f * 2.7) * shake;
  const echoes = [1, 2, 3, 4].map((e) => {
    const off = e * 46 * k;
    return <BigGlyph key={e} ch="动" color={C.paper} dx={sx - off} dy={sy} scale={sc} />;
  });
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill style={{ opacity: 0.14 }}>{echoes}</AbsoluteFill>
      <BigGlyph ch="动" color={C.red} dx={sx} dy={sy} scale={sc} />
      <div
        style={{
          position: "absolute",
          left: 0,
          width: W,
          top: 920,
          textAlign: "center",
          fontFamily: LATIN_DISPLAY,
          fontSize: 44,
          letterSpacing: "0.6em",
          color: C.paper,
          opacity: prog(f, 1446, 6),
        }}
      >
        MOTION
      </div>
      <AbsoluteFill style={{ background: C.paper, opacity: f < 1442 ? 1 - (f - 1440) * 0.5 : 0 }} />
    </AbsoluteFill>
  );
};

/** 12 one-beat cuts recalling every chapter, inverted to night. */
const Montage: React.FC<{ f: number }> = ({ f }) => {
  const k = Math.floor((f - 1500) / 15);
  const lf = (f - 1500) % 15; // local frame inside the cut
  const z = lerp(1.22, 1, easeOutExpo(lf / 7)); // crash-zoom settle
  const kEnv = env(f, HITS.kick, 5);
  let content: React.ReactNode = null;
  switch (k) {
    case 0: {
      const pts = [] as { x: number; y: number; r: number; red?: boolean }[];
      for (let i = 0; i < 512; i++) {
        const [x, y] = latticePos(i, 9);
        const d = Math.hypot(x - W / 2, y - H / 2);
        const r = 3 + 15 * sphereField(x, y) * (0.6 + 0.4 * Math.sin(d * 0.03 - lf * 0.6));
        pts.push({ x, y, r, red: i % 37 === 0 });
      }
      content = <DotsLayer pts={pts} tone="night" deps={[f]} />;
      break;
    }
    case 1:
      content = <Harmonograph t1={20 + lf * 5} t0={lf * 2} tone="night" variant={1} width={3} color={C.paper} />;
      break;
    case 2:
      content = <OpLines f={f} tone="night" amp={0.9 + 0.5 * kEnv} lensX={W / 2 + (lf - 7) * 40} wave={40} redIndex={9} />;
      break;
    case 3:
      content = (
        <Poster
          from={1}
          to={2}
          t={easeOutExpo(lf / 8)}
          show={{ paper: 1, circle: 1, quarter: 1, glyph: 1, bar: 1, dot: 1 }}
          tone="night"
          misreg={0}
          glyph="面"
        />
      );
      break;
    case 4:
      content = (
        <AbsoluteFill style={{ background: C.night }}>
          <Cube unfold={1} fold={1} lid={1} rx={-28} ry={38 + lf * 6} rz={0} scale={1.1} tone="night" />
        </AbsoluteFill>
      );
      break;
    case 5: {
      const pts = [] as { x: number; y: number; r: number; red?: boolean }[];
      for (let i = 0; i < 512; i++) {
        const [x, y] = phylloPos(i, lf * 0.05, 19.5);
        pts.push({ x, y, r: 2 + 13 * sphereField(x, y, W / 2, H / 2, 500), red: i % 21 === 0 });
      }
      content = <DotsLayer pts={pts} tone="night" deps={[f]} />;
      break;
    }
    case 6:
    case 7:
    case 8:
    case 9: {
      const ch = "点线面体"[k - 6];
      content = (
        <AbsoluteFill style={{ background: k % 2 ? C.red : C.night }}>
          <BigGlyph ch={ch} color={k % 2 ? C.night : C.paper} size={700} />
        </AbsoluteFill>
      );
      break;
    }
    case 10:
      content = <Truchet f={1140 + lf * 2 + 30} start={1140} tone="night" />;
      break;
    default: {
      const R = lerp(40, 1400, easeInExpo(lf / 14));
      content = (
        <AbsoluteFill style={{ background: C.night }}>
          <div style={{ position: "absolute", left: W / 2 - R, top: H / 2 - R, width: R * 2, height: R * 2, borderRadius: "50%", background: C.red }} />
        </AbsoluteFill>
      );
    }
  }
  return (
    <AbsoluteFill style={{ background: C.night, transform: `scale(${z})` }}>
      {content}
    </AbsoluteFill>
  );
};

/** 6-fold mirror of a moving harmonograph + dots. Steps 30deg per beat. */
const Kaleido: React.FC<{ f: number }> = ({ f }) => {
  const kEnv = env(f, HITS.kick, 5);
  const beats = Math.floor((f - 1680) / 15);
  const within = (f - 1680) % 15;
  const rot = (beats + easeOutExpo(within / 6)) * (Math.PI / 6);
  const sc = 1 + 0.06 * kEnv;
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <Canvas2D
        deps={[f]}
        draw={(ctx) => {
          ctx.translate(W / 2, H / 2);
          ctx.scale(sc, sc);
          ctx.rotate(rot);
          const wedge = Math.PI / 3;
          for (let k = 0; k < 6; k++) {
            for (const m of [1, -1]) {
              ctx.save();
              ctx.rotate(k * wedge);
              ctx.scale(1, m);
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.arc(0, 0, 1200, -wedge / 2, 0);
              ctx.closePath();
              ctx.clip();
              // source: a harmonograph segment sliding in time + dots on its path
              const t0 = (f - 1680) * 0.35;
              ctx.strokeStyle = C.paper;
              ctx.lineWidth = 2.4;
              ctx.beginPath();
              for (let s = 0; s <= 500; s++) {
                const [x, y] = harmono(t0 + s * 0.04, 1);
                const X = (x - W / 2) * 0.9;
                const Y = (y - H / 2) * 0.9;
                if (s === 0) ctx.moveTo(X, Y);
                else ctx.lineTo(X, Y);
              }
              ctx.stroke();
              for (let d = 0; d < 9; d++) {
                const [x, y] = harmono(t0 + d * 2.2 + 3, 0);
                ctx.fillStyle = d % 3 === 0 ? C.red : C.paper;
                ctx.beginPath();
                ctx.arc((x - W / 2) * 0.7, (y - H / 2) * 0.7, 6 + 10 * kEnv * (d % 3 === 0 ? 1 : 0.3), 0, Math.PI * 2);
                ctx.fill();
              }
              ctx.restore();
            }
          }
          // center dot
          ctx.fillStyle = C.red;
          ctx.beginPath();
          ctx.arc(0, 0, 22 + 14 * kEnv, 0, Math.PI * 2);
          ctx.fill();
        }}
      />
      <Caption f={f} a={1694} b={1786} zh="这就是动效。" en="THIS IS MOTION DESIGN." tone="night" plate />
    </AbsoluteFill>
  );
};

/** Bouncing ball as chronophotography — the first exercise of every animator. */
const Chrono: React.FC<{ f: number }> = ({ f }) => {
  // tape-stop: local time slows to zero over 1890..1920 (matches the audio)
  const stopP = clamp((f - 1890) / 30);
  const warped = f < 1890 ? f : 1890 + 30 * (1 - Math.pow(1 - stopP, 2.6)) / 2.6;
  const T = warped - 1800; // 0..~
  const hop = 15; // one hop per beat
  const floor = 800;
  const ballAt = (t: number) => {
    const n = Math.floor(t / hop);
    const u = (t - n * hop) / hop; // 0..1 within hop
    const hgt = 430 * Math.pow(0.88, n);
    const x = 250 + t * 13.2;
    const y = floor - hgt * 4 * u * (1 - u);
    return { x, y, u, n };
  };
  const b = ballAt(T);
  // squash on contact, stretch mid-fall
  const contact = Math.min(b.u, 1 - b.u);
  const squash = contact < 0.12 ? (0.12 - contact) / 0.12 : 0;
  const vy = Math.abs(1 - 2 * b.u);
  const sx = 1 + 0.45 * squash - 0.12 * vy * (1 - squash);
  const sy = 1 - 0.38 * squash + 0.22 * vy * (1 - squash);
  const R = 34;
  const ghosts: React.ReactNode[] = [];
  for (let t = 0; t <= T; t += 2) {
    const g = ballAt(t);
    const age = T - t;
    const strobe = t % 6 === 0; // every 3rd sample is a full "exposure"
    if (!strobe) continue;
    const rr = R;
    ghosts.push(
      <div
        key={t}
        style={{
          position: "absolute",
          left: g.x - rr,
          top: g.y - rr,
          width: rr * 2,
          height: rr * 2,
          borderRadius: "50%",
          background: strobe ? "transparent" : C.paper,
          border: strobe ? `1.5px solid ${C.paper}` : "none",
          opacity: strobe ? 0.06 + 0.55 * Math.exp(-age / 14) : 0.35,
        }}
      />,
    );
  }
  let trail = "";
  for (let t = 0; t <= T; t += 0.5) {
    const g = ballAt(t);
    trail += (t === 0 ? "M" : "L") + g.x.toFixed(1) + " " + g.y.toFixed(1);
  }
  const collapse = easeInExpo(stopP);
  const ox = lerp(0, W / 2 - b.x, collapse);
  const oy = lerp(0, H / 2 - b.y, collapse);
  const sc = lerp(1, 0.6, collapse);
  return (
    <AbsoluteFill style={{ background: C.night }}>
      <AbsoluteFill style={{ transform: `translate(${ox}px, ${oy}px) scale(${sc})`, transformOrigin: `${b.x}px ${b.y}px`, opacity: 1 - collapse * 0.85 }}>
        <div style={{ position: "absolute", left: 120, right: 120, top: floor + R, height: 2, background: C.paper, opacity: 0.6 }} />
        {Array.from({ length: 28 }).map((_, i) => (
          <div key={i} style={{ position: "absolute", left: 120 + i * 62, top: floor + R + 10, width: 2, height: i % 4 === 0 ? 22 : 10, background: C.paper, opacity: 0.5 }} />
        ))}
        <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
          <path d={trail} fill="none" stroke={C.paper} strokeWidth={1.5} strokeDasharray="2 7" opacity={0.55} />
        </svg>
        {ghosts}
        <div style={{ position: "absolute", left: 120, top: floor + R + 50, fontFamily: MONO, fontSize: 18, letterSpacing: "0.3em", color: C.paper, opacity: 0.7 }}>
          SQUASH · STRETCH · TIMING · ARC
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: b.x + ox - R,
          top: b.y + oy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: "50%",
          background: C.red,
          transform: `scale(${lerp(sx, 0.6, collapse)}, ${lerp(sy, 0.6, collapse)})`,
          transformOrigin: "50% 100%",
        }}
      />
    </AbsoluteFill>
  );
};

export const Drop: React.FC<{ f: number }> = ({ f }) => {
  if (f < 1500) return <Impact f={f} />;
  if (f < 1680) return <Montage f={f} />;
  if (f < 1800) return <Kaleido f={f} />;
  return <Chrono f={f} />;
};

// ===================================================================== 06 OUTRO
const Icon: React.FC<{ k: number; color: string }> = ({ k, color }) => {
  const s = 64;
  const st = { stroke: color, strokeWidth: 5, fill: "none" } as const;
  return (
    <svg width={s} height={s} viewBox="-32 -32 64 64">
      {k === 0 && <circle r={10} fill={color} />}
      {k === 1 && <line x1={-26} y1={0} x2={26} y2={0} {...st} />}
      {k === 2 && <rect x={-22} y={-22} width={44} height={44} fill={color} />}
      {k === 3 && (
        <g {...st} strokeLinejoin="round">
          <path d="M0 -26 L23 -13 L23 13 L0 26 L-23 13 L-23 -13 Z" />
          <path d="M-23 -13 L0 0 L23 -13 M0 0 L0 26" />
        </g>
      )}
      {k === 4 && (
        <g>
          <circle cx={12} r={10} fill={color} />
          <line x1={-28} y1={-8} x2={-6} y2={-8} {...st} strokeWidth={3} />
          <line x1={-22} y1={8} x2={-6} y2={8} {...st} strokeWidth={3} />
        </g>
      )}
    </svg>
  );
};

export const Outro: React.FC<{ f: number }> = ({ f }) => {
  const hearts = HITS.heart;
  const lub = env(f, hearts, 4);
  const dub = env(f - 7, hearts, 4);
  const words = ["点", "线", "面", "体", "动"];
  const en = ["POINT", "LINE", "PLANE", "VOLUME", "MOTION"];
  const appear = [1950, 1980, 2010, 2040, 2070];
  const rowOut = prog(f, 2088, 10, easeInExpo);
  // dot path: center -> leaves for the row -> lands as the full stop at 2160 -> home at 2235
  const finalX = 960 + 282 + 18; // just after "都只是一个点" (6 glyphs @ 92px, centered)
  const finalY = 586;
  const drop = clamp(snap(f, 2148, 0.55, 0.22), 0, 1.2);
  const home = prog(f, 2206, 28, easeInOutCubic);
  let dx = 960;
  let dy = 540;
  let dr = 20 * (1 + 0.3 * lub + 0.15 * dub);
  let dOpacity = f < 1946 ? 1 : 0;
  if (f >= 2148) {
    dOpacity = 1;
    dx = lerp(finalX + 150, finalX, clamp(drop));
    dy = lerp(finalY - 320, finalY, Math.min(drop, 1.2));
    dr = 12 * (1 + 0.3 * env(f, [2160], 5));
    dx = lerp(dx, 960, home);
    dy = lerp(dy, 540, home);
    dr = lerp(dr, 20, home);
  }
  return (
    <AbsoluteFill>
      {/* recap row */}
      <div style={{ position: "absolute", left: 0, top: 400, width: W, display: "flex", justifyContent: "center", gap: 90 }}>
        {words.map((w, i) => {
          const a = appear[i];
          const t = easeOutExpo(clamp((f - a) / 8));
          const active = f >= a && f < (appear[i + 1] ?? 2088);
          const out = clamp(rowOut * 1.3 - i * 0.06);
          return (
            <div
              key={i}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 18,
                opacity: t * (1 - out),
                transform: `translateY(${(1 - t) * 40 - out * 60}px)`,
              }}
            >
              <Icon k={i} color={active ? C.red : C.ink} />
              <div style={{ fontFamily: CJK_HEAVY, fontWeight: 900, fontSize: 88, lineHeight: 1, color: active ? C.red : C.ink }}>{w}</div>
              <div style={{ fontFamily: MONO, fontSize: 16, letterSpacing: "0.3em", color: C.ink, opacity: 0.6 }}>{en[i]}</div>
            </div>
          );
        })}
      </div>
      <Caption f={f} a={2100} b={2146} zh="而这一切，" en="AND ALL OF IT" tone="paper" align="center" y={500} size={92} />
      <Caption f={f} a={2152} b={2204} zh="都只是一个点" en="IS JUST ONE DOT" tone="paper" align="center" y={500} size={92} />
      <div
        style={{
          position: "absolute",
          left: dx - dr,
          top: dy - dr,
          width: dr * 2,
          height: dr * 2,
          borderRadius: "50%",
          background: C.red,
          opacity: dOpacity,
        }}
      />
    </AbsoluteFill>
  );
};

export { fg };
