import { webkit } from '/Users/keithperez/dev/github.com/keithdperez/platform-calendar/node_modules/playwright/index.mjs';
import { chromium } from '/Users/keithperez/personal/public-site/app/node_modules/playwright/index.mjs';
for (const [n, b, key] of [['webkit', webkit, 'Alt+Tab'], ['chromium', chromium, 'Tab']]) {
  const br = await b.launch(); const p = await br.newPage({ viewport: { width: 390, height: 844 } });
  const fails = []; p.on('requestfailed', (r) => fails.push(r.failure()?.errorText));
  await p.goto('http://127.0.0.1:4391/mixing/sample/', { waitUntil: 'networkidle' });
  const order = [];
  for (let i = 0; i < 10; i++) { await p.keyboard.press(key); order.push(await p.evaluate(() => { const e = document.activeElement; return e.getAttribute('aria-label') || e.textContent.trim().slice(0, 20) || e.tagName; })); if (order.at(-1) === 'Play preview') break; }
  await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const st = await p.evaluate(() => ({ t: document.querySelector('audio').currentTime.toFixed(2), label: document.querySelector('[data-play]').getAttribute('aria-label'), focusVisible: getComputedStyle(document.activeElement).outlineStyle }));
  console.log(n, order.join(' > '), JSON.stringify(st), 'fail-reasons:', fails.join(',') || 'none');
  await br.close();
}
