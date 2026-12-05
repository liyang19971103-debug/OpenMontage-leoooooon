import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, SANS, MONO, W, H, hit, prog, ease, decay, mix, clamp, kickPulse, Slam, Split, Tag, CanvasLayer, fmt, Flash, seeded, win, Backdrop, Rise, lerpColor } from "../lib/core";
import { drawCoin } from "../lib/coin";

// ─────────────────────────────────────────────────────────────────────────────
// S02 · 三十六亿美元杠杆被强平，恐慌指数跌到六。
// Liquidation counter on top, liquidation "rain" behind, Fear & Greed gauge whose needle dives to 6.
export const S02Carnage: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const a = at;
  const cnt = prog(F, a, hit("qiangping") + 2, ease.out);
  const qp = hit("qiangping");
  const fear = hit("fear");
  const six = hit("six");
  const needle = prog(F, fear - 2, six + 2, ease.out);
  const val = Math.round(mix(52, 6, needle));
  const ang = mix(-90, 90, val / 100); // -90 = 0 (extreme fear) … +90 = 100
  const d6 = decay(F, six, 6);
  const gp = prog(F, fear - 8, fear + 2, ease.snap);
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow="rgba(255,46,63,0.2)" y={30} />
      {/* liquidation rain: falling red tickets */}
      <CanvasLayer
        F={F}
        draw={(ctx) => {
          ctx.font = `800 22px "QD Mono", monospace`;
          for (let i = 0; i < 46; i++) {
            const x = 40 + seeded(`rx${i}`) * 980;
            const sp = 22 + seeded(`rs${i}`) * 40;
            const y = ((seeded(`ry${i}`) * 2200 + (F - a) * sp) % 2300) - 200;
            const alpha = 0.18 + seeded(`ra${i}`) * 0.4;
            ctx.fillStyle = `rgba(255,46,63,${alpha})`;
            ctx.fillRect(x, y, 3, 60 + sp * 2);
            ctx.fillText(`LONG ×${[20, 50, 100, 125][i % 4]}  爆仓`, x + 12, y + 40);
          }
        }}
        style={{ opacity: 0.55 }}
      />
      <div style={{ position: "absolute", left: 0, width: W, top: 250, textAlign: "center" }}>
        <Tag color={C.red}>24 小时 · 强制平仓</Tag>
        <Split amt={decay(F, qp, 5) * 20}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 100, color: lerpColor("#F4F2EE", C.red, cnt), marginTop: 22, letterSpacing: -4, textShadow: `0 0 ${30 * cnt}px ${C.red}99` }}>
            ${fmt(3_600_000_000 * cnt)}
          </div>
        </Split>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.ink, marginTop: 6, opacity: prog(F, qp - 3, qp + 4) }}>
          ≈ <span style={{ color: C.red }}>36 亿美元</span> 杠杆灰飞烟灭
        </div>
      </div>
      {/* fear & greed gauge */}
      <div style={{ position: "absolute", left: W / 2 - 380, top: 760, width: 760, height: 520, opacity: gp, transform: `translateY(${(1 - gp) * 60}px)` }}>
        <svg width={760} height={430} viewBox="-380 -400 760 430">
          <defs>
            <linearGradient id="fg" x1="0" x2="1">
              <stop offset="0" stopColor={C.red} />
              <stop offset="0.5" stopColor="#7a7a7a" />
              <stop offset="1" stopColor={C.cyan} />
            </linearGradient>
          </defs>
          <path d="M -330 0 A 330 330 0 0 1 330 0" fill="none" stroke="url(#fg)" strokeWidth={36} strokeLinecap="round" opacity={0.85} />
          {Array.from({ length: 11 }).map((_, i) => {
            const t = (-180 + i * 18) * (Math.PI / 180);
            return <line key={i} x1={Math.cos(t) * 280} y1={Math.sin(t) * 280} x2={Math.cos(t) * 255} y2={Math.sin(t) * 255} stroke="rgba(255,255,255,0.5)" strokeWidth={4} />;
          })}
          <g transform={`rotate(${ang})`}>
            <line x1={0} y1={0} x2={0} y2={-300} stroke="#fff" strokeWidth={10} strokeLinecap="round" />
          </g>
          <circle r={26} fill="#fff" />
          <text x={-330} y={24} fill={C.red} fontFamily="QD Sans" fontWeight={900} fontSize={30} textAnchor="middle">
            恐慌
          </text>
          <text x={330} y={24} fill={C.cyan} fontFamily="QD Sans" fontWeight={900} fontSize={30} textAnchor="middle">
            贪婪
          </text>
        </svg>
        <div style={{ position: "absolute", left: 0, width: 760, top: 410, textAlign: "center" }}>
          <Split amt={d6 * 26}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 150, lineHeight: 1, color: val < 20 ? C.red : C.ink, transform: `scale(${1 + d6 * 0.25})`, textShadow: `0 0 ${50 * (d6 + 0.4)}px ${C.red}` }}>
              {val}
              <span style={{ fontSize: 48, color: C.dim }}>/100</span>
            </div>
          </Split>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1260, textAlign: "center", opacity: prog(F, six, six + 5) }}>
        <Tag solid color={C.red}>恐慌贪婪指数 · 极度恐慌</Tag>
      </div>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// S03 · 发生了什么？两个字：量子。   (blackout → 量子 slams over a real quantum-chip clip)
export const S03Quantum: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const lz = hit("liangzi");
  const vid = prog(F, lz - 2, lz + 10, ease.out);
  const d = decay(F, lz, 7);
  const two = at + 23;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: vid * 0.85, transform: `scale(${1.25 - 0.12 * vid + d * 0.05})`, filter: "saturate(1.3) hue-rotate(-8deg) brightness(0.8)" }}>
        <OffthreadVideo src={staticFile("media/chip.mp4")} muted startFrom={60} style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 46%, rgba(0,0,0,0.75), rgba(0,0,0,0.2) 70%, rgba(0,0,0,0.85))" }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 520, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: C.ink, opacity: 1 - prog(F, lz - 4, lz + 2) * 0.55 }}>
          <Rise text="发生了什么？" F={F} at={at} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: C.dim, marginTop: 18, opacity: prog(F, two, two + 6) }}>两个字：</div>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 790, textAlign: "center" }}>
        <Slam text="量子" F={F} at={lz} size={360} color={C.cyan} split={46} from={2.4} />
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1210, textAlign: "center", opacity: prog(F, lz + 4, lz + 12) }}>
        <Tag color={C.cyan}>QUANTUM · 量子计算</Tag>
      </div>
      <Flash F={F} at={lz} color={C.cyan} max={0.55} dur={5} />
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// S04 · 比特币，靠一把数学锁保护：私钥推公钥很容易，倒过来，普通电脑算到宇宙毁灭也解不开。
//       可量子计算机，理论上能倒着解。
// A line-drawn padlock with the particle ₿ inside; one-way arrow 私钥→公钥 (1 秒) vs the
// reverse (≈10万亿年, the universe is 138亿岁); the quantum computer turns the reverse arrow
// cyan and pops the shackle.
const Padlock: React.FC<{ F: number; draw: number; open: number; color: string; glow: number }> = ({ F, draw, open, color, glow }) => {
  const len = 1800;
  return (
    <svg width={520} height={600} viewBox="-260 -330 520 600" style={{ position: "absolute", left: W / 2 - 260, top: 330, overflow: "visible" }}>
      <g style={{ filter: `drop-shadow(0 0 ${10 + 26 * glow}px ${color})` }}>
        <path
          d="M -120 -40 L -120 -150 A 120 120 0 0 1 120 -150 L 120 -40"
          fill="none"
          stroke={color}
          strokeWidth={22}
          strokeLinecap="round"
          strokeDasharray={len}
          strokeDashoffset={len * (1 - draw)}
          transform={`translate(${open * 60} ${-open * 90}) rotate(${open * 28} 120 -40)`}
        />
        <rect x={-200} y={-40} width={400} height={300} rx={34} fill="rgba(5,5,6,0.55)" stroke={color} strokeWidth={10} strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
      </g>
    </svg>
  );
};

export const S04Lock: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const lockAt = hit("lock");
  const draw = prog(F, at, lockAt + 2, ease.out);
  const sy = hit("siyao"), gy = hit("gongyao"), dgl = hit("daoguolai"), yz = hit("yuzhou"), qc = hit("qc"), dzj = hit("daozhejie");
  const open = prog(F, dzj, dzj + 8, ease.back);
  const qcP = prog(F, qc - 4, qc + 12, ease.out);
  const lockColor = open > 0 ? C.red : lerpColor(C.ink, C.cyan, prog(F, lockAt - 2, lockAt + 6));
  const years = prog(F, yz - 10, yz + 10, ease.out);
  const fwd = prog(F, gy - 4, gy + 6, ease.out);
  const back = prog(F, dgl, dgl + 10, ease.out);
  const boxY = 1050;
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow="rgba(63,231,255,0.12)" y={32} />
      {/* the quantum computer arrives behind everything (Seedream still, same black/red/cyan grade) */}
      <AbsoluteFill style={{ opacity: qcP * 0.75, transform: `scale(${1.18 - 0.08 * qcP + (F - qc) * 0.0008}) translateY(${-60}px)` }}>
        <Img src={staticFile("media/quantum.jpg")} style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0.1), rgba(5,5,6,0.55) 55%, rgba(5,5,6,0.95))", opacity: qcP }} />
      <div style={{ position: "absolute", left: 0, width: W, top: 210, textAlign: "center", opacity: prog(F, lockAt - 3, lockAt + 5) * (1 - qcP) }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, color: C.ink }}>
          比特币的安全 = <span style={{ color: C.cyan }}>一把数学锁</span>
        </span>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 210, textAlign: "center", opacity: qcP * (1 - open) }}>
        <Slam text="量子计算机" F={F} at={qc} size={110} color={C.cyan} font={SANS} weight={900} split={18} from={1.4} />
      </div>
      <div style={{ opacity: 1 - qcP * 0.35, transform: `scale(${1 - qcP * 0.12})`, transformOrigin: "50% 40%" }}>
        <CanvasLayer F={F} draw={(ctx) => drawCoin(ctx, { cx: W / 2, cy: 760, size: 120, rotY: F * 0.06, rotX: 0.1, glow: 0.6, assemble: prog(F, at, at + 16), crack: open * 0.6, dot: 2.2 })} />
        <Padlock F={F} draw={draw} open={open} color={lockColor} glow={decay(F, lockAt, 8) + decay(F, dzj, 8) + 0.2} />
      </div>
      {/* one-way function diagram */}
      <div style={{ position: "absolute", left: 70, right: 70, top: boxY, height: 260, opacity: prog(F, sy - 4, sy + 4) }}>
        <Node x={0} label="私钥" sub="你的密码" color={C.ink} on={prog(F, sy - 3, sy + 5, ease.back)} />
        <Node x={640} label="公钥" sub="公开的地址" color={C.ink} on={prog(F, gy - 3, gy + 5, ease.back)} />
        {/* forward */}
        <svg width={940} height={260} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
          <line x1={300} y1={70} x2={300 + 330 * fwd} y2={70} stroke={C.cyan} strokeWidth={8} />
          {fwd > 0.95 && <path d="M 630 70 l -26 -16 l 0 32 z" fill={C.cyan} />}
          <line x1={640} y1={190} x2={640 - 330 * back} y2={190} stroke={qcP > 0.5 ? C.cyan : C.red} strokeWidth={8} strokeDasharray={qcP > 0.5 ? undefined : "18 14"} />
          {back > 0.95 && <path d="M 310 190 l 26 -16 l 0 32 z" fill={qcP > 0.5 ? C.cyan : C.red} />}
        </svg>
        <div style={{ position: "absolute", left: 300, width: 340, top: 8, textAlign: "center", fontFamily: MONO, fontWeight: 800, fontSize: 34, color: C.cyan, opacity: fwd }}>
          1 秒
        </div>
        <div style={{ position: "absolute", left: 300, width: 340, top: 206, textAlign: "center", opacity: back }}>
          {qcP < 0.5 ? (
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.red }}>✕ 普通电脑</div>
          ) : (
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, color: C.cyan }}>✓ 量子：倒着解</div>
          )}
        </div>
      </div>
      {/* the universe clock */}
      <div style={{ position: "absolute", left: 0, width: W, top: 640, textAlign: "center", opacity: win(F, yz - 10, qc - 2, 5, 6) }}>
        <div style={{ display: "inline-block", padding: "26px 36px", background: "rgba(5,5,6,0.88)", border: `2px solid ${C.red}` }}>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.dim }}>普通电脑倒推私钥，要算</div>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 78, color: C.red, letterSpacing: -2, textShadow: `0 0 30px ${C.red}88` }}>
            ≈{fmt(Math.round(10_000_000_000_000 * years))} 年
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: C.ink, marginTop: 6 }}>
            宇宙才 <span style={{ color: C.cyan }}>138 亿岁</span>
          </div>
        </div>
      </div>
      {open > 0 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 300, textAlign: "center" }}>
          <Slam text="锁，开了" F={F} at={dzj + 2} size={96} color={C.red} font={SANS} weight={900} split={24} />
        </div>
      )}
      <Flash F={F} at={dzj} color={C.red} max={0.5} />
    </AbsoluteFill>
  );
};

const Node: React.FC<{ x: number; label: string; sub: string; color: string; on: number }> = ({ x, label, sub, color, on }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 0,
      width: 300,
      height: 260,
      border: `3px solid ${color}`,
      background: "rgba(5,5,6,0.8)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      opacity: clamp(on),
      transform: `scale(${0.6 + 0.4 * on})`,
    }}
  >
    <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 72, color }}>{label}</div>
    <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 30, color: C.dim, marginTop: 8 }}>{sub}</div>
  </div>
);
