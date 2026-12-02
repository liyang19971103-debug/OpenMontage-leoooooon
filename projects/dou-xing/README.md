# 《都行》— 1920×1080 · 30 fps · 82.2 s · Ink Theater atelier (HyperFrames)

Status: **render-ready.** `hyperframes lint` reports 0 errors and 0 warnings, and `validate` shows no console errors.
I checked stills with `hyperframes snapshot`. The final MP4 has not been rendered. You render it locally.

> 每一次"都行"，都在把我改成别人门的形状。等我想做回自己的时候，已经穿不过自己的门了。

## Render on your machine

You need Node.js 22 or newer and ffmpeg. From the repository root:

```bash
cd projects/dou-xing
```

```bash
npx hyperframes render . -o renders/dou-xing.mp4 --fps 30 --quality delivery
```

Draft preview (faster): `npx hyperframes render . -o renders/draft.mp4 --quality draft`
Studio preview: `npx hyperframes preview .`

All assets are local: GSAP is vendored, fonts are baked into glyph outlines, and the audio is `assets/mix.wav`.
Nothing is fetched at render time.

## The film (beats @ 100 BPM; 1 beat = 0.6 s = 18 frames)

| s | beat | what you see | sound |
|---|---|---|---|
| 0–3.8 | 0–6.4 | **Hook (a flash-forward of the ending).** A crooked man tries to open up into the 大-shaped hole of a door marked 「我」 and can't. The door slides at him twice and bumps him back, so he sits. Captions: 这是我自己的门。/ 可我，已经穿不过去了。 | tremble, two wood thuds on beats 1–2 |
| 3.8–4.8 | 6.4–8 | **Rewind.** The whole life scrubs backwards at 12 fps with ◀◀, and the age tag flips 29→6 | the score itself, reversed |
| 4.8–7.2 | 8–12 | Brush title **都行** bleeds in on the downbeat, with the line 一个人，是怎么变成别人的. A scribble erases it | title hit |
| 7.2–12 | 12–20 | The ground and a 6-year-old draw themselves in pencil. He does jumping jacks (CMU mocap re-timed so each 大 lands on a beat). The film **freezes on the 大**, and a blue ring plus 「我」 marks *his* shape | music box motif, chime on the freeze |
| 12–48 | 20–80 | **Five doors**, one per life stage. Each slides in and lands on the downbeat. Its opener draws in beside it (gray, smiling, waving). The plaque writes on. He answers 「都行」. He contorts into the hole, one notch per creak on the beat. The door slides over him and *clicks* (he fits exactly). He steps out, the door **falls flat on the beat**, and part of the bend stays. Between doors he walks (CMU profile walk) and grows up. | each door adds a layer: kick → hats → stabs → 16ths + tambourine; door 5 drops to half-time |
| | | 6岁 妈妈「要懂事。」head down, arms pinned · 12岁 老师「别跟同学争。」shrug, shrink · 22岁 爸爸「找个稳定的吧。」squat into a box · 26岁 领导「周末来加个班。」(he answers before the plaque finishes) tilt · 29岁 爱人「你就不能为我改改吗？」a question mark | |
| 48–55 | 80–92 | **Reveal.** Pull back to the whole road: five fallen doors, and the five openers waving, with labels. 没有一扇门，是坏人开的。/ 所以没人发现。连我自己，也没有。 | pad and piano only |
| 55–64 | 92–107 | He walks on. 后来，我想做回自己。 The 「我」 door arrives with the blue rim of the childhood 大. **It is the hook, now understood.** He sits on the step. | music-box motif returns, then near-silence and a clock tick |
| 66.6–70 | 111–117 | 「帮个忙？」 slides in **from behind**. The full groove slams back in. He is up at once, one practised twist, and he already fits. Click, step, the door falls. He walks off past his own door | the groove, then a filter closing |
| 70–76 | 117–127 | His own door stands alone. 人不是突然变成别人的。/ 是一次次"都行"之后，回不去了。 | music box resolves |
| 76.8–82.2 | 128–137 | End card **都行** with 你上一次说"都行"，是什么时候？ (a comment prompt) | last chord and bell |

## How it is built

- **Everything is a pure function of time.** `assets/dx.js` has a single `render(t)` that sets the hero pose, the doors, the openers, the camera, captions and FX from the timeline alone. GSAP is only the clock (one paused timeline). Because any frame can be sampled in any order, the hook can literally replay the ending and the rewind can scrub the whole life. This satisfies the HyperFrames determinism rules (no clocks, no `Math.random`, no DOM measurement in callbacks).
- **Motion is real mocap; the story only deforms it.** Walk, sit, jumping jacks and wave come from the CMU Motion Capture Database via the Ink Puppet pipeline. Each door adds a *scar* (`deformFront`/`deformSide`: head down, shrug, squat, tilt, curl) on top of the mocap pose. Each **door's hole is generated from the exact pose it demands**, so his fit is exact by construction. Its leftover is what makes the next hole and, at the end, the 大 impossible.
- **New mocap clips** (added to the shared library with `ink-theater/mocap/add-motion.mjs`): `walk_side`, `sit_side`, `run_side`, `march_side`, `shuffle_side` (profile views via a new `--view side` flag in `bvh2clip.mjs`) and `star_jump` (CMU 14_06 jumping jacks).
- **Text is baked into ink.** `music/build_glyphs.py` turns every string into SVG glyph outlines (`assets/glyphs.gen.js`), so the text boils with the lines and needs no fonts at render time. Fonts (all SIL OFL 1.1): LXGW WenKai (captions, plaques), Long Cang (his handwriting: 都行, ages, 我), Ma Shan Zheng (title).
- **Sound is synthesized from the same timeline** (`music/synth_music.py`, numpy only). The score, every SFX cue and the visual cues all read `timeline.json`, so arrivals, falls, creaks and clicks are frame-locked to the picture. The mix is −16.8 LUFS integrated, with peaks at −1 dBFS.
- **Techniques from the motion library** (`local/素材库(motion)`): stop-trick / on-twos line boil (`atlas:stop-trick`, boil seed stepped at 12 fps), xerographic hand-drawn line feel (`atlas:xerographic-animation`), ink bleed for the title (`atlas:ink-bleed`), a stepped speed-ramp for the rewind (`atlas:speed-ramping`), a subtle hand-held camera drift (`atlas:shaky-cam`), and the paper-white / ink-black palette of 纸白时基 / ONE FLOOR (`motion:560835`, `motion:992`).

Colour grammar: ink black is the world and the hero. Gray marks the openers (kind, never villains). Vermilion is used only on the words 都行 (the problem). Blue appears only for 「我」, the self.

## Editing

1. Change cues in `timeline.json`. It is the single source of truth.
2. Regenerate the score, SFX and cue file: `python3 music/synth_music.py`
3. If you changed any text, regenerate the glyphs: `pip install fonttools brotli && python3 music/build_glyphs.py` (the fonts are fetched from npm into `~/.cache/dou-xing-fonts`)
4. Local frame check without HyperFrames: `tools/sheet.sh <name> <beat> <beat> …` writes a contact sheet to the scratch dir (needs Playwright).

## Files

- `index.html`: the composition (SVG stage, filters, audio).
- `assets/dx.js`: the scene engine.
- `assets/mix.wav`: the final audio.
- `assets/clips.js`: the 4 mocap clips used.
- `timeline.json`: beats, sections, captions and door definitions.
- `music/synth_music.py`, `music/build_glyphs.py`: build steps.
- `artifacts/`: brief, script, scene plan and decision log.
