import React from "react";
import { AbsoluteFill, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { C, DISPLAY, SANS, MONO, W, H, hit, prog, ease, decay, mix, clamp, kickPulse, Slam, Split, Tag, CanvasLayer, fmt, Flash, seeded, win, Backdrop, noise1 } from "../lib/core";
import { drawCoin } from "../lib/coin";

// ─────────────────────────────────────────────────────────────────────────────
// S05 · 这周，美国国安局催促尽快换上抗量子密码，市场炸了：锁要是能撬开，比特币还值多少钱？
// Bulletin card + 尽快 stamp → the card shatters on 炸了 → "$??,???" scramble + giant ？
export const S05Nsa: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const nsa = hit("nsa"), jk = hit("jinkuai"), klz = hit("kangliangzi"), zl = hit("zhale"), qk = hit("qiaokai"), zds = hit("zhiduoshao");
  const cardIn = prog(F, at, at + 9, ease.snap);
  const shatter = clamp((F - zl) / 24);
  const broken = F >= zl;
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow={broken ? "rgba(255,46,63,0.25)" : "rgba(63,231,255,0.1)"} y={40} />
      {!broken && (
        <div style={{ position: "absolute", left: 90, right: 90, top: 330, transform: `translateY(${(1 - cardIn) * 120}px) rotate(${(1 - cardIn) * -4}deg)`, opacity: cardIn }}>
          <BulletinCard F={F} klz={klz} />
          {F >= jk - 1 && (
            <div style={{ position: "absolute", right: -10, top: 380, transform: `rotate(-12deg) scale(${mix(2.2, 1, prog(F, jk - 1, jk + 5, ease.snap))})`, opacity: prog(F, jk - 1, jk + 2) }}>
              <div style={{ border: `8px solid ${C.red}`, padding: "6px 28px", fontFamily: SANS, fontWeight: 900, fontSize: 120, color: C.red, letterSpacing: 10, background: "rgba(5,5,6,0.4)", textShadow: `0 0 30px ${C.red}` }}>
                尽快
              </div>
            </div>
          )}
        </div>
      )}
      {broken && shatter < 1 && (
        <CanvasLayer
          F={F}
          draw={(ctx) => {
            // the card breaks into shards that blow outward
            for (let i = 0; i < 60; i++) {
              const gx = i % 6, gy = Math.floor(i / 6);
              const x0 = 90 + gx * 150 + 75, y0 = 330 + gy * 70 + 35;
              const ang = Math.atan2(y0 - 700, x0 - 540) + (seeded(`a${i}`) - 0.5);
              const sp = 300 + seeded(`v${i}`) * 900;
              const x = x0 + Math.cos(ang) * sp * shatter;
              const y = y0 + Math.sin(ang) * sp * shatter + 900 * shatter * shatter;
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate((seeded(`r${i}`) - 0.5) * 8 * shatter);
              ctx.globalAlpha = 1 - shatter;
              ctx.fillStyle = i % 5 === 0 ? C.red : "rgba(20,22,26,0.95)";
              ctx.strokeStyle = "rgba(244,242,238,0.5)";
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.moveTo(-70, -32);
              ctx.lineTo(70 * seeded(`p${i}`), -36);
              ctx.lineTo(74, 30);
              ctx.lineTo(-60, 34 * seeded(`q${i}`));
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              ctx.restore();
            }
          }}
        />
      )}
      {broken && (
        <div style={{ position: "absolute", left: 0, width: W, top: 300, textAlign: "center" }}>
          <Slam text="市场炸了" F={F} at={zl} size={170} color={C.red} split={40} from={2} />
        </div>
      )}
      {F >= qk - 3 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 560, textAlign: "center", opacity: prog(F, qk - 3, qk + 4) }}>
          <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 66, color: C.ink }}>
            锁要是能<span style={{ color: C.red }}>撬开</span>，
          </span>
        </div>
      )}
      {F >= zds - 6 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 700, textAlign: "center" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 72, color: C.orange, opacity: prog(F, zds - 6, zds) }}>比特币还值多少钱？</div>
          <Split amt={decay(F, zds, 6) * 30 + 4}>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 168, color: C.ink, marginTop: 20, letterSpacing: -6 }}>
              ${scramble(F)}
            </div>
          </Split>
          <div style={{ fontFamily: DISPLAY, fontSize: 300, lineHeight: 0.9, color: C.red, opacity: prog(F, zds, zds + 5), transform: `scale(${1 + kickPulse(F) * 0.06})`, textShadow: `0 0 60px ${C.red}` }}>？</div>
        </div>
      )}
      <Flash F={F} at={zl} color="#fff" max={0.7} />
    </AbsoluteFill>
  );
};

const scramble = (F: number) => {
  const digits = "0123456789?";
  let s = "";
  for (let i = 0; i < 5; i++) s += digits[Math.floor(seeded(`d${i}-${Math.floor(F / 2)}`) * digits.length)];
  return s.slice(0, 2) + "," + s.slice(2);
};

const BulletinCard: React.FC<{ F: number; klz: number }> = ({ F, klz }) => {
  const hl = prog(F, klz - 2, klz + 8);
  return (
    <div style={{ background: "#E9E6DF", color: "#111", padding: 0, boxShadow: "0 30px 80px rgba(0,0,0,0.7)" }}>
      <div style={{ background: "#111", color: "#E9E6DF", padding: "22px 34px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontFamily: MONO, fontWeight: 800, fontSize: 30, letterSpacing: 6 }}>新闻速递 · NEWS</span>
        <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 26, color: C.red }}>● 12/2026</span>
      </div>
      <div style={{ padding: "34px 34px 40px" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, color: "#555" }}>据报道</div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, lineHeight: 1.2 }}>美国国家安全局（NSA）</div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, marginTop: 14, lineHeight: 1.4 }}>
          催促加快迁移至
          <span style={{ background: `linear-gradient(90deg, ${C.cyan} ${hl * 100}%, transparent ${hl * 100}%)`, padding: "0 6px" }}>抗量子密码（PQC）</span>
        </div>
        {[0.92, 0.75, 0.84, 0.6].map((w, i) => (
          <div key={i} style={{ height: 22, width: `${w * 100}%`, background: "#111", marginTop: 22, opacity: 0.85 }} />
        ))}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// S06 · 更吓人的是，中本聪时代约一百七十万枚老币，公钥就挂在链上。
// A chain of blocks receding into depth (2009 → 2010); ≈1,700,000 BTC; exposed keys glow red.
export const S06Satoshi: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const st = hit("satoshi"), n = hit("n170"), gk = hit("gongyao2");
  const cnt = prog(F, n - 2, n + 22, ease.out);
  const expose = prog(F, gk - 2, gk + 10);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ opacity: 0.35, filter: "hue-rotate(-20deg) saturate(0.6) brightness(0.6)" }}>
        <OffthreadVideo src={staticFile("media/qubits.mp4")} muted style={{ width: W, height: H, objectFit: "cover" }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(5,5,6,0.95), rgba(5,5,6,0.4) 50%, rgba(5,5,6,0.95))" }} />
      <CanvasLayer
        F={F}
        draw={(ctx) => {
          // perspective chain of blocks: z from near (bottom) to far (top centre)
          const cx = W / 2, hy = 520, cam = 600;
          const scroll = (F - at) * 0.035;
          for (let i = 13; i >= 0; i--) {
            const z = i + 1 - (scroll % 1);
            const s = cam / (cam + z * 260);
            const x = cx + Math.sin(z * 0.7 + 0.5) * 120 * s - 40 * s;
            const y = hy + 980 * s;
            const sz = 420 * s;
            const idx = i + Math.floor(scroll);
            const year = 2009 + Math.floor(idx / 6);
            const hot = expose > 0 && seeded(`hot${idx}`) < 0.7;
            const col = hot ? `rgba(255,46,63,${0.4 + 0.6 * expose})` : "rgba(247,147,26,0.85)";
            ctx.globalAlpha = Math.min(1, s * 2.2, Math.max(0, z - 0.6) * 1.5);
            ctx.strokeStyle = col;
            ctx.lineWidth = 3 * s + 1;
            ctx.fillStyle = "rgba(5,5,6,0.85)";
            // cube (front face + top + side)
            const d = sz * 0.28;
            ctx.beginPath();
            ctx.rect(x - sz / 2, y - sz / 2, sz, sz);
            ctx.fill();
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(x - sz / 2, y - sz / 2);
            ctx.lineTo(x - sz / 2 + d, y - sz / 2 - d);
            ctx.lineTo(x + sz / 2 + d, y - sz / 2 - d);
            ctx.lineTo(x + sz / 2, y - sz / 2);
            ctx.moveTo(x + sz / 2 + d, y - sz / 2 - d);
            ctx.lineTo(x + sz / 2 + d, y + sz / 2 - d);
            ctx.lineTo(x + sz / 2, y + sz / 2);
            ctx.stroke();
            ctx.font = `800 ${Math.round(48 * s)}px "QD Mono", monospace`;
            ctx.fillStyle = col;
            ctx.textAlign = "center";
            ctx.fillText(String(year), x, y - sz * 0.12);
            if (hot) {
              ctx.font = `700 ${Math.round(30 * s)}px "QD Mono", monospace`;
              ctx.fillText(`04${(seeded(`h${idx}`) * 1e8).toString(16).slice(0, 6)}…`, x, y + sz * 0.2);
              ctx.shadowColor = C.red;
              ctx.shadowBlur = 30 * expose;
              ctx.beginPath();
              ctx.arc(x + sz * 0.36, y - sz * 0.36, 10 * s + 4, 0, Math.PI * 2);
              ctx.fill();
              ctx.shadowBlur = 0;
            }
            // link to next
            ctx.strokeStyle = "rgba(247,147,26,0.35)";
            ctx.beginPath();
            ctx.moveTo(x, y - sz / 2);
            const s2 = cam / (cam + (z + 1) * 260);
            ctx.lineTo(cx + Math.sin((z + 1) * 0.7 + 0.5) * 120 * s2 - 40 * s2, hy + 980 * s2 + (420 * s2) / 2);
            ctx.stroke();
          }
          ctx.globalAlpha = 1;
          ctx.textAlign = "left";
        }}
      />
      <div style={{ position: "absolute", left: 0, width: W, top: 220, textAlign: "center", opacity: prog(F, st - 3, st + 5) }}>
        <Tag color={C.orange}>中本聪时代 · 2009—2010</Tag>
      </div>
      <div style={{ position: "absolute", left: 0, width: W, top: 320, textAlign: "center", opacity: prog(F, n - 3, n + 3) }}>
        <Split amt={decay(F, n, 6) * 20}>
          <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 132, color: C.orange, letterSpacing: -4, textShadow: `0 0 40px ${C.orange}88` }}>
            ≈{fmt(Math.round(1_700_000 * cnt))}
          </div>
        </Split>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 56, color: C.ink, marginTop: 4 }}>枚老比特币</div>
      </div>
      {F >= gk - 2 && (
        <div style={{ position: "absolute", left: 0, width: W, top: 1190, textAlign: "center" }}>
          <Tag solid color={C.red} style={{ fontSize: 40, opacity: 0.6 + 0.4 * (Math.floor(F / 6) % 2) }}>
            ⚠ 公钥暴露在链上
          </Tag>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// S07 · 但量子只是火柴，真正的火药，是杠杆和出逃的资金。
//       十一月ETF流出六十二亿美元，价格一跌，杠杆连环爆仓，砸出四年来最狠的两天。
// Scale contrast: a tiny match (量子) vs a huge powder block (杠杆 + 出逃资金). Then the ETF bar
// drains −$6.2B, liquidation dominoes topple, the block blows, 四年来最狠的两天 stamps.
export const S07Fuse: React.FC<{ at: number }> = ({ at }) => {
  const F = useCurrentFrame() + at;
  const hc = hit("huochai"), hy = hit("huoyao"), gg = hit("gangganzijin"), ct = hit("chutao");
  const etf = hit("etf"), n62 = hit("n62"), yd = hit("yidie"), bc = hit("baocang"), zh = hit("zuihen");
  const part2 = prog(F, etf - 6, etf + 4);
  const boom = clamp((F - bc) / 30);
  return (
    <AbsoluteFill>
      <Backdrop F={F} glow={`rgba(255,46,63,${0.12 + 0.2 * part2})`} y={45} />
      {/* part 1: match vs powder */}
      <div style={{ opacity: 1 - part2 }}>
        <div style={{ position: "absolute", left: 90, top: 420, width: 300, textAlign: "center", opacity: prog(F, hc - 4, hc + 4), transform: `scale(${mix(0.6, 1.25, prog(F, hc - 4, hc + 6, ease.back))})` }}>
          <Match F={F} lit={hc} />
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 52, color: C.cyan, marginTop: 10 }}>量子</div>
          <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.dim }}>= 火柴</div>
        </div>
        {F >= hy - 3 && (
          <div style={{ position: "absolute", left: 420, top: 290, width: 590, opacity: prog(F, hy - 3, hy + 3) }}>
            <div
              style={{
                height: 720,
                border: `6px solid ${C.red}`,
                background: "repeating-linear-gradient(135deg, rgba(255,46,63,0.16) 0 26px, rgba(5,5,6,0.6) 26px 52px)",
                transform: `scale(${mix(1.4, 1, prog(F, hy - 3, hy + 5, ease.snap)) * (1 + kickPulse(F) * 0.02)})`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 26,
                boxShadow: `0 0 ${40 + 60 * decay(F, hy, 8)}px ${C.red}66`,
              }}
            >
              <div style={{ fontFamily: DISPLAY, fontSize: 170, color: C.ink, lineHeight: 1 }}>火药</div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 72, color: "#000", background: C.red, padding: "6px 26px", opacity: prog(F, gg - 2, gg + 4), transform: `scale(${mix(1.6, 1, prog(F, gg - 2, gg + 4, ease.snap))})` }}>
                杠杆
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 64, color: "#000", background: C.red, padding: "6px 26px", opacity: prog(F, ct - 2, ct + 4), transform: `scale(${mix(1.6, 1, prog(F, ct - 2, ct + 4, ease.snap))})` }}>
                出逃的资金
              </div>
            </div>
          </div>
        )}
      </div>
      {/* part 2: ETF drain → dominoes → boom */}
      {part2 > 0 && (
        <>
          <div style={{ position: "absolute", left: 90, right: 90, top: 250, opacity: part2 * (1 - prog(F, bc - 4, bc + 4) * 0.6) }}>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: C.ink }}>11 月 · 比特币现货 ETF 净流出</div>
            <div style={{ marginTop: 18, height: 70, background: "rgba(244,242,238,0.08)", position: "relative" }}>
              <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: `${100 * prog(F, etf, n62 + 24, ease.out)}%`, background: C.red, boxShadow: `0 0 30px ${C.red}` }} />
            </div>
            <div style={{ fontFamily: MONO, fontWeight: 800, fontSize: 120, color: C.red, marginTop: 10, letterSpacing: -4, textShadow: `0 0 30px ${C.red}88` }}>
              −${fmt(6.2 * prog(F, n62 - 4, n62 + 20, ease.out), 1)}B
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 40, color: C.dim }}>≈ 62 亿美元离场</div>
          </div>
          <CanvasLayer
            F={F}
            draw={(ctx) => {
              // dominoes: liquidation cascade, each tile falls in sequence starting at 价格一跌
              const n = 9;
              for (let i = 0; i < n; i++) {
                const start = yd + i * ((bc - yd) / n);
                const fall = clamp((F - start) / 7);
                const x = 120 + i * 100, base = 1190;
                ctx.save();
                ctx.translate(x + 28, base);
                ctx.rotate((fall * Math.PI) / 2.6);
                ctx.globalAlpha = part2 * (1 - boom * 0.8);
                ctx.fillStyle = fall > 0 ? C.red : "rgba(244,242,238,0.85)";
                ctx.shadowColor = C.red;
                ctx.shadowBlur = fall > 0 ? 20 : 0;
                ctx.fillRect(-28, -230, 56, 230);
                ctx.shadowBlur = 0;
                ctx.fillStyle = "#000";
                ctx.font = `800 26px "QD Mono", monospace`;
                ctx.save();
                ctx.rotate(-Math.PI / 2);
                ctx.fillText("LIQ", 70, 9);
                ctx.restore();
                ctx.restore();
              }
              // the blast (particles) when 爆仓 lands
              if (boom > 0) {
                for (let i = 0; i < 160; i++) {
                  const ang = seeded(`b${i}`) * Math.PI * 2;
                  const sp = 200 + seeded(`bs${i}`) * 900;
                  const x = 540 + Math.cos(ang) * sp * boom;
                  const y = 1050 + Math.sin(ang) * sp * boom + 400 * boom * boom;
                  ctx.globalAlpha = 1 - boom;
                  ctx.fillStyle = i % 4 === 0 ? "#fff" : i % 2 ? C.red : C.orange;
                  const s = 4 + seeded(`bz${i}`) * 10;
                  ctx.fillRect(x, y, s, s);
                }
                ctx.globalAlpha = 1;
              }
            }}
          />
          {F >= bc - 1 && (
            <div style={{ position: "absolute", left: 0, width: W, top: 820, textAlign: "center" }}>
              <Slam text="连环爆仓" F={F} at={bc} size={150} color={C.red} split={44} from={2.2} />
            </div>
          )}
          {F >= zh - 1 && (
            <div style={{ position: "absolute", left: 0, width: W, top: 1010, textAlign: "center", transform: "rotate(-4deg)" }}>
              <div style={{ display: "inline-block", border: `7px solid ${C.ink}`, padding: "8px 30px", transform: `scale(${mix(1.8, 1, prog(F, zh - 1, zh + 5, ease.snap))})`, opacity: prog(F, zh - 1, zh + 2), background: "rgba(5,5,6,0.6)" }}>
                <span style={{ fontFamily: SANS, fontWeight: 900, fontSize: 76, color: C.ink, letterSpacing: 4 }}>四年来最狠的两天</span>
              </div>
            </div>
          )}
          <Flash F={F} at={bc} color={C.red} max={0.7} dur={6} />
        </>
      )}
    </AbsoluteFill>
  );
};

/** a single match: stick + head, flame flickers after `lit` */
const Match: React.FC<{ F: number; lit: number }> = ({ F, lit }) => {
  const on = F >= lit;
  const fl = 1 + noise1(F * 0.6, 4) * 0.15;
  return (
    <svg width={140} height={300} viewBox="-70 -170 140 300" style={{ overflow: "visible" }}>
      <rect x={-7} y={-10} width={14} height={140} fill="#C8A276" />
      <ellipse cx={0} cy={-14} rx={13} ry={18} fill="#7A1E1E" />
      {on && (
        <g transform={`scale(${fl * prog(F, lit, lit + 4, ease.back)})`} style={{ filter: `drop-shadow(0 0 18px ${C.orange})` }}>
          <path d="M 0 -120 C 26 -70 30 -40 0 -22 C -30 -40 -26 -70 0 -120 Z" fill={C.orange} />
          <path d="M 0 -84 C 12 -56 14 -40 0 -28 C -14 -40 -12 -56 0 -84 Z" fill="#FFE7A8" />
        </g>
      )}
    </svg>
  );
};
