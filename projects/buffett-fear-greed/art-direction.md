# Art Direction — 《别人恐惧时，我贪婪》致敬巴菲特

## Design read
Landscape 1920×1080, 30 fps, ≈75 s. Opening (0–9.5 s) in real beats; everything after it is choreographed in design beats and time-warped 1.15× (timeline.warp → lib/core.tsx designF), music stays at 95 BPM. Scene times in the table below are design-time (pre-warp). A gentle, premium tribute that turns one famous sentence into something the viewer
recognises in their own life. Not a finance lecture: **生活情感**, second person (你), warm female narrator, lo-fi groove at 95 BPM.
Every cut, word slam, pulse and SFX lands on the beat grid or on the exact frame the word is spoken (Doubao word timestamps).

## Colour = meaning
| Token | Hex | Means |
|---|---|---|
| bg | `#0C0A08` | warm near-black, fine grain, soft vignette |
| ink | `#EDE3D1` | warm white — people, neutral type |
| gold | `#D2AA5F` | Buffett / calm judgement / "read this now" |
| red | `#E5534B` | 贪婪 · 涨 (Chinese market convention) |
| green | `#3DB07D` | 恐惧 · 跌 |

Banned: neon, purple gradients, glitch, SaaS cards, stock `cut.type` scenes, any likeness of the real person.

## Type
Noto Serif SC (900/700/500) for hero lines, Noto Sans SC for captions/UI, Noto Sans Mono SC for labels — **bundled and subsetted**
in `public/fonts/` (tools/make_fonts.py) so the render is identical on every machine. Captions 44 px, bottom-centre, hidden whenever the
hero type already says the line.

## Rhythm
95 BPM (1 beat ≈ 18.95 frames, 1 bar ≈ 2.53 s). Kick pulses drive the whole frame (0.4 %) and every glowing dot; text enters with a soft
blur-rise; key words "slam" on the spoken frame. Music arc: heartbeat → **dead silence on the flatline** → piano → groove on the quote →
building arp up the chart → **tape-stop + freeze at the summit** → minor fall → full groove on the punchline → half-time for the crowd →
ticking drone for 2008 → warm groove for 我在买入 → lift for life → piano + one last heartbeat.

## Narrative spine (logic)
News (今天，巴菲特走了) → he left one sentence that most people get backwards → the sentence → **how** you do it backwards (buy the top /
sell the bottom, with friends' messages pushing you) → the inverted quote (别人贪婪，你更贪婪；别人恐惧，你更恐惧) → **why**: following the crowd
feels safe, and greed/fear are contagious → **proof**: 2008 everyone fled, he wrote 我在买入; in the frenzy he sat on 3000亿+ cash →
**meaning beyond stocks**: when everyone squeezes onto one road, pause; when nobody dares move, that's where the chance is → 热的时候冷静一点，
冷的时候勇敢一点 → 他走了 → next time everyone runs one way, think of this sentence → quote card, one last heartbeat.

## Signature devices
* The **gold pulse line**: ECG/market trace in the hook flatlines on 走了; it returns flat under the final card and beats once more (139).
* **你** is always the gold-labelled dot (chart → crowd → road); **巴菲特** is the gold dot that moves against the crowd.
* The quote is shown three times: as a monument (S02), edited into what most people do (S04), and as the epitaph (S08).

## Scenes and library sources (local/素材库(motion))
| # | time | subject | library source adapted |
|---|---|---|---|
| 1 | 0–7.6 | ECG/market pulse + candles → flatline · 突发 chyron · 1930—2026 · 他留下一句话 / 大多数人一辈子都做**反**了 (反 flips) | motion:298118 快讯台 (LIVE bar + chyron), self-authored trace |
| 2 | 7.6–15.2 | Quote typeset as a monument; words slam on the spoken frame; seesaw: 别人 vs 我 always opposite | reference:firewater-dark-line-style, reference:firewater-focus (local highlight) |
| 3 | 15.2–31.6 | One continuous chart: friends' messages stack in, 你 jumps in at the top (你买在这里), freeze, fall, 你 bails at the bottom (你卖在这里), rebound | reference:firewater-curve (one line, phases), reference:firewater-notifications (new on top, old dimmed), reference:firewater-cause (cause first, response a beat later) |
| 4 | 31.6–37.0 | The quote edited live: 我恐惧 struck → 你更贪婪, 我贪婪 struck → 你更恐惧 | reference:firewater-copies (same form, new marks) |
| 5 | 37.0–44.2 | Flock with 你 inside, warm 安全感 field; greed then fear ripple through it | atlas:particle-systems idea, reference:firewater-lens (one object in a group) |
| 6 | 44.2–59.4 | Gold dot walks against the stream → 2008 crash + headlines → column "Buy American. I Am." + 我在买入 → 3000亿+ cash counter while the market parties | reference:firewater-counter (fast count, final value holds), atlas:halftone/newsprint texture |
| 7 | 59.4–76.4 | 股票 + 选专业/找工作/买房子/去哪座城市 → perspective road: crowd in 热门, pause, empty 冷门 lane lights up as 机会 → 冷/热 dial | reference:firewater-time-depth (road to the horizon), reference:firewater-tether (slow pull, quick snap back, slight overshoot) |
| 8 | 76.4–91.0 | 他走了: the dot fades off the line → crowd runs one way → quote card + 致敬 · 沃伦·巴菲特 1930—2026 → one last heartbeat | callback to 1 + 2 |
