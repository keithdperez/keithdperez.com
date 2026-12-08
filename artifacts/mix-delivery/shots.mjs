import { webkit } from '/Users/keithperez/dev/github.com/keithdperez/platform-calendar/node_modules/playwright/index.mjs'; import { chromium } from '/Users/keithperez/personal/public-site/app/node_modules/playwright/index.mjs';
const out = process.argv[2];
const pages = [['service', 'http://127.0.0.1:4391/mixing/'], ['track-closed', 'http://127.0.0.1:4391/mixing/sample/'], ['track-open-variant', 'http://127.0.0.1:4392/mixing/sample/']];
const sizes = [['320', 320, 700], ['390', 390, 844], ['768', 768, 1024], ['1440', 1440, 900]];
const report = [];
for (const [bname, btype] of [['webkit', webkit], ['chromium', chromium]]) {
  const browser = await btype.launch();
  for (const scheme of ['light', 'dark']) for (const [sz, w, h] of sizes) {
    if (bname === 'chromium' && (scheme === 'dark' || sz === '390')) continue;
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 2 });
    for (const [name, url] of pages) {
      const page = await ctx.newPage(); const errs = [];
      page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
      page.on('requestfailed', (r) => errs.push('failed ' + r.url()));
      page.on('response', (r) => r.status() >= 400 && errs.push(r.status() + ' ' + r.url()));
      await page.goto(url, { waitUntil: 'networkidle' });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      const f = `${out}/${name}-${bname}-${sz}-${scheme}.png`;
      await page.screenshot({ path: f, fullPage: true });
      let extra = '';
      if (name !== 'service' && sz === '390' || (name !== 'service' && bname === 'chromium' && sz === '1440')) {
        // keyboard: tab from top reaches play, Enter plays, time advances
        let reached = false;
        for (let i = 0; i < 12 && !reached; i++) { await page.keyboard.press('Tab'); reached = await page.evaluate(() => document.activeElement?.matches('[data-play]')); }
        if (reached) { await page.keyboard.press('Enter'); await page.waitForTimeout(1500); }
        const t = await page.evaluate(() => { const a = document.querySelector('audio'); return { t: a.currentTime, paused: a.paused, label: document.querySelector('[data-play]').getAttribute('aria-label') }; });
        extra = ` play-by-keyboard reached=${reached} t=${t.t.toFixed(2)} paused=${t.paused} label="${t.label}"`;
      }
      report.push(`${name} ${bname} ${sz} ${scheme}: overflow=${overflow} errors=${errs.length ? errs.join('|') : 0}${extra}`);
      await page.close();
    }
    await ctx.close();
  }
  await browser.close();
}
console.log(report.join('\n'));
