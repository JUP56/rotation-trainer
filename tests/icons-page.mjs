// Page-level check of the spec packs (run by `npm test`, after the build):
//  1. every spec that shows real spell icons gets working `.gi-<id>` rules: the
//     background is an image the browser can decode (icons are unpacked from the
//     class pack at run time, so a broken pack would otherwise only lose icons);
//  2. startup stays quick when the CPU is slowed 4x (about a mid-range phone):
//     unpacking a class group (LZMA) happens before the first screen.
// Usage: node tests/icons-page.mjs [page.html]
import { chromium } from 'playwright-core';
import path from 'node:path';

const file = path.resolve(process.argv[2] ?? 'dist/index.html');
const SPECS = ['mage', 'frost', 'rogue', 'paladin', 'hunter', 'survival', 'marksmanship', 'druid', 'assassination', 'arM', 'elM', 'dvM', 'dmM'];
const START_BUDGET_MS = 4000; // generous: this catches a decoder that went wrong, not noise
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
for (const spec of SPECS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.addInitScript(spec => { localStorage.clear(); localStorage.setItem('spec', spec); }, spec);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const t0 = Date.now();
  await page.goto('file://' + file);
  await page.waitForSelector('.slot', { timeout: 20000 });
  const ms = Date.now() - t0;
  const r = await page.evaluate(async () => {
    const els = [...document.querySelectorAll('.gi')];
    const urls = [...new Set(els.map(e => /url\("?([^")]+)"?\)/.exec(getComputedStyle(e).backgroundImage)?.[1]).filter(Boolean))];
    let loaded = 0;
    for (const u of urls) loaded += await new Promise(res => { const i = new Image(); i.onload = () => res(i.naturalWidth > 0 ? 1 : 0); i.onerror = () => res(0); i.src = u; });
    return { els: els.length, urls: urls.length, loaded, dataUrls: urls.every(u => u.startsWith('data:image/webp;base64,')) };
  });
  console.log(`${spec}: start ${ms} ms (4x slower CPU), ${r.els} icon layers, ${r.urls} distinct images, ${r.loaded} decoded`);
  ok(r.els > 0, `${spec}: no icon layers on the page`);
  ok(r.loaded === r.urls, `${spec}: ${r.urls - r.loaded} icon image(s) failed to decode`);
  ok(r.dataUrls, `${spec}: icon backgrounds aren't data URLs`);
  ok(ms < START_BUDGET_MS, `${spec}: took ${ms} ms to show the first screen with a 4x slower CPU (budget ${START_BUDGET_MS} ms)`);
  ok(errors.length === 0, `${spec}: page errors ${errors.join('; ')}`);
  await ctx.close();
}
await browser.close();
if (fails) process.exit(1);
console.log('icons ok: ' + SPECS.length + ' specs');
