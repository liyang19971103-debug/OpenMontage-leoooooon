import React from "react";
import { AbsoluteFill, Img, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, SANS, MONO, W, H, hit, prog, ease, decay, mix, clamp, kickPulse, Slam, Split, Tag, CanvasLayer, Flash, Backdrop, noise1, win } from "../lib/core";
import { drawCoin } from "../lib/coin";

// ─────────────────────────────────────────────────────────────────────────────
// S08 · 量子真能偷走你的币吗？至少现在，不能。破解比特币要上千个逻辑量子比特，今天的机器还差得远；
//       开发者也承诺，明年一月底前拿出抗量子方案。所以这次崩的不是密码，是信心。
export const S08Reality: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const tz = hit("touzou"), bn = hit("buneng"), q1k = hit("qianlge"), cdy = hit("chadeyuan"), dev = hit("dev"), yy = hit("yiyue"), fa = hit("fangan"), mm = hit("mima"), xx = hit("xinxin");
  // three beats on one stage: [question+shield] → [gauge] → [roadmap] → [thesis]
  const s1 = 1 - prog(F, q1k - 8, q1k - 2);
  const s2 = win(F, q1k - 6, dev - 1, 6, 5);
  const s3 = win(F, dev - 3, mm - 4, 6, 5);
  const s4 = prog(F, mm - 4, mm + 2);
  const shield = prog(F, bn - 2, bn + 8, ease.back);
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow={`rgba(63,231,255,${0.1 + 0.12 * shield})`} y={42} />
      {/* beat 1 — the honest answer */}
      {s1 > 0 && (
        <AbsoluteFill style={{ opacity: s1 }}>
          <div style={{ position: "absolute", left: 80, right: 80, top: 230, textAlign: "center", fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.ink, lineHeight: 1.25, opacity: prog(F, tz - 8, tz) }}>
            量子真能<span style={{ color: C.red }}>偷走</span>你的币吗？
          </div>
          <CanvasLayer F={F} draw={(ctx) => {
            drawCoin(ctx, { cx: W / 2, cy: 760, size: 210, rotY: F * 0.05, rotX: 0.15, glow: 0.9 });
            // cyan shield ring + hex lattice
            if (shield > 0) {
              ctx.save();
              ctx.strokeStyle = C.cyan;
              ctx.shadowColor = C.cyan;
              ctx.shadowBlur = 30;
              ctx.lineWidth = 8;
              ctx.globalAlpha = clamp(shield);
              ctx.beginPath();
              ctx.arc(W / 2, 760, 300 * shield, 0, Math.PI * 2);
              ctx.stroke();
              ctx.lineWidth = 2;
              ctx.globalAlpha = 0.35 * clamp(shield);
              for (let i = 0; i < 12; i++) {
                const a0 = (i / 12) * Math.PI * 2 + F * 0.01;
                ctx.beginPath();
                ctx.arc(W / 2, 760, 330 * shield, a0, a0 + 0.35);
                ctx.stroke();
              }
              ctx.restore();
            }
          }} />
          {F >= bn - 2 && (
            <div style={{ position: "absolute", left: 0, width: W, top: 1090, textAlign: "center" }}>
              <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 52, color: C.dim, verticalAlign: "middle" }}>至少现在：</span>
              <Slam text="不能" F={F} at={bn} size={150} color={C.cyan} font={SANS} weight={900} split={30} style={{ verticalAlign: "middle" }} />
            </div>
          )}
        </AbsoluteFill>
      )}
      {/* beat 2 — how far away it is */}
      {s2 > 0 && (
        <AbsoluteFill style={{ opacity: s2 }}>
          <div style={{ position: "absolute", left: 90, right: 90, top: 330 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: C.ink, lineHeight: 1.3 }}>
              破解比特币需要
            </div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: C.cyan, letterSpacing: -4, textShadow: `0 0 40px ${C.cyan}66` }}>1,000+</div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.cyan }}>稳定的「逻辑量子比特」</div>
            <Bar label="需要" pct={prog(F, q1k, q1k + 18, ease.out)} color={C.cyan} top={70} />
            <Bar label="今天" pct={0.035 * prog(F, q1k + 14, q1k + 24, ease.out)} color={C.red} top={40} solid />
            <div style={{ marginTop: 40, textAlign: "right", opacity: prog(F, cdy - 2, cdy + 6) }}>
              <Slam text="还差得远" F={F} at={cdy} size={110} color={C.ink} font={SANS} weight={900} split={18} from={1.4} />
            </div>
          </div>
        </AbsoluteFill>
      )}
      {/* beat 3 — the roadmap */}
      {s3 > 0 && (
        <AbsoluteFill style={{ opacity: s3 }}>
          <div style={{ position: "absolute", left: 90, right: 90, top: 300 }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 60, color: C.ink }}>比特币开发者的承诺</div>
            <div style={{ position: "relative", marginTop: 120, height: 600 }}>
              <div style={{ position: "absolute", left: 38, top: 0, width: 6, height: 520 * prog(F, dev, yy + 6, ease.out), background: `linear-gradient(${C.red}, ${C.cyan})` }} />
              <Milestone top={0} on={prog(F, dev - 2, dev + 6)} color={C.red} date="2026.12" text="量子恐慌 · 暴跌" />
              <Milestone top={460} on={prog(F, yy - 2, yy + 6, ease.back)} color={C.cyan} date="2027.01 底前" text="拿出抗量子升级方案" check={prog(F, fa - 2, fa + 6, ease.back)} />
            </div>
          </div>
        </AbsoluteFill>
      )}
      {/* beat 4 — the thesis */}
      {s4 > 0 && (
        <AbsoluteFill style={{ opacity: s4 }}>
          <div style={{ position: "absolute", left: 0, width: W, top: 420, textAlign: "center" }}>
            <div style={{ position: "relative", display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: 92, color: C.dim }}>
              崩的不是密码
              <div style={{ position: "absolute", left: -10, top: "52%", height: 12, width: `${104 * prog(F, mm + 4, mm + 14, ease.out)}%`, background: C.red, boxShadow: `0 0 20px ${C.red}` }} />
            </div>
          </div>
          {F >= xx - 1 && (
            <div style={{ position: "absolute", left: 0, width: W, top: 640, textAlign: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 64, color: C.ink, opacity: prog(F, xx - 1, xx + 4) }}>是</div>
              <Slam text="信心" F={F} at={xx} size={360} color={C.red} split={50} from={2.2} />
            </div>
          )}
          <Flash F={F} at={xx} color={C.red} max={0.6} dur={6} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Bar: React.FC<{ label: string; pct: number; color: string; top: number; solid?: boolean }> = ({ label, pct, color, top, solid }) => (
  <div style={{ marginTop: top, display: "flex", alignItems: "center", gap: 24 }}>
    <div style={{ width: 120, fontFamily: SANS, fontWeight: 900, fontSize: 44, color }}>{label}</div>
    <div style={{ flex: 1, height: 64, border: `3px solid ${color}`, position: "relative" }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: `${Math.max(0, pct) * 100}%`, background: solid ? color : `repeating-linear-gradient(90deg, ${color} 0 18px, transparent 18px 26px)`, boxShadow: `0 0 24px ${color}` }} />
    </div>
  </div>
);

const Milestone: React.FC<{ top: number; on: number; color: string; date: string; text: string; check?: number }> = ({ top, on, color, date, text, check = 0 }) => (
  <div style={{ position: "absolute", left: 0, top: top - 4, display: "flex", alignItems: "flex-start", gap: 40, opacity: clamp(on), transform: `translateX(${(1 - on) * 60}px)` }}>
    <div style={{ width: 82, height: 82, borderRadius: 41, background: color, boxShadow: `0 0 30px ${color}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 50, color: "#000" }}>
      {check > 0 ? <span style={{ transform: `scale(${check})`, display: "inline-block" }}>✓</span> : null}
    </div>
    <div>
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 58, color }}>{date}</div>
      <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: C.ink, marginTop: 6 }}>{text}</div>
    </div>
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// S09 · 普通人，记住三件事：一，远离杠杆；二，只用闲钱，别恐慌割肉，也别梭哈抄底；
//       三，盯紧抗量子升级，那才是下轮行情的开关。
export const S09You: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const th = hit("three"), p1 = hit("p1"), p2 = hit("p2"), gr = hit("geru"), sh = hit("suoha"), p3 = hit("p3"), kg = hit("kaiguan");
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow="rgba(244,242,238,0.07)" y={40} />
      <div style={{ position: "absolute", left: 80, top: 210, opacity: prog(F, at, at + 6) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 48, color: C.dim }}>作为普通人</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: C.ink, lineHeight: 1.15 }}>
          记住<Slam text="三件事" F={F} at={th} size={96} color={C.orange} font={SANS} weight={900} split={16} from={1.5} />
        </div>
      </div>
      <Card F={F} at={p1} top={470} n="01" title="远离杠杆" sub="这两天爆掉的，全是它" color={C.red} />
      <Card F={F} at={p2} top={740} n="02" title="只用闲钱" color={C.cyan}>
        <div style={{ display: "flex", gap: 20, marginTop: 12 }}>
          <NoChip F={F} at={gr} text="恐慌割肉" />
          <NoChip F={F} at={sh} text="梭哈抄底" />
        </div>
      </Card>
      <Card F={F} at={p3} top={1010} n="03" title="盯紧抗量子升级" sub="下一轮行情的开关" color={C.orange}>
        <Toggle on={prog(F, kg - 2, kg + 6, ease.back)} />
      </Card>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ F: number; at: number; top: number; n: string; title: string; sub?: string; color: string; children?: React.ReactNode }> = ({ F, at, top, n, title, sub, color, children }) => {
  if (F < at - 3) return null;
  const p = prog(F, at - 3, at + 5, ease.snap);
  const d = decay(F, at, 6);
  return (
    <div
      style={{
        position: "absolute",
        left: 70,
        right: 70,
        top,
        height: 238,
        background: "rgba(14,15,18,0.92)",
        borderLeft: `14px solid ${color}`,
        boxShadow: `0 0 ${30 * d}px ${color}88, 0 20px 50px rgba(0,0,0,0.6)`,
        display: "flex",
        alignItems: "center",
        gap: 34,
        padding: "0 40px",
        opacity: p,
        transform: `translateX(${(1 - p) * 260}px) scale(${1 + d * 0.04})`,
      }}
    >
      <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 108, color, lineHeight: 1, letterSpacing: -6 }}>{n}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 70, color: C.ink, lineHeight: 1.1 }}>{title}</div>
        {sub && <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: C.dim, marginTop: 8 }}>{sub}</div>}
        {children}
      </div>
    </div>
  );
};

const NoChip: React.FC<{ F: number; at: number; text: string }> = ({ F, at, text }) => {
  const p = prog(F, at - 2, at + 5, ease.back);
  const strike = prog(F, at + 4, at + 12, ease.out);
  return (
    <div style={{ position: "relative", padding: "6px 18px", border: `3px solid ${C.red}`, fontFamily: SANS, fontWeight: 900, fontSize: 38, color: C.red, opacity: clamp(p), transform: `scale(${0.7 + 0.3 * p})` }}>
      ✕ {text}
    </div>
  );
};

const Toggle: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ position: "absolute", right: 40, top: 76, width: 150, height: 84, borderRadius: 42, background: on > 0.5 ? C.cyan : "rgba(244,242,238,0.15)", boxShadow: on > 0.5 ? `0 0 40px ${C.cyan}` : undefined }}>
    <div style={{ position: "absolute", top: 8, left: 8 + 66 * clamp(on), width: 68, height: 68, borderRadius: 34, background: "#fff" }} />
  </div>
);

// ─────────────────────────────────────────────────────────────────────────────
// S10 · 巴菲特留下的话：看不懂的，永远别碰。   (Seedream still: glasses, newspaper, candle)
export const S10Buffett: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const kb = hit("kanbudong"), bp = hit("biepeng");
  const t = F - at;
  const flicker = 0.92 + noise1(F * 0.35, 21) * 0.08;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.12 - t * 0.0011})`, filter: `brightness(${0.62 * flicker})`, opacity: prog(F, at, at + 8) }}>
        <Img src={staticFile("media/tribute.jpg")} style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.2) 40%, rgba(0,0,0,0.35) 70%, rgba(0,0,0,0.9))" }} />
      <div style={{ position: "absolute", left: 90, right: 90, top: 250 }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 44, color: C.gold, letterSpacing: 6, opacity: prog(F, at, at + 8) }}>巴菲特留下的话</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, color: C.ink, marginTop: 30, lineHeight: 1.2 }}>
          {F >= kb - 2 && <span style={{ opacity: prog(F, kb - 2, kb + 6) }}>看不懂的，</span>}
          <br />
          {F >= bp - 2 && <Slam text="永远别碰。" F={F} at={bp} size={110} color={C.gold} font={SANS} weight={900} split={14} from={1.3} />}
        </div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: 32, color: C.dim, marginTop: 40, opacity: prog(F, bp + 6, bp + 14) }}>— 沃伦·巴菲特 1930–2026</div>
      </div>
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// S11 · 你是抄底，还是跑路？评论区聊聊，点赞关注，下次行情第一时间告诉你。
export const S11Cta: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const cd = hit("chaodi"), pl = hit("paolu"), pc = hit("pinglun"), dz = hit("dianzan"), gz = hit("guanzhu");
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow="rgba(247,147,26,0.12)" y={36} />
      <CanvasLayer F={F} draw={(ctx) => drawCoin(ctx, { cx: W / 2, cy: 470, size: 150, rotY: F * 0.07, rotX: 0.2, glow: 0.8, assemble: prog(F, at, at + 14) })} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 720, display: "flex", gap: 30, alignItems: "center" }}>
        <Choice F={F} at={cd} text="抄底" color={C.orange} />
        <div style={{ fontFamily: DISPLAY, fontSize: 80, color: C.dim, opacity: prog(F, pl - 4, pl) }}>VS</div>
        <Choice F={F} at={pl} text="跑路" color={C.red} />
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1000, textAlign: "center", opacity: prog(F, pc - 3, pc + 4) }}>
        <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: C.ink }}>评论区告诉我 ↓</span>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 1130, display: "flex", justifyContent: "center", gap: 36 }}>
        <Pill F={F} at={dz} text="♥ 点赞" color={C.red} />
        <Pill F={F} at={gz} text="＋ 关注" color={C.orange} />
      </div>
    </AbsoluteFill>
  );
};

const Choice: React.FC<{ F: number; at: number; text: string; color: string }> = ({ F, at, text, color }) => {
  const p = prog(F, at - 3, at + 5, ease.back);
  const d = decay(F, at, 6);
  const k = kickPulse(F);
  return (
    <div
      style={{
        flex: 1,
        height: 220,
        border: `6px solid ${color}`,
        background: `${color}22`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: DISPLAY,
        fontSize: 140,
        color,
        opacity: clamp(p),
        transform: `scale(${(0.6 + 0.4 * p) * (1 + k * 0.03)})`,
        boxShadow: `0 0 ${20 + 50 * d}px ${color}88`,
      }}
    >
      {text}
    </div>
  );
};

const Pill: React.FC<{ F: number; at: number; text: string; color: string }> = ({ F, at, text, color }) => {
  const p = prog(F, at - 2, at + 6, ease.back);
  return (
    <div style={{ padding: "20px 46px", borderRadius: 60, background: color, color: "#000", fontFamily: SANS, fontWeight: 900, fontSize: 58, opacity: clamp(p), transform: `scale(${0.5 + 0.5 * p + kickPulse(F) * 0.04})` }}>
      {text}
    </div>
  );
};
