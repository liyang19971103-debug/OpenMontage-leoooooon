// Act 2 — 世界在排队 → 46 项世界第一
import React from "react";
import { AbsoluteFill } from "remotion";
import { BEAT, C, W } from "../timeline";
import { BRUSH, LATIN, SANS, SANS_B, SERIF, SERIF_M } from "../fonts";
import { LAND } from "../globePts";
import { Burst, Center, Clip, Dust, Flash, GoldText, Kicker, Photo, Rule, Seal, clamp, eIO, eOut, kickAt, lin, spr } from "../ui";

type P = { f: number; abs: number; dur: number };
const D2R = Math.PI / 180;

// ───────────────────────── GLOBE (b48–54) ─────────────────────────
const ORIGIN: [number, number] = [39.9, 116.4]; // 北京
const CITIES: { name: string; ll: [number, number]; at: number }[] = [
  { name: "SYDNEY", ll: [-33.9, 151.2], at: 0.4 },
  { name: "DUBAI", ll: [25.2, 55.3], at: 1.0 },
  { name: "PARIS", ll: [48.9, 2.35], at: 1.6 },
  { name: "LONDON", ll: [51.5, -0.13], at: 2.2 },
  { name: "NEW YORK", ll: [40.7, -74.0], at: 3.0 },
  { name: "SÃO PAULO", ll: [-23.5, -46.6], at: 3.6 },
];
const toV = (lat: number, lon: number) => {
  const a = lat * D2R, b = lon * D2R;
  return [Math.cos(a) * Math.sin(b), Math.sin(a), Math.cos(a) * Math.cos(b)];
};
const slerp = (p: number[], q: number[], t: number) => {
  const d = Math.acos(Math.min(1, p[0] * q[0] + p[1] * q[1] + p[2] * q[2]));
  if (d < 1e-6) return p;
  const s = Math.sin(d), A = Math.sin((1 - t) * d) / s, Bc = Math.sin(t * d) / s;
  return [p[0] * A + q[0] * Bc, p[1] * A + q[1] * Bc, p[2] * A + q[2] * Bc];
};
export const Globe: React.FC<P> = ({ f, abs, dur }) => {
  const k = kickAt(abs);
  const cx = 540, cy = 960, R = 410 * (0.9 + 0.1 * lin(f, 0, 14, 0, 1, eOut)) * (1 + k * 0.012);
  const lon0 = 112 - 115 * eIO(clamp(f / dur)); // spin west
  const tilt = 18 * D2R;
  const proj = (v: number[]) => {
    // rotate around Y by -lon0, then around X by tilt
    const b = -lon0 * D2R;
    const x1 = v[0] * Math.cos(b) + v[2] * Math.sin(b);
    const z1 = -v[0] * Math.sin(b) + v[2] * Math.cos(b);
    const y1 = v[1];
    const y2 = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
    const z2 = y1 * Math.sin(tilt) + z1 * Math.cos(tilt);
    return { x: cx + x1 * R, y: cy - y2 * R, z: z2 };
  };
  const o = toV(...ORIGIN);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 50%, #1d120b 0%, ${C.ink} 60%)` }}>
      <Dust f={f} n={50} opacity={0.5} />
      <svg width={W} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <radialGradient id="atm" cx="50%" cy="50%" r="50%">
            <stop offset="80%" stopColor="rgba(227,184,103,0)" />
            <stop offset="96%" stopColor="rgba(227,184,103,0.22)" />
            <stop offset="100%" stopColor="rgba(227,184,103,0)" />
          </radialGradient>
          <radialGradient id="body" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#2a1a10" />
            <stop offset="100%" stopColor="#0c0806" />
          </radialGradient>
        </defs>
        <circle cx={cx} cy={cy} r={R * 1.12} fill="url(#atm)" />
        <circle cx={cx} cy={cy} r={R} fill="url(#body)" stroke="rgba(227,184,103,0.35)" strokeWidth={1.5} />
        {LAND.map(([la, lo], i) => {
          const p = proj(toV(la, lo));
          if (p.z < 0) return null;
          return <circle key={i} cx={p.x} cy={p.y} r={2.1 + p.z * 1.4} fill={C.gold} opacity={0.25 + p.z * 0.6} />;
        })}
        {/* origin glow */}
        {(() => {
          const p = proj(o);
          return p.z > 0 ? (
            <g>
              <circle cx={p.x} cy={p.y} r={18 + k * 10} fill={C.cinnabarHi} opacity={0.35} />
              <circle cx={p.x} cy={p.y} r={8} fill={C.cinnabarHi} />
            </g>
          ) : null;
        })()}
        {CITIES.map((c, ci) => {
          const at = c.at * BEAT;
          if (f < at) return null;
          const t = lin(f, at, at + 14, 0, 1, eOut);
          const q = toV(...c.ll);
          const pts: string[] = [];
          const N = 48;
          for (let s = 0; s <= Math.round(N * t); s++) {
            const u = s / N;
            const v = slerp(o, q, u);
            const lift = 1 + 0.22 * Math.sin(Math.PI * u);
            const p = proj([v[0] * lift, v[1] * lift, v[2] * lift]);
            if (p.z < -0.15) continue;
            pts.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
          }
          const end = proj(q);
          const arrive = f - (at + 14);
          return (
            <g key={ci}>
              <polyline points={pts.join(" ")} fill="none" stroke={C.goldHi} strokeWidth={3.2} opacity={0.9} strokeLinecap="round" />
              {t >= 1 && end.z > -0.05 && (
                <g>
                  <circle cx={end.x} cy={end.y} r={6} fill={C.goldHi} />
                  <circle cx={end.x} cy={end.y} r={6 + Math.min(40, arrive * 2.2)} fill="none" stroke={C.goldHi} strokeWidth={2} opacity={clamp(1 - arrive / 20)} />
                  <text x={end.x + 14} y={end.y - 12} fill={C.cream} fontFamily={LATIN} fontSize={34} letterSpacing="4" opacity={clamp(arrive / 6)}>
                    {c.name}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <Center y={240} style={{ opacity: lin(f, 0, 8), transform: `translateY(${lin(f, 0, 12, 30, 0, eOut)}px)` }}>
        <GoldText size={150} font={BRUSH} glow={0.6}>这口中国味</GoldText>
      </Center>
    </AbsoluteFill>
  );
};

// ───────────────────────── QUEUE (b54–62) ─────────────────────────
const BUBBLES = [
  { who: "M", handle: "@mia.eats.london", text: "Waited 2 hours in line.\nTotally worth it.", side: "l", y: 330, at: 1, col: "#b8553d" },
  { who: "J", handle: "@jake_nyc_food", text: "Chinese food just hits different.", side: "r", y: 540, at: 2.5, col: "#4f6f8f" },
  { who: "L", handle: "@lea.cuisine", text: "Wait… smashed cucumber is a\n“Chinese salad”?!", side: "l", y: 720, at: 4, col: "#7c5b8f" },
  { who: "S", handle: "@sam.travels", text: "Congrats on the UNESCO listing!", side: "r", y: 930, at: 5.5, col: "#5c8a5a" },
];
export const Queue: React.FC<P> = ({ f, dur }) => (
  <AbsoluteFill style={{ background: C.ink }}>
    <Photo src="img/queue.jpg" f={f} dur={dur} zoom={[1.04, 1.2]} pan={[0, 40, 0, -60]} />
    <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(8,5,4,0.6) 0%, rgba(8,5,4,0.15) 40%, rgba(8,5,4,0.25) 60%, rgba(8,5,4,0.8) 100%)" }} />
    {BUBBLES.map((b, i) => {
      const at = b.at * BEAT;
      if (f < at) return null;
      const s = spr(f, at, { damping: 13, stiffness: 230 });
      const left = b.side === "l";
      return (
        <div key={i} style={{ position: "absolute", top: b.y, [left ? "left" : "right"]: 56, maxWidth: 760, display: "flex", gap: 18, alignItems: "flex-start",
          flexDirection: left ? "row" : "row-reverse", transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`, transformOrigin: left ? "left top" : "right top", opacity: clamp(s * 1.6) }}>
          <div style={{ width: 72, height: 72, borderRadius: 36, background: b.col, display: "grid", placeItems: "center", fontFamily: LATIN, fontSize: 40, color: "#fff", flexShrink: 0, border: `2px solid ${C.goldHi}` }}>{b.who}</div>
          <div style={{ background: "rgba(18,12,9,0.78)", border: "1.5px solid rgba(227,184,103,0.55)", borderRadius: 30, padding: "18px 28px", backdropFilter: "blur(6px)" }}>
            <div style={{ fontFamily: SANS, fontSize: 24, color: C.gold, marginBottom: 6 }}>{b.handle}</div>
            <div style={{ fontFamily: SANS, fontSize: 38, color: C.cream, lineHeight: 1.32, whiteSpace: "pre" }}>{b.text}</div>
          </div>
        </div>
      );
    })}
    <div style={{ position: "absolute", top: 1110, left: 0, width: W, textAlign: "center", fontFamily: SANS, fontSize: 22, color: "rgba(246,237,220,0.45)", letterSpacing: "0.2em", opacity: lin(f, BEAT, BEAT + 8) }}>
      海外网友评论 · 示意
    </div>
    {f >= BEAT * 6 && (
      <Center y={150} style={{ transform: `scale(${1.4 - 0.4 * spr(f, BEAT * 6, { damping: 10 })})` }}>
        <div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 92, color: C.ink, background: `linear-gradient(176deg, ${C.goldHi}, ${C.gold})`, padding: "4px 44px 10px", borderRadius: 70 }}>
          #ChineseFood
        </div>
      </Center>
    )}
  </AbsoluteFill>
);

// ───────────────────────── WORLD (b62–66) 4-up ─────────────────────────
const TILES = [
  { kind: "img", src: "img/foreigner.jpg" },
  { kind: "vid", src: "vid/lantern.mp4" },
  { kind: "vid", src: "vid/wok2.mp4" },
  { kind: "img", src: "img/friends.jpg" },
];
export const World: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const tw = 512, th = 700, gap = 16, x0 = (W - tw * 2 - gap) / 2, y0 = 300;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <Center y={150} style={{ opacity: lin(f, 0, 6) }}>
        <Kicker>W O R L D W I D E</Kicker>
      </Center>
      {TILES.map((t, i) => {
        const at = i * BEAT;
        if (f < at) return null;
        const s = spr(f, at, { damping: 14, stiffness: 200 });
        const x = x0 + (i % 2) * (tw + gap), y = y0 + Math.floor(i / 2) * (th + gap);
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: tw, height: th, overflow: "hidden", borderRadius: 18,
            transform: `perspective(1400px) rotateY(${(1 - s) * (i % 2 ? -80 : 80)}deg) scale(${1 + (i === Math.floor(f / BEAT) ? k * 0.02 : 0)})`,
            boxShadow: `0 0 0 2px ${C.goldLo}`, opacity: clamp(s * 2) }}>
            {t.kind === "img" ? <Photo src={t.src} f={f - at} dur={BEAT * 4} zoom={[1.12, 1.22]} /> : <Clip src={t.src} />}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// ───────────────────────── 46 · 世界第一 (b66–72) ─────────────────────────
export const First: React.FC<P> = ({ f, abs }) => {
  const k = kickAt(abs);
  const n = Math.round(46 * lin(f, 0, BEAT * 3.2, 0, 1, eOut));
  const hit = BEAT * 4;
  const s = spr(f, hit, { damping: 9, stiffness: 260 });
  const rays = f * 0.25;
  return (
    <AbsoluteFill style={{ background: C.ink }}>
      <AbsoluteFill style={{ background: `repeating-conic-gradient(from ${rays}deg at 50% 40%, rgba(227,184,103,0.09) 0deg 6deg, transparent 6deg 15deg)`,
        opacity: 0.5 + (f >= hit ? 0.5 : 0), WebkitMaskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 62%)", maskImage: "radial-gradient(circle at 50% 40%, #000 0%, transparent 62%)" }} />
      <Dust f={f} n={60} />
      <Center y={260} style={{ opacity: lin(f, 0, 8) }}>
        <Kicker>中国人类非遗总数</Kicker>
        <Rule p={lin(f, 2, 20, 0, 1, eOut)} w={460} style={{ marginTop: 22 }} />
        <div style={{ fontFamily: SERIF_M, fontSize: 34, color: C.dim, marginTop: 22, letterSpacing: "0.1em" }}>第21届非遗大会 · 首次在中国举办 · 厦门</div>
      </Center>
      <div style={{ position: "absolute", left: 0, width: W, top: 430, display: "flex", justifyContent: "center", alignItems: "flex-end",
        transform: `scale(${1 + k * 0.03 + (f >= hit ? (1 - s) * 0.3 : 0)})` }}>
        <GoldText size={480} font={SERIF} glow={0.8} sheen={lin(f, hit, hit + 18)} style={{ fontVariantNumeric: "tabular-nums" }}>{String(n)}</GoldText>
        <div style={{ fontFamily: SERIF, fontSize: 110, color: C.cream, marginBottom: 90, marginLeft: 12 }}>项</div>
      </div>
      {f >= hit - 1 && (
        <Center y={1000} style={{ transform: `scale(${1.7 - 0.7 * s})`, opacity: clamp(s * 2) }}>
          <GoldText size={200} font={BRUSH} glow={0.9}>世界第一</GoldText>
        </Center>
      )}
      <Seal id="first" text="第一" size={150} f={f} at={hit} style={{ left: 840, top: 980 }} rot={9} />
      <Burst f={f} at={hit} x={540} y={760} n={150} power={700} seed={21} life={46} />
      <Burst f={f} at={hit + 6} x={240} y={1000} n={60} power={380} seed={31} life={36} />
      <Burst f={f} at={hit + 10} x={850} y={600} n={60} power={380} seed={41} life={36} />
      <Flash f={f} at={hit} len={9} k={0.6} />
    </AbsoluteFill>
  );
};
