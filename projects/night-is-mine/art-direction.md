# Art Direction — 《白天不属于你》

## Design read
Douyin 9:16, 76 s, hook-led emotional short built on a viral line (40 万赞):
「我为什么要熬夜？因为我的生活是空虚的。那我问你，你为什么不在白天去填补你的空虚，而非要熬夜来填补呢？因为很简单，白天的世界，是不属于你的。」
Only two edits to the line: 「而非要熬夜来填补你的空虚呢」→「而非要熬夜来填补呢」 (避免重复) and a pause before 「白天的世界」.

Spine: the line (0–16 s) → proof: count your day as a ledger, 24 h → 2 h (16–41 s) → name it: 报复性熬夜 (41–54 s)
→ reframe the same night as yours (54–61 s) → 别再骂自己，你只是太想做一会儿自己 + the whole city's late windows light up (61–68 s)
→ CTA 还没睡的，评论区报个时间；点赞关注 (68–76 s).

## Colour = meaning
| Token | Hex | Means |
|---|---|---|
| ink / night | `#04060B` `#0A1224` | the night |
| amber | `#FFB54A` | time that belongs to you (your window, the sliver, the timer) |
| day white / grey | `#E9ECEF` `#9AA3AD` | the day, owned by others (cold, washed out) |
| stamp red | `#E8412F` | someone else's claim on your time |

## Texture
One film stock for every plate: Cinestill 800T, grain, red-orange halation, ink-blue shadows (shared Seedream suffix in
`tools/gen_images.py`). In Remotion every plate passes one of four grades (`night` / `cold` / `warm` / `hollow`), then global
SVG grain + vignette. The 3D city is lit with the same palette (cold day, ink night, amber windows + additive halos).

## Type
Serif (Noto Serif SC 900) for the spoken line — literary, intimate. Sans 900 for the ledger (a receipt). JetBrains Mono for
clocks and counters. Every character appears when the narrator says it (word timestamps from Doubao 3.0).
「空虚」 is set hollow (stroke only). Safe area: hero type y 240–700, ledger captions y 1400, nothing below y 1560.

## Rhythm
90 BPM, beat = 20 frames. The clock tick is the motif (intro, tension, break). Each VO line is placed so its key character
lands on a (half-)beat: drop on 「不属于」, ledger stamps on 闹钟/地铁/老板/消息/累, chime on 「这一点」, sparkle arpeggio on 「自己」.

## Signature devices
1. The match cut clock → sun: the ticking clock of 「因为很简单」 becomes the sun of the day city.
2. The window city: in daylight every window is occupied; on the drop the city goes dark and only your amber window stays.
   At the end the camera pulls back and other amber windows light up one by one — you are not the only one awake.
3. The ledger dial: the day is stamped away by others; the counter rolls 24 → 02 小时; the sliver 00–02 is 「你」.
4. The same bed photo twice: graded hollow/blue in the hook (空虚), warm amber at 「哪怕只是刷刷手机」 — the same night, reframed as yours.

Banned: stock cut.type scenes, purple AI gradients, rounded SaaS cards, any text-only slide without a living background.
