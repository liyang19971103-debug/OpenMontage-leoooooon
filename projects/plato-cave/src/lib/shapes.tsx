// Silhouette library (all in a 200×200 viewBox). Used both as puppets (lit) and as
// shadows on the wall (blurred, projected) — the same shape, two readings.
import React from "react";

export type ShapeId = "beast" | "vase" | "tree" | "man" | "bird" | "horse" | "heart" | "plus" | "bubble" | "dog" | "deer";

const beast =
  "M190,200 L180,125 C180,90 165,60 145,50 L150,12 L125,42 L115,18 L102,47 C80,50 55,60 35,75 L5,87 L10,97 L35,100 L30,104 L36,111 L42,104 L50,112 L57,105 L82,117 L55,122 L48,130 L40,124 L30,131 L15,128 C30,145 60,150 90,150 C110,165 115,190 110,200 Z M118,70 C124,66 132,68 133,74 C127,77 121,76 118,70 Z";

export const SHAPES: Record<ShapeId, React.ReactNode> = {
  beast: <path d={beast} fillRule="evenodd" />,
  vase: (
    <>
      <path d="M86,12 L114,12 L116,32 C142,44 160,72 155,112 C150,150 124,178 112,192 L88,192 C76,178 50,150 45,112 C40,72 58,44 84,32 Z" />
      <path d="M84,38 C60,36 52,62 64,74 L70,68 C62,60 64,48 84,48 Z" />
      <path d="M116,38 C140,36 148,62 136,74 L130,68 C138,60 136,48 116,48 Z" />
    </>
  ),
  tree: (
    <>
      <path d="M93,200 L96,122 L68,96 L74,90 L97,110 L98,78 L104,78 L105,106 L130,84 L135,91 L106,123 L109,200 Z" />
      <circle cx="100" cy="58" r="44" />
      <circle cx="58" cy="82" r="30" />
      <circle cx="144" cy="80" r="32" />
      <circle cx="74" cy="38" r="28" />
      <circle cx="128" cy="36" r="28" />
    </>
  ),
  man: (
    <>
      <circle cx="100" cy="28" r="17" />
      <path d="M86,50 L114,50 L120,112 L136,192 L122,195 L104,128 L96,128 L80,195 L66,192 L80,112 Z" />
      <path d="M88,54 L64,104 L73,108 L95,68 Z" />
      <path d="M112,54 L138,100 L129,105 L106,68 Z" />
    </>
  ),
  bird: <path d="M10,96 C50,58 78,66 98,92 C118,66 150,58 190,96 C150,82 124,90 106,110 L94,110 C76,90 50,82 10,96 Z" />,
  horse: (
    <path d="M58,198 L58,146 C52,116 50,92 66,62 L74,28 L88,50 C110,40 140,50 160,80 L176,104 C178,116 166,122 154,116 L132,106 C122,114 118,132 128,152 L146,198 Z M88,52 L80,70 L76,58 Z" />
  ),
  dog: (
    <path d="M44,104 C34,90 26,76 20,60 L27,57 C34,72 44,84 56,94 L136,92 L146,70 L152,52 L160,40 L166,56 L190,68 L196,80 L176,90 L162,96 L158,120 L152,196 L141,196 L137,140 L128,142 L126,196 L115,196 L112,138 L78,138 L72,196 L61,196 L58,140 L52,138 L48,196 L37,196 L40,132 C36,122 38,112 44,104 Z" />
  ),
  deer: (
    <path d="M52,112 C44,104 40,96 42,88 L134,84 L146,58 L138,40 L124,30 L130,26 L142,36 L140,16 L146,16 L148,38 L156,22 L162,24 L152,46 L156,54 L166,50 L172,62 L162,70 L154,74 L150,98 L148,124 L142,196 L134,196 L132,134 L124,134 L122,196 L114,196 L112,130 L74,130 L68,196 L60,196 L58,132 L54,132 L50,196 L42,196 L44,128 Z" />
  ),
  heart: <path d="M100,180 C60,150 18,118 18,74 C18,46 40,28 64,28 C80,28 94,38 100,52 C106,38 120,28 136,28 C160,28 182,46 182,74 C182,118 140,150 100,180 Z" />,
  plus: <path d="M86,24 L114,24 L114,86 L176,86 L176,114 L114,114 L114,176 L86,176 L86,114 L24,114 L24,86 L86,86 Z" />,
  bubble: <path d="M100,26 C150,26 186,56 186,96 C186,136 150,164 100,164 C88,164 76,162 66,158 L28,180 L40,146 C22,132 14,116 14,96 C14,56 50,26 100,26 Z M62,88 a10,10 0 1,0 0.1,0 Z M100,88 a10,10 0 1,0 0.1,0 Z M138,88 a10,10 0 1,0 0.1,0 Z" />,
};

/** A shape drawn at (x, y) top-left with size s, any fill, optional blur (shadow) and flip. */
export const Silhouette: React.FC<{
  id: ShapeId;
  x: number;
  y: number;
  size: number;
  fill?: string;
  blur?: number;
  opacity?: number;
  flip?: boolean;
  rotate?: number;
  skew?: number;
  style?: React.CSSProperties;
}> = ({ id, x, y, size, fill = "#000", blur = 0, opacity = 1, flip, rotate = 0, skew = 0, style }) => (
  <svg
    viewBox="0 0 200 200"
    width={size}
    height={size}
    style={{
      position: "absolute",
      left: x,
      top: y,
      overflow: "visible",
      opacity,
      filter: blur > 0 ? `blur(${blur}px)` : undefined,
      transform: `scaleX(${flip ? -1 : 1}) rotate(${rotate}deg) skewX(${skew}deg)`,
      transformOrigin: "50% 100%",
      ...style,
    }}
  >
    <g fill={fill} fillRule="evenodd">
      {SHAPES[id]}
    </g>
  </svg>
);
