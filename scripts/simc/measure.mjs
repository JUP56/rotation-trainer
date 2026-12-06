// Plays the trainer's own fights and reports how often it recommends each spell.
//   node scripts/simc/measure.mjs <dist/index.html> <specId> [fightsPerType=20]
// The page recommends a spell every step and advances the fight with that spell, whatever you
// press, so pressing any key drives a fight "played by the rules". Output: JSON with
// per-focus and total recommendation counts (by spell name) and the time spent casting each.
import { chromium } from 'playwright-core';
import path from 'path';
import fs from 'fs';
const [,, file, spec, nArg] = process.argv;
const N = +(nArg || 20);
const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
const errors = [];
const out = { spec, errors, fights: 0, steps: 0, counts: {}, perFocus: {}, byTargets: {} };
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
const page = await ctx.newPage();
page.on('pageerror', e => errors.push(e.message));
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
let seed = 777;
// TALENT_BUILD='{"key":"arcane","code":"...","level":30}' plays the fights with an imported talent build ({"forever":true,"key":"sv.","code":"..."} for a Forever build)
const tb = process.env.TALENT_BUILD ? JSON.parse(process.env.TALENT_BUILD) : null;
// WEAPONS='{"key":"forever-assassination","w":{"mh":"sword","oh":"dagger","speed":2.6}}' plays them with those weapons held
const wp = process.env.WEAPONS ? JSON.parse(process.env.WEAPONS) : null;
await page.addInitScript(([spec, seed, tb, wp]) => {
  let s = seed; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', spec); sessionStorage.setItem('init', '1'); if (wp) localStorage.setItem('weapons.' + wp.key, JSON.stringify(wp.w)); if (tb) localStorage.setItem((tb.forever ? 'ftal.' : 'talents.') + tb.key, JSON.stringify(tb.forever ? { code: tb.code } : { code: tb.code, level: tb.level })); }
}, [spec, seed, tb, wp]);
await page.goto('file://' + path.resolve(file));
await page.clock.runFor(500);
await page.evaluate(() => location.hash = 'practice'); await page.clock.runFor(400);
const key = (await page.evaluate(() => [...document.querySelectorAll('.slot kbd')].map(k => k.textContent.trim()).filter(Boolean)))[0];
const foci = await page.evaluate(() => [...document.querySelectorAll('#focus option')].map(o => [o.value, o.textContent]));
const names = await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('.slot')].map(s => [s.dataset.a, s.getAttribute('aria-label') || s.title || s.dataset.a])));
// the spec's storage namespace differs per spec (dvm., ra r., ...), so find its session key
const readLog = () => page.evaluate(() => { const k = Object.keys(localStorage).find(k => k.endsWith('.sess')); return JSON.parse((k && localStorage.getItem(k)) || '{"log":[]}').log.map(l => [l.right, l.s && l.s.targets]); });
for (const [fo] of foci) {
  await page.selectOption('#focus', fo); await page.clock.runFor(800);
  const pf = out.perFocus[fo] = { fights: 0, steps: 0, counts: {} };
  let guard = 0;
  while (pf.fights < N && guard++ < 20000) {
    if (await page.evaluate(() => !document.getElementById('results').hidden)) {
      const log = await readLog();
      pf.fights++; pf.steps += log.length;
      for (const [r, n] of log) {
        pf.counts[r] = (pf.counts[r] || 0) + 1;
        if (n) { const b = out.byTargets[n] ||= { steps: 0, counts: {} }; b.steps++; b.counts[r] = (b.counts[r] || 0) + 1; }
      }
      await page.click('#again'); await page.clock.runFor(500); continue;
    }
    await page.keyboard.press(key.toLowerCase()); await page.clock.runFor(120);
    await page.keyboard.press('Enter'); await page.clock.runFor(120);
  }
  out.fights += pf.fights; out.steps += pf.steps;
  for (const [k, v] of Object.entries(pf.counts)) out.counts[k] = (out.counts[k] || 0) + v;
}
await browser.close();
console.log(JSON.stringify(out));
