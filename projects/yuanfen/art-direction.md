# Art direction: 《相遇那一刻，缘分就用完了》

## The one idea
The **red thread** (红线) is the only colour in the film. It burns out the moment two people meet: fate's job is done. From then on, **every move is a Go stone placed by a person**, and the thread is rebuilt one stone at a time. At the end the two figures walk toward each other again, and **their own steps lay down the thread**. This time it holds.

Every image is a literal picture of the line being spoken, so the film reads with the sound off.

## Palette (selective colour, from 素材库 atlas:selective-color 局部保色)
| token | hex | use |
|---|---|---|
| 宣纸 paper | `#EEE7D8` | ground, fibre + grain texture |
| 墨 ink | `#16140F` | all drawing; greys are ink at lower alpha (浓淡) |
| 朱砂 vermilion | `#C2311F` | **only** the thread, the ensō, the strike-out, seals, the sun |
| ember | `#FF8A3D` | the thread burning (hook, flashback) |

## Type
- **Ma Shan Zheng** (毛笔楷书) for every calligraphy title, revealed with the brush-mask technique from 素材库 **motion:112052 水墨书法标题卡**: brush sweep, mask reveal, vermilion hairline, then the seal.
- **Noto Serif SC** for subtitles: ink with a paper halo (paper-coloured with a dark halo on the scroll table).
- Vertical columns (竖排) are read right to left, like a hand-scroll.

## Library reuse (local/素材库(motion))
| card | used as |
|---|---|
| motion:112052 水墨书法标题卡 | `BrushTitle` + `Seal` (all titles; 事在人为 at 68 s) |
| motion:394243 宣纸手卷 · 品牌叙事 | S07 hand-scroll unroll, painted half and blank half (留白) |
| motion:878 面板擦除 · 墨色竖条 | ink-bar wipe into the drop (36 s) |
| atlas:ink-bleed 墨水洇开 | ink-blot and paper-wash cuts (6 / 18 / 28 / 62 / 76 s) |
| atlas:selective-color 局部保色 | vermilion-only colour rule |
| atlas:silhouette-animation 剪影动画 | 点景人物 figures (斗笠 / 油纸伞) |
| atlas:cinemagraph 局部动态照片 | mist drift and ripples on otherwise still paintings |

## Motion on the music (120 BPM, 1 beat = 15 frames)
- Taiko kicks give a global 0.8 % camera breath (`kickPulse`). Each Go stone lands exactly on a beat, with a clack SFX and an ink ripple ring.
- Big moments sit on bar downbeats: the thread burns at 3.0 s, the strike-out at 30.5 s, the drop at 36.0 s, 约 / 让 / 等 / 改 at 40, 44, 48 and 49.5 s, 事在人为 with gong and tutti at 68.0 s, and the meeting knot with a gong at 82.0 s. Long shots are broken into beat cuts or punch-ins (board labels, the four drift shots).
- Cuts are on bar lines and covered by ink transitions.

## Composition rules
- One subject per frame, readable at thumbnail size. Generous 留白.
- The mountains wash out to paper at their feet (mist), never hard-edged.
- No stock motion-graphic look: no glow UI, no gradients other than ink washes.
