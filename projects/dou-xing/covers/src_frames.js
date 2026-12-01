// Render clean source frames (HUD hidden) from the film engine at 2x for covers.
// node covers/src_frames.js   → covers/src/*.png
const { chromium } = require('playwright'); const path = require('path');
const SHOTS = { doors: 68.58, sit: 64.8, road: 51.6 };
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2 });
  await p.goto('file://' + path.resolve(__dirname, '../index.html')); await p.waitForTimeout(500);
  for (const [k, t] of Object.entries(SHOTS)) {
    await p.evaluate(tt => { window.__dxRender(tt); document.getElementById('hud').style.display = 'none';
      document.querySelectorAll('#stage > rect').forEach(r => r.style.display = 'none');
      document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; }, t);
    await p.screenshot({ path: path.join(__dirname, 'src', k + '.png'), omitBackground: true });
  }
  await b.close();
})();
