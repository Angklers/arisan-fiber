import { chromium } from 'playwright-core';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium_headless_shell-1259/chrome-headless-shell-linux64/chrome-headless-shell';
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox'] });
const page = await browser.newPage();
page.on('console', m => console.log('[console]', m.text().slice(0, 300)));
page.on('pageerror', e => console.log('[pageerror]', String(e).slice(0, 300)));
await page.goto('http://127.0.0.1:4173/');
for (let i = 0; i < 24; i++) {
  await page.waitForTimeout(5000);
  const t = await page.textContent('#log');
  console.log(`--- ${(i+1)*5}s ---\n${t}`);
  if (t.includes('PEERS') || t.includes('ERROR')) break;
}
await browser.close();
