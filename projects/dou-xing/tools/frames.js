// Local frame check: node tools/frames.js out_dir t1 t2 ... (seconds). Calls window.__dxRender(t) and screenshots.
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
(async () => {
  const [out, ...ts] = process.argv.slice(2);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
  await p.goto('file://' + path.resolve(__dirname, '../index.html'));
  await p.waitForTimeout(500);
  for (const t of ts) {
    await p.evaluate(tt => window.__dxRender(+tt), t);
    await p.screenshot({ path: path.join(out, 't' + (+t).toFixed(2).padStart(6, '0') + '.png') });
  }
  if (errs.length) console.log('ERRORS:\n' + errs.slice(0, 10).join('\n'));
  await b.close();
})();
