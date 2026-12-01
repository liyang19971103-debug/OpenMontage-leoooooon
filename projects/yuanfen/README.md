# 《相遇那一刻，缘分就用完了》: 16:9 · 90 s · Remotion atelier

Status: **done.** The final cut was rendered locally: 1920×1080, 30 fps, 90.0 s, −15.8 LUFS, with 31 Doubao 3.0
narration lines (only L20 is sped up, ×1.13). The publish kit (3 cover directions in 3:4 and 4:3, titles, captions
and hashtags) is in [`covers/`](covers/README.md). Render and publish records are in `artifacts/render_report.json`
and `artifacts/publish_log.json`.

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
| 6–18 | s02_board | 八十亿人，偏偏是你们……这就是缘分。它只做这一件事：让你们遇见。 | Ink rain on a Go board (人海). The pair lands at 8.5 / 9.0. 同一年／同一座城／同一个路口 punch in on 9.5 / 10.5 / 11.5. Ensō at 13.0 |
| 18–28 | s03_drift | 后来呢？说好常联系的人……连点个赞都要犹豫。 | Four shots on the beat: wide → close-up of the washing-out slip (19.3) → close-up of the ♡ that fills, then drains (23.8) → wide, boats far apart (27.0) |
| 28–36 | s04_turn | 我们管这叫：缘分尽了。其实不是……是缘分在你们相遇那天，就已经用完了。 | 缘尽 struck out on 30.5. Flashback: the thread burns at 33.5. 相遇即止 |
| 36–56 | s05_moves (drop) | 相遇之后的每一步，都得靠人走。约／低头／等／改……才走得长久。你一步，我一步，线就这么连上了。 | One stone per beat from 38 s. The red line links them in an opening spiral. 约 40 · 让 44 · 等 48 · 改 49.5. 你一步 / 我一步, then a pull-back to the whole thread |
| 56–62 | s06_reverse | 可要是一个不回，一个不问，再深的缘分，也会散在人海里。 | The line un-draws backwards; the crowd rains back in and the pair is lost |
| 62–76 | s07_thesis | 所以，缘分让你们相遇，剩下的，都是事在人为。后来的故事，是两个人一笔一笔写出来的。 | A hand-scroll unrolls. The camera moves onto the blank half, and **事在人为** is written on the 68 s downbeat. Pull back to the whole scroll |
| 76–90 | s08_outro | 想见的人，别等缘分，今天就去见。把这条，转给那个你想见的人。 | Dusk, vermilion sun. The figures' steps lay a red line, which joins at 82 s. 今天就去见 + CTA + seal |

Narration covers about 65 % of the running time.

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
downbeats at 3.0 / 36.0 / 68.0 / 82.0 s, or the stone and title hits will drift off the music.

## Credits
Fonts: Ma Shan Zheng, Zhi Mang Xing, Noto Serif SC, all under SIL Open Font License 1.1 (Google Fonts). All
imagery and audio are generated from code in this folder.
