import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, Mono, prog, ease, kickPulse, Brackets } from "../lib/core";

// 50–54 s. Tonight's KPI sheet. Every sleep target gets struck and flung
// out on 16ths; the sheet title resolves to "今晚 KPI：无".
const DEL = 45; // 51.5 s
const ITEMS = ["23:00 前必须睡着", "必须睡满 8 小时", "半夜不许醒"];

export const S09Kpi: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const inP = prog(f, 0, 10, ease.out);
  const cleared = prog(f, DEL + 30, DEL + 40);

  return (
    <AbsoluteFill style={{ background: C.void }}>
      <AbsoluteFill style={{ background: "radial-gradient(circle at 50% 45%, rgba(255,176,32,0.07), transparent 60%)" }} />
      <div style={{ position: "absolute", left: 110, right: 110, top: 360, height: 760, transform: `translateY(${(1 - inP) * 80}px) scale(${1 + k * 0.01})`, opacity: inP }}>
        <Brackets x={0} y={0} w={W - 220} h={760} color={C.amber} />
        <Mono style={{ position: "absolute", left: 50, top: 46, color: C.amber, fontSize: 24 }}>{"NIGHT_REVIEW.xlsx"}</Mono>
        <div style={{ position: "absolute", left: 50, top: 100, fontFamily: SANS, fontWeight: 900, fontSize: 90, color: C.white }}>
          今晚 KPI<span style={{ color: C.amber }}>{cleared > 0 ? "：无" : ""}</span>
        </div>
        {ITEMS.map((t, i) => {
          const d0 = DEL + i * 6;
          const st = prog(f, d0, d0 + 5);
          const fly = prog(f, d0 + 8, d0 + 20, ease.in);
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
                opacity: prog(f, 6 + i * 5, 14 + i * 5) * (1 - fly),
                transform: `translateX(${fly * 900}px) rotate(${fly * 12}deg)`,
              }}
            >
              <div style={{ width: 54, height: 54, border: `4px solid ${st > 0 ? C.red : C.white}`, position: "relative" }}>
                {st > 0 && <div style={{ position: "absolute", inset: 6, fontFamily: MONO, color: C.red, fontSize: 40, lineHeight: "38px", textAlign: "center" }}>✕</div>}
              </div>
              <div style={{ position: "relative", fontFamily: SANS, fontSize: 58, fontWeight: 700, color: st > 0 ? C.grey : C.white }}>
                {t}
                <div style={{ position: "absolute", left: 0, top: "52%", height: 6, width: `${st * 100}%`, background: C.red }} />
              </div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 50, right: 50, top: 580, textAlign: "center", opacity: cleared }}>
          <div style={{ fontFamily: SANS, fontSize: 52, fontWeight: 700, color: C.white }}>
            不是熬夜 · <span style={{ color: C.amber }}>只是撤销考核</span>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
