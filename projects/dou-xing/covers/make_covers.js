// 《都行》 covers — 3 directions × (3:4, 4:3). Source art = clean 2x frames from the film engine
// (covers/src_frames.js); big lines = baked brush / kai glyph outlines (covers/glyphs.cover.js).
// node covers/make_covers.js  → covers/*.jpg  (rendered at 2x: 3:4 = 2160×2880, 4:3 = 2880×2160)
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const G = fs.readFileSync(path.join(__dirname, 'glyphs.cover.js'), 'utf8');
const INK = '#1d1b18', RED = '#c23b22', BLUE = '#2c5aa0', GRAY = '#6d675d';

// crop: [x,y,w,h] in film px (1920×1080); dest: [x,y,w] in cover px (height follows aspect)
// lines: {t, font, size, x, y, color, colors:{char:color}, track}
const COVERS = {
  'A-doors-3x4': { W: 1080, H: 1440, src: 'doors', crop: [640, 130, 980, 850], dest: [60, 560, 960],
    lines: [
      { t: '都行', font: 'msz', size: 360, x: 540, y: 300, color: INK, colors: { '都': RED, '行': RED }, track: 0.04 },
      { t: '每一次，都把我改成别人门的形状', font: 'wenkai', size: 56, x: 540, y: 520, color: INK, track: 0.04 } ] },
  'A-doors-4x3': { W: 1440, H: 1080, src: 'doors', crop: [640, 130, 980, 850], dest: [600, 150, 820],
    lines: [
      { t: '都行', font: 'msz', size: 270, x: 300, y: 400, color: RED, track: 0.02 },
      { t: '每一次，', font: 'wenkai', size: 56, x: 300, y: 640, color: INK },
      { t: '都把我改成', font: 'wenkai', size: 56, x: 300, y: 720, color: INK },
      { t: '别人门的形状', font: 'wenkai', size: 56, x: 300, y: 800, color: INK } ] },
  'B-own-door-3x4': { W: 1080, H: 1440, src: 'sit', crop: [560, 110, 900, 850], dest: [110, 540, 860],
    lines: [
      { t: '这是我自己的门', font: 'msz', size: 138, x: 540, y: 250, color: INK, colors: { '我': BLUE }, track: 0.02 },
      { t: '可我，已经穿不过去了', font: 'wenkai', size: 66, x: 540, y: 430, color: INK, colors: { '穿': RED, '不': RED, '过': RED, '去': RED } },
      { t: '《都行》', font: 'wenkai', size: 40, x: 540, y: 1390, color: GRAY, track: 0.2 } ] },
  'B-own-door-4x3': { W: 1440, H: 1080, src: 'sit', crop: [560, 110, 900, 850], dest: [660, 150, 760],
    lines: [
      { t: '这是我', font: 'msz', size: 150, x: 330, y: 330, color: INK, colors: { '我': BLUE } },
      { t: '自己的门', font: 'msz', size: 150, x: 330, y: 510, color: INK },
      { t: '可我，已经穿不过去了', font: 'wenkai', size: 50, x: 330, y: 680, color: INK, colors: { '穿': RED, '不': RED, '过': RED, '去': RED } },
      { t: '《都行》', font: 'wenkai', size: 38, x: 330, y: 960, color: GRAY, track: 0.2 } ] },
  'C-no-bad-door-3x4': { W: 1080, H: 1440, src: 'road', crop: [90, 545, 1760, 390], dest: [10, 880, 1060],
    lines: [
      { t: '没有一扇门', font: 'msz', size: 176, x: 540, y: 300, color: INK, track: 0.02 },
      { t: '是坏人开的', font: 'msz', size: 176, x: 540, y: 520, color: INK, colors: { '坏': RED, '人': RED }, track: 0.02 },
      { t: '每一句，都是为我好。', font: 'wenkai', size: 60, x: 540, y: 730, color: INK, track: 0.06 },
      { t: '《都行》', font: 'wenkai', size: 40, x: 540, y: 1390, color: GRAY, track: 0.2 } ] },
  'C-no-bad-door-4x3': { W: 1440, H: 1080, src: 'road', crop: [70, 545, 1800, 395], dest: [40, 680, 1360],
    lines: [
      { t: '没有一扇门，是坏人开的', font: 'msz', size: 118, x: 720, y: 250, color: INK, colors: { '坏': RED, '人': RED }, track: 0.02 },
      { t: '每一句，都是为我好。', font: 'wenkai', size: 58, x: 720, y: 430, color: INK, track: 0.06 },
      { t: '《都行》', font: 'wenkai', size: 38, x: 720, y: 560, color: GRAY, track: 0.2 } ] },
};

function page(spec) {
  const [cx, cy, cw, ch] = spec.crop, [dx, dy, dw] = spec.dest, k = dw / cw, dh = ch * k;
  const src = 'file://' + path.join(__dirname, 'src', spec.src + '.png');
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  *{margin:0;padding:0}html,body{width:${spec.W}px;height:${spec.H}px;overflow:hidden;background:#f4efe6}
  .art{position:absolute;left:${dx}px;top:${dy}px;width:${dw}px;height:${dh}px;overflow:hidden;
    filter:drop-shadow(0 0 0 transparent)}
  .art img{position:absolute;width:${1920 * k}px;height:${1080 * k}px;left:${-cx * k}px;top:${-cy * k}px}
  svg{position:absolute;inset:0}
  </style></head><body>
  <div class="art"><img src="${src}"></div>
  <svg width="${spec.W}" height="${spec.H}" viewBox="0 0 ${spec.W} ${spec.H}">
   <defs>
    <filter id="grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="21"/><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.24  0 0 0 0.55 -0.12"/></filter>
    <filter id="fib" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.03" numOctaves="3" seed="5"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 0.35 -0.08"/></filter>
    <filter id="ink"><feTurbulence type="fractalNoise" baseFrequency="0.03" seed="3"/><feDisplacementMap in="SourceGraphic" scale="2.2"/></filter>
    <radialGradient id="vig" cx="50%" cy="46%" r="75%"><stop offset="62%" stop-color="#6b5a3e" stop-opacity="0"/><stop offset="100%" stop-color="#6b5a3e" stop-opacity="0.16"/></radialGradient>
   </defs>
   <g id="txt" filter="url(#ink)"></g>
   <rect width="100%" height="100%" filter="url(#fib)" opacity="0.5" style="mix-blend-mode:multiply"/>
   <rect width="100%" height="100%" filter="url(#grain)" opacity="0.55" style="mix-blend-mode:multiply"/>
   <rect width="100%" height="100%" fill="url(#vig)"/>
  </svg>
  <script>${G}</script>
  <script>
   const NS='http://www.w3.org/2000/svg', root=document.getElementById('txt');
   for (const L of ${JSON.stringify(spec.lines)}) {
     const F = CV_GLYPHS[L.font].glyphs, sc = L.size/1000, tr = (L.track||0)*L.size, g = document.createElementNS(NS,'g');
     let x = 0;
     for (const ch of Array.from(L.t)) { const gl = F[ch]; if (!gl) { x += L.size*0.5; continue; }
       const p = document.createElementNS(NS,'path'); p.setAttribute('d', gl.d);
       p.setAttribute('fill', (L.colors && L.colors[ch]) || L.color);
       p.setAttribute('transform', 'translate('+x+',0) scale('+sc+')'); g.appendChild(p); x += gl.a*sc + tr; }
     const w = x - tr; g.setAttribute('transform', 'translate('+(L.x - w/2)+','+(L.y + L.size*0.36)+')'); root.appendChild(g);
   }
  </script></body></html>`;
}

(async () => {
  const only = process.argv[2];
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  for (const [name, spec] of Object.entries(COVERS)) {
    if (only && !name.startsWith(only)) continue;
    const p = await b.newPage({ viewport: { width: spec.W, height: spec.H }, deviceScaleFactor: 2 });
    const f = path.join(__dirname, '.' + name + '.html'); fs.writeFileSync(f, page(spec));
    await p.goto('file://' + f); await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(__dirname, name + '.jpg'), type: 'jpeg', quality: 95 }); fs.unlinkSync(f); await p.close();
    console.log(name + '.jpg');
  }
  await b.close();
})();
