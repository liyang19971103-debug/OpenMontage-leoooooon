import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, Mono, prog, ease, kickPulse, Brackets } from "../lib/core";

// 92–100 s. "不是真熬夜，只是不再把“睡着”当成任务——没了任务，身体自己就会接管。"
// Tonight's to-do list: every sleep task is struck and flung out on the
// beat; the title resolves to 今晚任务：无; then the body takes over (cyan).
const DEL = 75; // 94.5 s
const ITEMS = ["必须睡着", "必须睡满 8 小时", "半夜不许醒"];
const CLEARED = 112;
const TAKEOVER = 150; // ~97.0 s

export const S09Kpi: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const inP = prog(f, 0, 10, ease.out);
  const cleared = prog(f, CLEARED, CLEARED + 10);
  const take = prog(f, TAKEOVER, TAKEOVER + 14, ease.out);
  const dots = ".".repeat(1 + (Math.floor(f / 10) % 3));

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, rgba(${take > 0 ? "57,243,255" : "255,176,32"},0.08), transparent 60%)` }} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 360, height: 760, transform: `translateY(${(1 - inP) * 80}px) scale(${1 + k * 0.01})`, opacity: inP }}>
        <Brackets x={0} y={0} w={W - 220} h={760} color={take > 0 ? C.cyan : C.amber} />
        <Mono style={{ position: "absolute", left: 50, top: 46, color: C.amber, fontSize: 24 }}>{"TONIGHT.todo"}</Mono>
        <div style={{ position: "absolute", left: 50, top: 100, fontFamily: SANS, fontWeight: 900, fontSize: 90, color: C.white }}>
          今晚任务<span style={{ color: C.amber }}>{cleared > 0 ? "：无" : ""}</span>
        </div>
        {ITEMS.map((t, i) => {
          const d0 = DEL + i * 8;
          const st = prog(f, d0, d0 + 5);
          const fly = prog(f, d0 + 10, d0 + 24, ease.in);
          return (
            <div
              key={t}
              style={{
                position: "absolute",
                left: 50,
                top: 290 + i * 130,
                display: "flex",
                alignItems: "center",
                gap: 28,
                opacity: prog(f, 8 + i * 8, 16 + i * 8) * (1 - fly),
                transform: `translateX(${fly * 900}px) rotate(${fly * 12}deg)`,
              }}
            >
              <div style={{ width: 54, height: 54, border: `4px solid ${st > 0 ? C.red : C.white}`, position: "relative" }}>
                {st > 0 && <div style={{ position: "absolute", inset: 6, fontFamily: MONO, color: C.red, fontSize: 40, lineHeight: "38px", textAlign: "center" }}>✕</div>}
              </div>
              <div style={{ position: "relative", fontFamily: SANS, fontSize: 62, fontWeight: 700, color: st > 0 ? C.grey : C.white }}>
                {t}
                <div style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${st * 100}%`, background: C.red }} />
              </div>
            </div>
          );
        })}
        {/* the body takes over */}
        <div style={{ position: "absolute", left: 50, right: 50, top: 470, textAlign: "center", opacity: take, transform: `translateY(${(1 - take) * 24}px)` }}>
          <div style={{ fontFamily: SANS, fontSize: 66, fontWeight: 800, color: C.cyan, textShadow: `0 0 30px ${C.cyanDim}` }}>身体接管中{dots}</div>
          <div style={{ fontFamily: SANS, fontSize: 36, color: C.grey, marginTop: 18 }}>不是熬夜 · 只是不再考核自己</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
