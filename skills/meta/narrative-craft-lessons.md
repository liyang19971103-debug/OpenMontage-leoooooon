# Narrative Craft Lessons — 旁白、共鸣、画面、诊断、通读

Meta skill distilled from a long revision cycle on 《越努力，越睡不着》(`projects/insomnia-paradox/`,
2026-11). Every rule below cost several rounds of user rejection before it was learned. Apply them
**from the first draft**, not after feedback.

## When to use

- Writing or revising any narration / on-screen copy (script stage, any pipeline).
- Planning scene visuals (scene_plan stage), especially for explainers and short-form.
- Responding to user feedback like 「不舒服」「绕」「不够直抒胸臆」「不够抓人」「都不行」.
- Self-review before presenting a script, scene plan, or any revision (see `meta/reviewer.md`).

---

## 1. 旁白说大白话，比喻交给画面

**Rule:** narration must be understandable without decoding. If a line needs the viewer to
"转一道弯" (translate a metaphor back into meaning), it fails. Tech look, system metaphors and
visual analogies belong **in the picture**; the voice-over only says the plain truth.

| Rejected (needs decoding) | Accepted (plain truth) |
|---|---|
| 从来不需要你签字 | 没人管，反而最稳 |
| 你亲手插手的地方，恰恰是最失控的地方 | 睡觉也一样，一盯，就乱 |
| 你不是睡不着，你是在半夜加班 | 问题从来不是你睡不着，而是你一直在逼自己睡着 |
| 你把睡觉，切成了手动挡 | （同上；档杆 自动→强制 只留在画面里） |
| 从 KPI 里撤下来 | 不再把“睡着”当成任务 |

**Checks**
- Read each line aloud to an imagined viewer who has not seen the picture. Do they get it on first
  hearing? If they'd need to ask "what does that mean?", rewrite.
- A metaphor may stay **only as a visual**, with the voice-over saying the literal claim.
- One concept, one plain verb across the film (e.g. 管 / 逼 / 盯), so later lines are easy to follow.

## 2. 先共鸣，再讲道理

**Rule:** before any concept, show the viewer *their own* experience, so they think "这就是我".
Arguments only land after recognition.

- Start from **observable behaviour and inner monologue**, not from the concept skeleton.
  The film worked once it opened with 关灯，躺下，闭眼——然后，你醒了 and a montage of real
  behaviours (翻身到被子拧成麻花 / 复盘白天说错的话 / 看时间算还能睡多久 / 助眠音乐反而更清醒 /
  刷手机越刷越精神), in the **order they really happen** in a night, with a real clock moving.
- Hooks: a literal line people have actually thought or said beats any clever claim. Test each hook
  for **共鸣 (I've been there) + 冲突 (something's off) + 悬念 (what next?)**.
- Only then: name the pattern → explain the mechanism → give proof → give tonight's action → say why
  it works → close.

## 3. 画面要“照字面拍”

**Rule:** the picture should show literally what the line says. Test: **mute the video — can a
viewer understand the screen within 1 second?**

| Failed (abstract) | Worked (literal) |
|---|---|
| Thermal heat-blob for 翻身 | Top-down bed; each turn twists the blanket until it's a 麻花 |
| Replay-player UI for 复盘 | Closed-eye sleeper with rumination bubbles piling up |
| Gear lever as the *spoken* idea | Gear lever only as a visual under a plain line |
| Quiet lock screen as the hook | 关灯 → 躺下 → 闭眼 → silence → eyes snap open, bloodshot |

**Checks**
- Every scene: one primary subject, readable at thumbnail size.
- If a visual needs a label to be understood, it's probably too abstract. Redraw it as the literal
  action.

## 4. 出方案前先诊断问题

**Rule:** when the user rejects something, first state **why** it fails (copy? visual? pacing?
logic? resonance?), then offer options on *that* axis. Producing variations on the wrong axis
wastes rounds ("都不行").

**Diagnosis checklist** (name which ones apply before proposing):
1. Copy: does a line need decoding? Is it too long for its slot?
2. Resonance: does it show the viewer's real experience, or a concept?
3. Conflict / hook: is there a twist in the first 2 seconds?
4. Visual: literal or abstract? Readable in 1 s muted?
5. Pacing: is text on screen long enough to read? Is the VO rushed?
6. Logic: does the line follow from the previous one and set up the next?

**Then:** offer 3–5 genuinely different options on the diagnosed axis, recommend one with a reason,
and wait. Do not execute creative changes before the user picks (unless they pre-authorised it).
If the user's reason is unclear ("不够"), ask which dimension is lacking.

## 5. 改一处，就通读全片一遍

**Rule:** after *any* change, re-read the whole script top to bottom (and skim the scene plan).
Local edits leave global contradictions.

Contradictions that slipped through on this project:
- The hook said 越睡不着, while a later line said 你不是睡不着.
- The 越…越 pattern stacked up 4–5 times in a row and lost its punch.
- After the 加班 thread was cut, "KPI" was left with nothing to refer back to.
- The prescription promised 用法：最后揭晓, but no later line paid it off (fixed: 默念处方上那句).
- The clock timeline jumped (hook 03:12 vs montage 00:30) until it was made continuous.

**Full-pass checklist**
- Each line: does it answer the previous line's implied question and raise the next?
- Setups have payoffs; payoffs have setups (stamps, promises, recurring devices).
- Repeated sentence patterns ≤ 3 per film; no two adjacent.
- Terms/metaphors that were removed leave no orphans in copy *or* visuals.
- Time, numbers and on-screen states stay continuous across scenes.
- Report what the pass found and fixed, even if small.

---

## Related pacing rules learned on the same project

- On-screen text holds at least **字数 × 0.15 s + 0.6 s**; the first screen holds ≥ 2 s.
- Narration at a natural pace is about **4 Chinese chars per second**. If a line doesn't fit its slot,
  cut words; never speed the voice up past natural.
- If the viewer is asked to *do* something (breath test), leave real silence for it (8 s worked).
- When an action must land on a word, split the VO into one clip per action instead of aligning one
  long clip.
- Don't treat a brief's duration range as a hard cap if it damages the argument. Flag the trade-off
  and let the user decide (this film went from ≤ 60 s to 108 s and got clearer).

## Lessons from 《相遇那一刻，缘分就用完了》 (`projects/yuanfen/`, 2026-12)

- **Narration share drives perceived pace.** At ~45 % VO coverage over 90 s the cut felt slow even on a 120 BPM grid.
  Aim for 60–70 % on short-form. Remove gaps between lines before cutting duration; fill leftover holes with lines
  that pay off the visual (你一步，我一步 / 后来的故事，是两个人一笔一笔写出来的).
- **No single shot longer than ~4 s without a beat event.** Break long shots into beat cuts (wide → close-up → close-up
  → wide) or punch-ins on each label. If the energy only lives in the drop, the rest of the film reads as slow.
- **Canvas performance:** never redraw static, blurred layers every frame. Cache each mountain or background layer in an
  offscreen canvas once and draw it through the camera. This took 3.3 s per frame down to about 0.2 s. Also set the
  atelier render `timeout_s` for long pieces; the old hard-coded 30-min limit killed a render at 99 %.
