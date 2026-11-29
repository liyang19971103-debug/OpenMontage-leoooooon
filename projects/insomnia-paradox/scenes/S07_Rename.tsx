import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, SANS, MONO, W, GlitchText, Mono, prog, ease, kickPulse, snarePulse, KineticLine } from "../lib/core";

// 36–44 s. The drop + the rename. "睡不着" gets struck out as a mislabel;
// the real name slams in: 半夜加班 — with a punch clock reading 03:47.
const STRIKE = 45; // 37.5 s
const SLAM = 90; // 39.0 s
const TAIL = 162; // ~41.4 s

export const S07Rename: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const F = f + at;
  const k = kickPulse(F);
  const s = snarePulse(F);
  const strike = prog(f, STRIKE, STRIKE + 6, ease.out);
  const slam = prog(f, SLAM, SLAM + 6, ease.back);
  const phase2 = f >= SLAM;
  const flash = Math.max(0, 1 - f / 5) + (phase2 ? Math.max(0, 1 - (f - SLAM) / 5) * 0.9 : 0);
  const colon = Math.floor(F / 15) % 2 === 0;
  const speed = (F * 38) % 160;

  return (
    <AbsoluteFill style={{ background: phase2 ? "#0D0702" : C.void, overflow: "hidden", transform: `scale(${1 + k * 0.018})` }}>
      {/* speed lines grid */}
      <AbsoluteFill
        style={{
          opacity: phase2 ? 0.55 : 0.25,
          backgroundImage: `linear-gradient(${phase2 ? "rgba(255,176,32,0.14)" : "rgba(57,243,255,0.1)"} 2px, transparent 2px)`,
          backgroundSize: `100% 160px`,
          backgroundPosition: `0 ${speed}px`,
        }}
      />
      <AbsoluteFill style={{ background: phase2 ? C.amber : C.white, opacity: s * 0.12 }} />

      {!phase2 && (
        <div style={{ position: "absolute", top: 420, width: W, textAlign: "center" }}>
          <KineticLine text="你不是" start={0} stagger={2} style={{ fontFamily: SANS, fontSize: 76, fontWeight: 700, color: C.grey, letterSpacing: 10 }} />
          <div style={{ position: "relative", display: "inline-block", marginTop: 20 }}>
            <GlitchText amount={strike * 0.6} seed="sbz" color={strike > 0.5 ? "rgba(234,246,255,0.35)" : C.white} style={{ fontFamily: SANS, fontSize: 240, fontWeight: 900, letterSpacing: 14 }}>
              睡不着
            </GlitchText>
            <div
              style={{
                position: "absolute",
                left: -30,
                top: "52%",
                height: 22,
                width: `${strike * 112}%`,
                background: C.red,
                transform: "rotate(-6deg)",
                transformOrigin: "left center",
                boxShadow: `0 0 30px ${C.red}`,
              }}
            />
          </div>
          <Mono style={{ color: C.red, fontSize: 30, marginTop: 30, opacity: strike, letterSpacing: 6 }}>{"✕ 错误归因 / MISLABELED"}</Mono>
        </div>
      )}

      {phase2 && (
        <>
          <div style={{ position: "absolute", top: 260, width: W, textAlign: "center", fontFamily: SANS, fontSize: 76, fontWeight: 700, color: C.white, letterSpacing: 10, opacity: prog(f, SLAM - 4, SLAM + 2) }}>
            你是在
          </div>
          <div style={{ position: "absolute", top: 360, width: W, display: "flex", justifyContent: "center", transform: `scale(${(2.4 - 1.4 * slam) * (1 + k * 0.03)})` }}>
            <GlitchText
              amount={Math.max(0.06, 1 - (f - SLAM) / 10)}
              seed="bylb"
              color={C.amber}
              style={{ fontFamily: SANS, fontSize: 230, fontWeight: 900, letterSpacing: 8, textShadow: `0 0 70px rgba(255,176,32,0.55)` }}
            >
              半夜加班
            </GlitchText>
          </div>

          {/* punch clock */}
          <div style={{ position: "absolute", left: 140, right: 140, top: 720, height: 250, border: `3px solid ${C.amber}`, background: "rgba(255,176,32,0.06)", opacity: prog(f, SLAM + 8, SLAM + 16) }}>
            <Mono style={{ position: "absolute", left: 26, top: 18, color: C.amber, fontSize: 22 }}>{"PUNCH CLOCK // 打卡"}</Mono>
            <Mono style={{ position: "absolute", right: 26, top: 18, color: Math.floor(F / 10) % 2 ? C.red : C.amber, fontSize: 22 }}>{"● OVERTIME"}</Mono>
            <div style={{ position: "absolute", top: 58, width: "100%", textAlign: "center", fontFamily: MONO, fontWeight: 700, fontSize: 140, color: C.amber, letterSpacing: 6, textShadow: `0 0 30px rgba(255,176,32,0.6)` }}>
              03<span style={{ opacity: colon ? 1 : 0.15 }}>:</span>47
            </div>
          </div>
          <div style={{ position: "absolute", top: 1000, width: W, display: "flex", justifyContent: "center", gap: 18 }}>
            {["无薪", "越权", "无效"].map((t, i) => (
              <div key={t} style={{ fontFamily: SANS, fontSize: 40, fontWeight: 800, color: i === 1 ? C.red : C.amber, border: `3px solid ${i === 1 ? C.red : C.amber}`, padding: "6px 26px", opacity: prog(f, SLAM + 20 + i * 8, SLAM + 26 + i * 8), transform: `translateY(${(1 - prog(f, SLAM + 20 + i * 8, SLAM + 26 + i * 8)) * 30}px)` }}>
                {t}
              </div>
            ))}
          </div>

          {/* the job you were never assigned */}
          <div style={{ position: "absolute", left: 140, right: 140, top: 1120, opacity: prog(f, TAIL, TAIL + 8) }}>
            <Mono style={{ color: C.grey, fontSize: 26 }}>{"TASK ▸ sleep.exe"}</Mono>
            <Mono style={{ color: C.cyan, fontSize: 26, marginTop: 8 }}>{"OWNER ▸ AUTONOMIC  (不归你管)"}</Mono>
          </div>
        </>
      )}
      <AbsoluteFill style={{ background: "#fff", opacity: flash }} />
    </AbsoluteFill>
  );
};
