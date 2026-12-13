import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage();
page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 200)));
await page.goto('http://127.0.0.1:4173/');
console.log('title:', await page.title());
await page.click('#create');
for (let r = 1; r <= 3; r++) {
  const winner = await page.textContent('#winner');
  if (r === 3) { // Bob misses round 3
    const boxes = await page.$$('.payer');
    for (const b of boxes) if ((await b.getAttribute('value')) === 'Bob') await b.uncheck();
  }
  await page.click('#payRound');
  await page.waitForTimeout(300);
  console.log(`round ${r} winner=${winner}`);
  await page.click('#closeRound');
}
console.log('circleInfo:', await page.textContent('#circleInfo'));
console.log('ledger rows:', await page.$$eval('#ledger tr', t => t.length - 1));
console.log('DEMO badges:', await page.$$eval('#ledger .badge', t => t.length));
await page.click('#startNode');
for (let i = 0; i < 12; i++) {
  await page.waitForTimeout(5000);
  const s = await page.textContent('#nodeStatus');
  console.log(`node ${(i + 1) * 5}s: ${s} | ${await page.textContent('#peerStatus')}`);
  if (s.includes('running') || s.includes('failed')) break;
}
await browser.close();
