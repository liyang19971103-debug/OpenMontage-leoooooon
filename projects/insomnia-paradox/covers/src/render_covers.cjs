// node render_covers.cjs → renders every *_3x4.html / *_4x3.html here into ../ as PNG (+ JPG)
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
(async () => {
  const here = __dirname;
  const out = path.resolve(here, "..");
  const exe = process.env.CHROME || undefined;
  const browser = await chromium.launch(exe ? { executablePath: exe } : {});
  for (const f of fs.readdirSync(here).filter((x) => /_(3x4|4x3)\.html$/.test(x))) {
    const [w, h] = f.includes("_3x4") ? [1200, 1600] : [1600, 1200];
    const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
    await page.goto("file://" + path.join(here, f));
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const base = path.join(out, f.replace(".html", ""));
    await page.screenshot({ path: base + ".png" });
    await page.screenshot({ path: base + ".jpg", type: "jpeg", quality: 92 });
    await page.close();
    console.log("rendered", path.basename(base));
  }
  await browser.close();
})();
