# 《巴菲特刚走两天，比特币跌出天际》: 9:16 · 71.5 s · Remotion atelier

Status: **render-ready.** Narration (23 Doubao 3.0 lines, voice 大壹 `multi_male_dayi_v3_uranus_bigtts`), score, SFX,
footage, generated stills, fonts and props are all in the repo. You don't need to generate anything before you render.

## Render on your machine (from the repo root)
```bash
cd remotion-composer && npm install && cd ..
```
```bash
python projects/btc-quantum-crash/render.py --draft
```
```bash
python projects/btc-quantum-crash/render.py
```
The final output is `renders/final.mp4` (1080×1920, 30 fps, crf 18, audio normalized to −14 LUFS). `--draft` renders half-res to
`renders/draft.mp4`. On a laptop, add `--concurrency 4`. Use `--browser-executable <chrome>` only if Remotion's own headless
shell can't start.

## The film
| time | scene | narration | picture |
|---|---|---|---|
| 0–7 | hook | 天塌了，投资客们！巴菲特刚走两天，比特币就跌出了天际！两天砸穿五万美元，最深一度跌超百分之二十五！ | Frame 0 already carries the claim: a 突发 header, 巴菲特刚走两天 / 比特币跌出天际, and the 天塌了 wall. The rows fall, the Buffett card (1930—2026.12.01, 48 小时) appears, then the particle ₿ assembles and plunges. The price line breaks $50,000 (glass) and **−25%+** slams in |
| 7–9.5 | carnage | 三十六亿美元杠杆被强平，恐慌指数跌到六。 | $3,600,000,000 counter over falling "LONG ×100 爆仓" tickets. The fear gauge needle dives to **6** |
| 9.5–11.5 | quantum | 发生了什么？两个字：量子。 | Blackout. **量子** slams in cyan over a quantum-chip clip |
| 11.5–20 | lock | 比特币，靠一把数学锁保护：私钥推公钥很容易，倒过来……宇宙毁灭也解不开。可量子计算机，理论上能倒着解。 | A padlock with the ₿ inside and the 私钥→公钥 one-way arrow (1 秒 vs ≈10万亿年; 宇宙才138亿岁). The quantum computer (Seedream) turns the arrow cyan, and the shackle pops: **锁，开了** |
| 20–26 | NSA | 这周，美国国安局催促尽快换上抗量子密码，市场炸了：锁要是能撬开，比特币还值多少钱？ | News card with a 尽快 stamp. It shatters on 炸了, then a scrambling $??,??? and a giant ？ |
| 26–30.5 | satoshi | 更吓人的是，中本聪时代约一百七十万枚老币，公钥就挂在链上。 | A 2009 block chain recedes into depth, ≈1,700,000 counts up, and the exposed keys light up red |
| 30.5–39 | fuse | 但量子只是火柴，真正的火药，是杠杆和出逃的资金。十一月ETF流出六十二亿美元…砸出四年来最狠的两天。 | A tiny match next to a huge 火药 block (杠杆 / 出逃的资金). Then the −$6.2B bar, the LIQ dominoes, a blast, **连环爆仓** and the 四年来最狠的两天 stamp |
| 39–51 | reality | 量子真能偷走你的币吗？至少现在，不能。…所以这次崩的不是密码，是信心。 | Cyan shield + **不能**. Bars for 1,000+ logical qubits needed vs today. Milestone 2027.01. 崩的不是密码 gets struck through → **信心** |
| 51–61.5 | you | 普通人，记住三件事：远离杠杆；只用闲钱…；盯紧抗量子升级… | Three numbered cards slam on the words: ✕恐慌割肉 ✕梭哈抄底, and a toggle that flips on at 开关 |
| 61.5–65 | buffett | 巴菲特留下的话：看不懂的，永远别碰。 | Seedream tribute still (glasses, newspaper, candle) and the quote in gold |
| 65–71.5 | CTA | 你是抄底，还是跑路？评论区聊聊，点赞关注，下次行情第一时间告诉你。 | A spinning ₿, 抄底 VS 跑路, 评论区告诉我, then the ♥点赞 / ＋关注 pills |

## Before you publish
* **Check the numbers.** They come from same-day reports (Dec 2–4, 2026), and venues disagree on the exact low. Sources are in
  `artifacts/research_brief.json`. "最深跌超25%" is ~$60K (Dec 2) to the reported ~$41.7K intraday low. If you need a more
  conservative claim, edit the H3 line and the `−25%` counter in `scenes/S01_Hook.tsx`.
* Add a small "不构成投资建议" line in the post caption.

## Re-generate (only if you change something)
| change | run |
|---|---|
| narration text / voice | edit `audio/lines.json` → `python audio/tts_all.py --instructions [--only H1] [--voice <SpeakerID>]` → `python audio/fit_tempo.py` |
| then (always after VO changes) | `python tools/build_timeline.py` → `python music/synth_music.py` → `python audio/prepare_props.py` |
| on-screen text with new characters | `python tools/make_fonts.py <dir with NotoSansSC[wght].ttf, SmileySans-Oblique.ttf, JetBrainsMono-*.ttf>` |
| your own music | drop a **120 BPM** track in `public/` and set `"musicFile"` in `artifacts/props.json` |
| look at frames | `BROWSER=<chrome> tools/stills.sh <outdir> <frame> …` (low-res stills, bundles once) |

## Files
- `timeline.json` is the single source of truth: the 120 BPM grid, scene cuts on beats, VO lines with word timestamps, `hits` (the spoken
  frame of every slam word), music sections and SFX cues. `tools/build_timeline.py` generates it.
- `music/synth_music.py` writes `public/music.wav`, `public/sfx.wav` and `lib/data.gen.ts` (the kick/snare/accent times the picture pulses to).
- `Composition.tsx` holds the cuts, shake, captions and ducking mix. `scenes/` contains S01…S11. `lib/core.tsx` holds the palette, fonts, envelopes, Slam and RGB Split.
  `lib/coin.ts` is the 3D particle ₿. `lib/captions.tsx` renders karaoke captions.
- `art-direction.md` covers the palette, type, motion rules and the 素材库 cards it reuses. `artifacts/` holds the research brief, script, decision log, asset manifest and props.

## Mix knobs (`artifacts/props.json`)
`musicVolume` 0.36 · `duckTo` 0.1 (music under VO) · `sfxVolume` 0.75 · `voVolume` 1.0 · `showCaptions` true.

## Credits
Footage: Pixabay #338956, #321537, #387110 (Pixabay Content License). Stills: Seedream v5 (fal.ai). Fonts: Noto Sans SC,
Smiley Sans 得意黑 and JetBrains Mono, all under SIL OFL 1.1. Narration: Doubao Seed-TTS 3.0. Music and SFX are synthesized in code.
