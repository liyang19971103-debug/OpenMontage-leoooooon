(() => {
  'use strict';

  const data = window.VISUAL_ATLAS_CARDS;
  const effectMembers = new Map();
  for (const card of data) {
    if (!card.effectGroup) continue;
    if (!effectMembers.has(card.effectGroup)) effectMembers.set(card.effectGroup, []);
    effectMembers.get(card.effectGroup).push(card);
  }
  const demos = window.VISUAL_ATLAS_DEMOS;
  const byId = (id) => document.getElementById(id);
  const cards = byId('cards'), search = byId('search'), category = byId('category');
  const playButton = byId('play-all'), videoOnly = byId('video-only'), missingOnly = byId('missing-only');
  const tabButtons = [...document.querySelectorAll('[data-tab]')];
  const mediaState = new Map();
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pageSize = 24;
  let tab = 'style', paused = reduceMotion, raf = 0, noticeTimer, page = 0;

  function node(tag, className, value) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value != null) el.textContent = value;
    return el;
  }

  function link(text, href) {
    const a = node('a', '', text);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noreferrer';
    return a;
  }

  function showNotice(text) {
    const notice = byId('notice');
    notice.textContent = text;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 1900);
  }

  async function copy(text) {
    if (navigator.clipboard?.writeText) {
      try { await navigator.clipboard.writeText(text); return; }
      catch { /* The temporary field also works in some file:// browsers. */ }
    }
    const field = node('textarea');
    const selected = document.activeElement;
    field.value = text;
    field.readOnly = true;
    field.style.cssText = 'position:fixed;left:0;top:0;opacity:0;width:1px;height:1px';
    document.body.append(field);
    field.select();
    field.setSelectionRange(0, field.value.length);
    try {
      if (!document.execCommand('copy')) throw Error('clipboard blocked');
    } finally {
      field.remove();
      selected?.focus({preventScroll:true});
    }
  }

  function copyButton(label, text, extraClass = '', noticeText = '已复制') {
    const button = node('button', `action ${extraClass}`, label);
    button.type = 'button';
    let restore;
    button.addEventListener('click', async () => {
      try {
        await copy(text);
        button.textContent = '已复制';
        showNotice(noticeText);
        clearTimeout(restore);
        restore = setTimeout(() => { button.textContent = label; }, 1500);
      } catch {
        showNotice('浏览器未允许复制，可以选中文本手动复制。');
      }
    });
    return button;
  }

  function advance(now) {
    raf = 0;
    let running = false;
    for (const state of mediaState.values()) {
      if (paused || document.hidden || !state.visible || !state.draw) continue;
      if (state.last != null) state.elapsed += (now - state.last) / 1000;
      state.last = now;
      state.draw(state.context, state.elapsed % (state.options.duration || 4), state.options);
      running = true;
    }
    if (running) raf = requestAnimationFrame(advance);
  }

  function syncMedia() {
    let drawNeeded = false;
    for (const state of mediaState.values()) {
      const on = state.visible && !paused && !document.hidden;
      if (state.video) {
        if (on) state.video.play().catch(() => {});
        else state.video.pause();
      }
      if (state.draw) {
        if (!on) state.last = null;
        else drawNeeded = true;
      }
    }
    if (drawNeeded && !raf) raf = requestAnimationFrame(advance);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const state = mediaState.get(entry.target);
      if (state) state.visible = entry.isIntersecting;
    }
    syncMedia();
  }, {threshold: .10});

  function figure(card) {
    const fig = node('figure', 'media');
    const media = card.media;
    if (media.type === 'image') {
      const image = node('img');
      image.src = media.path;
      image.alt = media.alt;
      image.loading = 'lazy';
      image.decoding = 'async';
      if (media.position) image.style.objectPosition = media.position;
      image.addEventListener('error', () => { image.replaceWith(media.label === '官方在线预览' ? link('打开在线演示 ↗', card.url) : node('span', '', '暂无样品')); });
      fig.append(image, node('figcaption', '', media.label || '示例图'));
    } else if (media.type === 'video') {
      const video = node('video');
      video.src = media.path;
      video.setAttribute('aria-label', media.alt);
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.preload = 'metadata';
      if (card.kind === 'style') video.playbackRate = .75;
      video.addEventListener('error', () => { video.replaceWith(node('span', '', '暂无样品')); });
      mediaState.set(fig, {video, visible:false});
      observer.observe(fig);
      fig.append(video, node('figcaption', '', media.label || '原始动态示范'));
    } else if (media.type === 'canvas') {
      const canvas = node('canvas');
      canvas.width = 960;
      canvas.height = 540;
      canvas.setAttribute('role', 'img');
      canvas.setAttribute('aria-label', media.alt);
      const draw = demos[media.demo];
      const context = canvas.getContext('2d');
      draw(context, 0, media);
      mediaState.set(fig, {context, draw, options:media, elapsed:0, last:null, visible:false});
      observer.observe(fig);
      fig.append(canvas, node('figcaption', '', '自制动作示意'));
    } else {
      const empty = node('div', 'media-empty');
      empty.append(node('strong', '', '暂无本地样品'), node('span', '', media.reason || '暂无可用示例'));
      if (card.variants?.length) empty.append(link((card.source === 'Codrops' || card.source === 'Shadertoy' ? card.variants[0].label : '在原站看 Demo') + ' ↗', card.variants[0].url));
      fig.append(empty);
    }
    if (media.reference && card.source === 'MotionGit' && card.variants?.length) {
      const original = link('原模板 Demo ↗', card.variants[0].url);
      original.className = 'media-original';
      fig.append(original);
    }
    return fig;
  }

  function cardElement(card, showRelated = true) {
    const article = node('article', 'card');
    article.dataset.card = card.key || card.id;
    const body = node('div', 'body');
    body.append(
      node('h3', '', card.chinese),
      node('p', 'english', card.english || '原站中文名'),
      node('p', 'meta', [card.category, card.period, '#' + card.id].filter(Boolean).join(' · ')),
      node('p', 'desc', card.summary),
    );
    if (card.example) {
      const example = node('p', 'example');
      example.append(node('strong', '', '示例说法　'), document.createTextNode(card.example));
      body.append(example);
    }
    const keywords = node('section', 'keywords');
    const keywordList = node('dl');
    const dimensions = Object.entries(card.keywords);
    for (const [dimension, terms] of dimensions) {
      const row = node('div', 'keyword-row');
      const values = node('dd');
      values.append(...terms.map((term) => node('span', 'keyword', term)));
      row.append(node('dt', '', dimension), values);
      keywordList.append(row);
    }
    keywords.append(node('h4', '', '中文关键词'), keywordList);
    const keywordText = dimensions.map(([dimension, terms]) => dimension + '：' + terms.join('、')).join('\n');
    const actions = node('div', 'actions');
    actions.append(
      copyButton('复制关键词', keywordText, '', '关键词已复制'),
      copyButton('复制名称', card.english || card.chinese, 'secondary', '名称已复制'),
    );
    if (card.aiPrompt) actions.append(copyButton('复制 AI 分镜指令', card.aiPrompt, 'secondary', 'AI 分镜指令已复制'));
    actions.append(link('原始出处 ↗', card.url));
    const more = node('details');
    more.append(node('summary', '', '更多'), node('p', '', card.notes), node('p', '', '条目来源　' + card.source));
    if (card.credit) {
      const credit = node('p');
      credit.append(document.createTextNode(`画面 ${card.credit.artist} · `));
      credit.append(card.credit.licenseUrl ? link(card.credit.license, card.credit.licenseUrl)
        : document.createTextNode(card.credit.license));
      credit.append(document.createTextNode(' · '), link(card.credit.title || '素材与许可', card.credit.page));
      more.append(credit);
    }
    if (card.sourceDescription) more.append(node('p', 'source-description', card.sourceDescription));
    if (card.aiPrompt) more.append(node('p', '', card.aiPrompt));
    if (card.variants?.length) {
      const variants = node('ul', 'variant-links');
      for (const variant of card.variants) {
        const item = node('li');
        item.append(link(variant.label + ' ↗', variant.url));
        variants.append(item);
      }
      more.append(variants);
    }
    if (showRelated && card.effectGroup) {
      const related = node('details');
      const members = effectMembers.get(card.effectGroup);
      related.append(node('summary', '', '同一效果的参考与实现（' + members.length + '）'));
      for (const member of members) {
        const row = node('p');
        row.append(link(member.source + ' · ' + member.chinese, member.url));
        for (const variant of member.variants || []) {
          if (variant.url !== member.url) row.append(' · ', link(variant.label, variant.url));
        }
        related.append(row);
        if (member.key !== card.key) {
          const preview = node('details');
          preview.append(node('summary', '', '查看此版本的样品与关键词'));
          preview.addEventListener('toggle', () => {
            if (preview.open && preview.childElementCount === 1) {
              preview.append(cardElement(member, false));
            }
          });
          related.append(preview);
        }
      }
      body.append(related);
    }
    body.append(keywords, actions, more);
    article.append(figure(card), body);
    return article;
  }

  function stats() {
    const dynamic = data.filter((c) => ['video', 'canvas'].includes(c.media.type)).length;
    const countEffects = (items) => new Set(items.map(card => card.effectGroup || card.key)).size;
    const stats = [
      [countEffects(data), '归组后条目'],
      [countEffects(data.filter(c => c.kind === 'style')), '视频风格'],
      [countEffects(data.filter(c => c.kind === 'motion')), '动效手法'],
      [dynamic, '本地视频／动画'],
    ];
    byId('stats').replaceChildren(...stats.map(([n, label]) => {
      const stat = node('div', 'stat');
      stat.append(node('strong', '', String(n).padStart(2, '0')), node('span', '', label));
      return stat;
    }));
    byId('catalog-size').textContent = data.length + ' 张来源卡';
  }

  function populateFilter() {
    const categories = [...new Set(data.filter((card) => card.kind === tab).map((card) => card.category))];
    category.replaceChildren(new Option('全部分类', ''), ...categories.map((name) => new Option(name, name)));
  }

  function render() {
    observer.disconnect();
    for (const state of mediaState.values()) state.video?.pause();
    mediaState.clear();
    const words = search.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
    const matches = data.filter((card) => {
      if (card.kind !== tab || (category.value && category.value !== card.category)) return false;
      if (tab === 'style' && videoOnly.checked && card.media.type !== 'video') return false;
      if (tab === 'style' && missingOnly.checked && card.media.type !== 'none') return false;
      const haystack = [card.chinese, card.english, card.category, card.summary, card.id, card.source,
        ...Object.entries(card.keywords).flat(2)].join(' ').toLocaleLowerCase();
      return words.every((word) => haystack.includes(word));
    });
    const seenEffects = new Set();
    const visible = matches.filter(card => {
      if (!card.effectGroup) return true;
      if (seenEffects.has(card.effectGroup)) return false;
      seenEffects.add(card.effectGroup);
      return true;
    });
    const groups = new Map();
    for (const card of visible) {
      if (!groups.has(card.group)) groups.set(card.group, []);
      groups.get(card.group).push(card);
    }
    const pages = Math.max(1, Math.ceil(visible.length / pageSize));
    page = Math.min(page, pages - 1);
    const from = page * pageSize, end = from + pageSize;
    const subset = [...groups.values()].flat().slice(from, end);
    const pageGroups = new Map();
    for (const card of subset) {
      if (!pageGroups.has(card.group)) pageGroups.set(card.group, []);
      pageGroups.get(card.group).push(card);
    }
    cards.replaceChildren();
    for (const [group, contents] of pageGroups) {
      const section = node('section', 'group');
      const heading = node('h2', '', group + ' ');
      const total = groups.get(group).length;
      heading.append(node('small', '', total === contents.length ? total + ' 条' : contents.length + ' / ' + total + ' 条'));
      section.append(heading, ...contents.map(card => cardElement(card)));
      cards.append(section);
    }
    if (!visible.length) cards.append(node('p', 'empty', '没有符合条件的条目。试试清除筛选或换个关键词。'));
    byId('result-count').textContent = visible.length ? `${from + 1}–${Math.min(end,visible.length)} / ${visible.length} 条` : '0 条';
    byId('pagination').hidden = pages <= 1;
    byId('page-label').textContent = `第 ${page + 1} / ${pages} 页`;
    byId('prev-page').disabled = page === 0;
    byId('next-page').disabled = page >= pages - 1;
    byId('style-options').hidden = tab !== 'style';
    playButton.hidden = tab !== 'motion' && !subset.some((c) => c.media.type === 'video');
    playButton.textContent = paused ? '播放全部' : '暂停全部';
    cards.setAttribute('aria-labelledby', tab + '-tab');
    syncMedia();
  }

  tabButtons.forEach((button) => button.addEventListener('click', () => {
    tab = button.dataset.tab;
    for (const item of tabButtons) item.setAttribute('aria-pressed', String(item === button));
    populateFilter();
    resetPage();
  }));
  function resetPage() { page = 0; render(); }
  function movePage(delta) {
    page += delta;
    render();
    document.querySelector('.tabs').scrollIntoView({block:'start'});
  }
  search.addEventListener('input', resetPage);
  category.addEventListener('change', resetPage);
  videoOnly.addEventListener('change', () => {
    if (videoOnly.checked) missingOnly.checked = false;
    resetPage();
  });
  missingOnly.addEventListener('change', () => {
    if (missingOnly.checked) videoOnly.checked = false;
    resetPage();
  });
  byId('prev-page').addEventListener('click', () => movePage(-1));
  byId('next-page').addEventListener('click', () => movePage(1));
  playButton.addEventListener('click', () => {
    paused = !paused;
    playButton.textContent = paused ? '播放全部' : '暂停全部';
    syncMedia();
  });
  document.addEventListener('visibilitychange', syncMedia);
  stats();
  populateFilter();
  render();
})();
