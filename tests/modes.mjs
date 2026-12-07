// Practice / Combat sim test, for every spec on the built page.
//   node tests/modes.mjs [page.html]
// Practice (the default) is a training dummy: over many states nothing may move, hit or cast,
// and nothing in the situation row or the fight log may say so. Combat sim must still produce
// those events somewhere. Each mode keeps its own session and best streak in localStorage.
import { chromium } from 'playwright-core';
import path from 'path';
import http from 'http';
import fs from 'fs';
const file = process.argv[2] || 'dist/index.html';
const SPECS = (process.env.SPECS || 'mage,frost,rogue,paladin,hunter,survival,marksmanship,druid,assassination,arM,arR,elM,elR,dvM,dvR,dmM,dmR').split(',');
const EVENT = /you have to move|you need to move|must move|\bmoving\b|taking damage|\bcasting\b|cast went off|in front of|out of range|moved out of melee|interrupted/i;
// Served over http: Chromium can lose recent localStorage writes across a reload on file:// pages, which is a test-browser quirk, not the page.
const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(fs.readFileSync(path.resolve(file))); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
const fails = [];
let combatEvents = 0;
const pressKey = (page, k) => page.keyboard.press(k.length === 1 ? k.toLowerCase() : k);

async function drive(page, keys, n) {
  const seen = [];
  for (let i = 0; i < n; i++) {
    if (await page.evaluate(() => !document.getElementById('results').hidden)) { await page.click('#again'); await page.clock.runFor(500); }
    await pressKey(page, keys[(i * 7) % keys.length]);
    await page.clock.runFor(1600);
    seen.push(await page.evaluate(() => ({
      log: document.getElementById('clog').textContent,
      chips: [...document.querySelectorAll('#chips .sit.on')].map(e => e.textContent).join('|'),
      casting: document.querySelectorAll('.np.casting').length,
    })));
    await page.keyboard.press('Enter'); await page.clock.runFor(2500);
  }
  return seen;
}

for (const spec of SPECS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => fails.push(spec + ': page error ' + e.message));
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-01T12:00:01Z'));
  await page.addInitScript(spec => {
    let s = 4242; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    if (!localStorage.getItem('testInit')) { localStorage.clear(); localStorage.setItem('testInit', '1'); localStorage.setItem('spec', spec); } // survives the page's own reload
  }, spec);
  await page.goto(URL_);
  await page.clock.runFor(500);
  const keys = await page.evaluate(() => [...document.querySelectorAll('.slot kbd')].map(k => k.textContent.trim()).filter(Boolean));
  if (!keys.length) { fails.push(spec + ': no action bar keys'); await ctx.close(); continue; }

  // Practice is the default.
  if (!(await page.evaluate(() => document.body.classList.contains('sim-dummy')))) fails.push(spec + ': Practice is not the default');
  if ((await page.textContent('#gearBtn')).trim() !== 'Practice') fails.push(spec + ': gear should say Practice');
  const seen = await drive(page, keys, 40);
  for (const [i, s] of seen.entries()) {
    if (EVENT.test(s.log) || EVENT.test(s.chips) || s.casting) { fails.push(`${spec}: practice state ${i + 1} shows an event: ${JSON.stringify(s)}`); break; }
  }
  // Practice hides the situations that can't happen, and the tutor skips those checks.
  const shown = await page.evaluate(() => [...document.querySelectorAll('.sit[data-ic]')].filter(e => e.offsetParent && ['move', 'hit', 'cast', 'behind'].includes(e.dataset.ic)).map(e => e.dataset.ic));
  if (shown.length) fails.push(spec + ': Practice still shows situations ' + shown.join(','));
  if (await page.evaluate(() => { const c = document.getElementById('chips'); return !c.querySelector('.sit:not([data-ic=move],[data-ic=hit],[data-ic=cast],[data-ic=behind])') && !c.previousElementSibling.hidden; })) fails.push(spec + ': Practice shows an empty Situation heading');
  if (await page.evaluate(() => !document.getElementById('results').hidden)) { await page.click('#again'); await page.clock.runFor(500); }
  await page.evaluate(() => document.querySelector('#modeTg button[data-m=tutor]').click()); await page.clock.runFor(600);
  for (let i = 0; i < 8; i++) {
    const txt = await page.evaluate(() => document.getElementById('tutCard').textContent);
    if (/in danger|interrupt|need stopping|have to move|are you moving|melee range|behind the target/i.test(txt)) { fails.push(spec + ': Practice tutor asks a combat question: ' + txt.slice(0, 120)); break; }
    await page.keyboard.press('Enter'); await page.clock.runFor(500);
  }
  await page.evaluate(() => document.querySelector('#modeTg button[data-m=practice]').click()); await page.clock.runFor(600);
  let ls = await page.evaluate(() => Object.keys(localStorage));
  if (!ls.some(k => /\.p\.sess$/.test(k))) fails.push(spec + ': no practice session saved');
  if (ls.some(k => /\.sess$/.test(k) && !/\.p\.sess$/.test(k))) fails.push(spec + ': practice wrote the Combat sim session');

  // Switch to Combat sim through the gear (the page reloads); the choice sticks.
  await page.click('#gearBtn'); await page.clock.runFor(100);
  if (await page.evaluate(() => document.getElementById('gearPop').hidden)) fails.push(spec + ': gear did not open');
  await page.click('#gearPop [data-sim=combat]');
  // the page reloads itself; give it real time to come back, stepping the fake clock meanwhile
  for (let t = 0; t < 40; t++) {
    await page.waitForTimeout(100);
    try { await page.clock.runFor(300); if (await page.evaluate(() => document.body.classList.contains('sim-combat') && document.querySelectorAll('.slot kbd').length > 0)) break; } catch { /* mid-reload */ }
  }
  if (!(await page.evaluate(() => document.body.classList.contains('sim-combat')))) fails.push(spec + ': Combat sim did not stick after reload');
  if ((await page.textContent('#gearBtn')).trim() !== 'Combat sim') fails.push(spec + ': gear should say Combat sim');
  const seenC = await drive(page, keys, 60);
  combatEvents += seenC.filter(s => EVENT.test(s.log) || EVENT.test(s.chips) || s.casting).length;
  ls = await page.evaluate(() => Object.keys(localStorage));
  if (!ls.some(k => /\.sess$/.test(k) && !/\.p\.sess$/.test(k))) fails.push(spec + ': no Combat sim session saved');
  if (!ls.some(k => /\.p\.sess$/.test(k))) fails.push(spec + ': practice session was lost');
  await ctx.close();
}
await browser.close(); server.close();
if (!combatEvents) fails.push('Combat sim never showed an interrupt, movement or damage event on any spec');
if (fails.length) { console.error('MODES FAILED:\n' + fails.join('\n')); process.exit(1); }
console.log(`modes ok: ${SPECS.length} specs, practice has no events, Combat sim had ${combatEvents} event states`);
