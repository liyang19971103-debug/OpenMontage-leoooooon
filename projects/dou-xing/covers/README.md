# 《都行》封面 + 发布文案

All covers are rendered at 2x. Portrait 3:4 is 2160×2880 and landscape 4:3 is 2880×2160, saved as JPG at about 1 MB each.
The art comes straight from the film engine: clean frames with the subtitle layer and paper hidden, laid on paper texture.
The large text uses the film's own fonts as vector outlines: Ma Shan Zheng brush for the headline, LXGW WenKai for the subline.
The colour rules match the film. Vermilion marks the problem (都行 / 坏人 / 穿不过去), blue marks the self (我), and everything else is ink black.

## 三个方向

| 文件 | 大字 | 画面 | 思路 |
|---|---|---|---|
| `A-doors-3x4.jpg` / `A-doors-4x3.jpg` | **都行** in red brush, with the subline 每一次，都把我改成别人门的形状 | The 「帮个忙？」 and 「我」 doors side by side. He is already the shape of the 帮个忙 hole, and the blue 大-shaped hole of 我 sits empty | **Thesis cover.** The title is the hook, and the two doors tell the whole story in one picture: he fits other people's door but not his own. Best as the main cover and for a series grid |
| `B-own-door-3x4.jpg` / `B-own-door-4x3.jpg` | **这是我自己的门** (我 in blue), with 可我，已经穿不过去了 (穿不过去 in red) | He sits on the stone step, head down, facing his own door | **Emotional cover.** It is the hook line from the first 3 seconds. A first-person line with a twist reads as "me" in the feed, so expect the highest click-through |
| `C-no-bad-door-3x4.jpg` / `C-no-bad-door-4x3.jpg` | **没有一扇门，是坏人开的** (坏人 in red), with 每一句，都是为我好。 | The reveal: the road of fallen doors with 妈妈 老师 爸爸 领导 爱人 standing by them | **Discussion cover.** It argues against blaming anyone and pulls people into the comments. Best for a second post or a repost |

All three keep the headline at 118–360 px on a 1080/1440 px-wide canvas (before the 2x), so it stays readable as a phone thumbnail.

Recommended: use **B as the main cover** (3:4 for Xiaohongshu, Douyin and the WeChat Channels feed; 4:3 for Bilibili and Xigua). A works for a series and C for a second post.

Regenerate (from `projects/dou-xing`, needs Playwright):
```bash
node covers/src_frames.js
```
```bash
node covers/make_covers.js
```

`covers/build_cover_glyphs.py` re-bakes the cover text if you change a line.

---

## 标题（备选）

1. 你说了多少次"都行"，才变成现在的自己？
2. 没有一扇门是坏人开的，可我再也回不去了
3. 这是我自己的门，可我已经穿不过去了
4. 从 6 岁的"要懂事"开始，我就一直在说"都行"
5. 人不是突然变成别人的

## 简介

6 岁，妈妈说"要懂事"。12 岁，老师说"别跟同学争"。22 岁，爸爸说"找个稳定的吧"。26 岁，领导说"周末来加个班"。29 岁，爱人问"你就不能为我改改吗？"

每一次我都说：都行。

没有一扇门是坏人开的。每一句话都合情合理，甚至是为我好，所以谁也没发现我在变，连我自己也没有。

后来我想做回自己，才发现那扇门，我已经穿不过去了。

你上一次说"都行"，是什么时候？

## 话题

```
#都行 #讨好型人格 #做回自己 #成长 #人生感悟 #情绪共鸣 #打工人 #原生家庭 #亲密关系 #手绘动画 #治愈系动画 #短片
```
