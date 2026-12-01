# 《相遇那一刻，缘分就用完了》: 16:9 · 90 s · Remotion atelier

Status: **render-ready.** Picture, score, SFX, captions and fonts are all in this folder. The narration is synthesized on
your machine with your Doubao voice. Then you render.

## On your machine (from the repo root)

1. Narration (Doubao TTS, uses the speaker configured in your `.env`):
```bash
python projects/yuanfen/audio/prepare_audio.py
```
Useful flags: `--voice <SpeakerID>`, `--model-id doubao-seed-tts-3.0 --instructions` (sends each line's delivery note),
`--speech-rate 5`, `--only L02,L25` (re-do just these lines) and `--no-tts` (music + captions only). Each clip is
trimmed, normalized to −16 LUFS and fitted into its beat slot (it is sped up by at most 1.18×). The script then writes
`artifacts/props.json`.

2. Draft (half-res) and final render:
```bash
python projects/yuanfen/render.py --draft
```
```bash
python projects/yuanfen/render.py
```
The output goes to `renders/final.mp4` (1920×1080, 30 fps, crf 18).
On a laptop, add `--concurrency 4`. Too much concurrency runs out of memory and stalls frames. The whole render may take
up to `--timeout-min` minutes (default 240). If you pass `--browser-executable`, the system Chrome is slower than
Remotion's bundled headless shell, so use it only when the default browser does not work.

To preview in Studio, first stage the sources by running one render (or copy this folder to
`remotion-composer/projects/yuanfen/`). Then run:
```bash
cd remotion-composer && npx remotion studio projects/yuanfen/index.tsx --public-dir=../projects/yuanfen/public
```

## The film

| time | scene | line(s) | picture |
|---|---|---|---|
| 0–6 | s01_hook | 相遇的那一刻，缘分就用完了。那剩下的呢？ | Two figures on an ink bridge, joined by a drooping red thread. They touch at **3.0 s** → the thread burns out and 缘分用完了 slams in |
| 6–20 | s02_board | 八十亿人，偏偏是你们……这就是缘分。它只做这一件事：让你们遇见。 | Ink rain on a Go board (人海). One black and one white stone land side by side. 同一年／同一座城／同一个路口. A vermilion ensō |
| 20–34 | s03_drift | 后来呢？说好常联系的人……连点个赞都要犹豫。 | Two boats drift apart. A paper slip (毕业快乐！以后常联系 · 2022·06·18) washes out. A ♡ starts to fill, then drains back |
| 34–44 | s04_turn | 我们管这叫：缘分尽了。其实不是……是缘分在你们相遇那天，就已经用完了。 | 缘尽 struck out in vermilion. A flashback of the burning thread. 相遇即止 |
| 44–60 | s05_moves (drop) | 相遇之后的每一步，都得靠人走。有人主动约／先低头／肯等／肯改，才走得长久。 | One stone per beat, black and white in turn. The red line links them in an opening spiral: the thread rebuilt. 约·让·等·改 |
| 60–68 | s06_reverse | 可要是一个不回，一个不问，再深的缘分，也会散在人海里。 | The line un-draws backwards and the stones grey out. The crowd rains back in and the pair is lost |
| 68–80 | s07_thesis | 所以，缘分让你们相遇，剩下的，都是事在人为。 | A hand-scroll unrolls: the meeting is painted on one half, the other half is blank. On the 76 s downbeat a brush writes **事在人为** into the blank half, then a seal |
| 80–90 | s08_outro | 想见的人，别等缘分，今天就去见。 | Dusk, vermilion sun. The figures walk toward each other again and their steps lay a red line. It joins into one thread at 86 s. 今天就去见 + 事在人为 seal |

## Files
- `timeline.json` is the **single source of truth**: BPM, scene cuts, narration lines with beat slots, music sections and SFX cues.
- `music/synth_music.py` regenerates `public/music.wav`, `public/sfx.wav` and `lib/data.gen.ts` (the beat times the
  picture pulses to). Re-run it after editing the timeline.
- `Composition.tsx` holds the scene sequence, ink transitions, captions and the audio mix (music ducks under VO).
  `scenes/S01…S08` contain one file per beat. `lib/ink.ts` and `lib/landscape.ts` are the canvas painting kit
  (mountains, mist, figures, bridge, boats, thread, board, stones, dry brush). `lib/core.tsx` holds the palette,
  fonts, beat envelopes, `BrushTitle` and `Seal`.
- `fonts/subset_fonts.py` subsets the three OFL fonts into `public/fonts/`. Re-run it if you add on-screen text that uses new characters.
- `art-direction.md` covers the palette, type, which 素材库 cards were reused and how, and the motion rules. `artifacts/` holds the proposal, script, scene plan and decision log.

## Tuning knobs (`artifacts/props.json`)
`musicVolume` 0.7 · `duckTo` 0.32 (music under VO) · `sfxVolume` 0.8 · `voVolume` 1.0 · `showCaptions`.
To use a real recorded track instead of the synthesized score, replace `public/music.wav`. Keep 120 BPM and the
downbeats at 3.0 / 44.0 / 76.0 / 86.0 s, or the stone and title hits will drift off the music.

## Credits
Fonts: Ma Shan Zheng, Zhi Mang Xing, Noto Serif SC, all under SIL Open Font License 1.1 (Google Fonts). All
imagery and audio are generated from code in this folder.
