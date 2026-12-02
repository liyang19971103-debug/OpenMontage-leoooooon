import React from "react";
import { T_BODY, T_COSMOS, fallValue, formatReading } from "../film/timeline";

export interface TemperatureRulerProps {
  /** Left edge of the bar in px (sample used 1708). */
  x: number;
  temp: number;
  /** 0..1 off-scale hot regime (needle pinned to the top, reading in powers of ten). */
  hot?: number;
  opacity?: number;
  /** Show the needle + readout (false = empty ruler, shot 1). */
  showNeedle?: boolean;
  /** 0..1 reveal of the Δ307° bracket (shot 9). */
  delta?: number;
  /** Which side the readout sits on. */
  side?: "left" | "right";
  /** Unique id prefix for SVG defs. */
  id: string;
}

const TOP = 210;
const H = 560;
const MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";

/** Same visual language as the v2 sample ruler, extracted so the film can run one or two of them. */
export const TemperatureRuler: React.FC<TemperatureRulerProps> = ({
  x,
  temp,
  hot = 0,
  opacity = 1,
  showNeedle = true,
  delta = 0,
  side = "left",
  id,
}) => {
  if (opacity <= 0.001) return null;
  // in the off-scale regime the needle stays pinned at the top until the falling value drops below 37°
  const value = hot > 0.0001 ? fallValue(hot) : temp;
  const shownFrac = Math.max(0, Math.min(1, (value - T_COSMOS) / (T_BODY - T_COSMOS)));
  const needleY = TOP + H * (1 - shownFrac);
  const barCenter = 8;

  return (
    <svg
      width={1920}
      height={1080}
      viewBox="0 0 1920 1080"
      style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity }}
    >
      <defs>
        <linearGradient id={`${id}-grad`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#14062E" />
          <stop offset="35%" stopColor="#9B1D64" />
          <stop offset="72%" stopColor="#FF6B1A" />
          <stop offset="100%" stopColor="#FFF6D6" />
        </linearGradient>
      </defs>
      <g transform={`translate(${x}, 0)`}>
        <text x={barCenter} y={TOP - 22} fill="#FFF6D6" fillOpacity={0.92} fontFamily={MONO} fontSize={17} fontWeight={600} textAnchor="middle">
          37°
        </text>
        <rect x={0} y={TOP} width={16} height={H} rx={2} fill={`url(#${id}-grad)`} stroke="#FFF6D6" strokeOpacity={0.22} strokeWidth={1} />
        {[0, 0.25, 0.5, 0.75, 1].map((f, i) => {
          const y = TOP + H * f;
          const x1 = side === "left" ? -12 : 19;
          const x2 = side === "left" ? -3 : 28;
          return <line key={i} x1={x1} y1={y} x2={x2} y2={y} stroke="#FFF6D6" strokeOpacity={i === 0 || i === 4 ? 0.65 : 0.28} strokeWidth={1} />;
        })}
        <text x={barCenter} y={TOP + H + 30} fill="#FFF6D6" fillOpacity={0.55} fontFamily={MONO} fontSize={16} textAnchor="middle">
          -270°
        </text>

        {delta > 0.001 && (
          <g opacity={delta}>
            {/* bracket on the opposite side of the readout, drawn top→bottom */}
            <path
              d={`M ${side === "left" ? 40 : -24} ${TOP} h ${side === "left" ? 10 : -10} V ${TOP + H * delta} h ${side === "left" ? -10 : 10}`}
              fill="none"
              stroke="#FFF6D6"
              strokeOpacity={0.6}
              strokeWidth={1}
            />
            <text
              x={side === "left" ? 62 : -36}
              y={TOP + H / 2 + 6}
              fill="#FFF6D6"
              fillOpacity={0.9 * delta}
              fontFamily={MONO}
              fontSize={18}
              fontWeight={600}
              textAnchor={side === "left" ? "start" : "end"}
            >
              Δ307°
            </text>
          </g>
        )}

        {showNeedle && (
          <g transform={`translate(0, ${needleY})`}>
            {side === "left" ? (
              <polygon points="-16,0 -6,-5 -6,5" fill="#FFF6D6" />
            ) : (
              <polygon points="32,0 22,-5 22,5" fill="#FFF6D6" />
            )}
            <text
              x={side === "left" ? -26 : 42}
              y={5}
              fill="#FFF6D6"
              fontFamily={MONO}
              fontSize={16}
              fontWeight={600}
              textAnchor={side === "left" ? "end" : "start"}
            >
              {formatReading(temp, hot)}
            </text>
          </g>
        )}
      </g>
    </svg>
  );
};
