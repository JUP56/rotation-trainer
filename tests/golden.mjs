// Golden-master test: drives a built trainer page with seeded randomness and a
// fake clock, and records what the page shows after every step: each tab, 45
// practice answers (right and wrong, with the miss popup), a hint and a few
// tutor steps, for every spec. tests/compare.mjs diffs two recordings.
//
//   node tests/golden.mjs <page.html> <out.json> [specId]
//
// `npm test` records tests/reference.html (the page as it should behave) and
// the fresh build, then compares them. Recordings are large, so they aren't
// committed. A refactor must match the reference exactly. When a change is
// meant to alter what the page shows, check the diff, then copy the new
// dist/index.html over tests/reference.html in the same commit.
import { chromium } from 'playwright-core';
import fs from 'fs';
import path from 'path';
const [,, file, out, onlySpec] = process.argv;
const SPECS = (onlySpec ? [onlySpec] : ['mage','rogue','paladin','hunter','druid','assassination','arM','arR','elM','elR','dvM','dvR']);
const TABS = ['tutorial','rotation','practice','map','window','build','spells','stats','theory','consumables','sources'];
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
const res = {};
const errors = [];
for (const spec of SPECS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => errors.push(spec + ': ' + e.message));
  await page.clock.install({ time: new Date('2026-12-01T12:00:00Z') });
  // Pause the fake clock so real time spent in the test can't leak into timings shown on the page.
  await page.clock.pauseAt(new Date('2026-12-01T12:00:01Z'));
  await page.addInitScript(([spec, simMode]) => {
    let s = 12345; Math.random = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
    if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', spec); if (simMode) localStorage.setItem('simMode', simMode); sessionStorage.setItem('init','1'); }
  }, [spec, process.env.SIMMODE || '']);
  await page.goto('file://' + path.resolve(file));
  await page.clock.runFor(500);
  const snap = async () => page.evaluate(() => {
    const b = document.body.cloneNode(true); b.querySelectorAll('template,script,#gearWrap,.gtip,#fct > *,.fxb,.nova,.mvolley,.proj,.playhead').forEach(e => e.remove()); b.querySelectorAll('#thSvg').forEach(e=>{e.innerHTML='';e.removeAttribute('viewBox')}); b.querySelectorAll('svg[style],.gsp,.callout').forEach(e=>e.removeAttribute('style')); b.querySelectorAll('[class]').forEach(e=>{for(const c of ['shake','hit','bling','press','pop','fresh','chg','cdready','justready','gain','spent','enter','new','now']) e.classList.remove(c)});
    return b.innerHTML.replace(/\s+/g,' ').replace(/>\s+</g,'><').trim();
  });
  const R = res[spec] = {};
  for (const t of TABS) { await page.evaluate(t => location.hash = t, t); await page.clock.runFor(400); R['tab:'+t] = await snap(); }
  // Click through every control on the reference tabs (buttons, sliders, selects).
  for (const t of ['map','window','build','spells','stats','consumables','rotation','theory']) {
    await page.evaluate(t => location.hash = t, t); await page.clock.runFor(300);
    const n = await page.evaluate(t => document.querySelectorAll(`#${t}-v button:not(#winPlay):not(#tbApply):not(#tbReset), #${t}-v .cell, #${t}-v input[type=range], #${t}-v select`).length, t);
    for (let i = 0; i < Math.min(n, 60); i++) {
      await page.evaluate(([t, i]) => {
        const el = document.querySelectorAll(`#${t}-v button:not(#winPlay):not(#tbApply):not(#tbReset), #${t}-v .cell, #${t}-v input[type=range], #${t}-v select`)[i];
        if (!el) return;
        if (el.matches('input[type=range]')) { el.value = String(Math.round((+el.min + +el.max) / 3)); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); }
        else if (el.matches('select')) { el.selectedIndex = (el.selectedIndex + 1) % el.options.length; el.dispatchEvent(new Event('change', { bubbles: true })); }
        else el.click();
      }, [t, i]);
      await page.clock.runFor(250);
      R[`click:${t}:${i}`] = await snap();
    }
  }
  await page.evaluate(() => location.hash = 'practice'); await page.clock.runFor(400);
  const keys = await page.evaluate(() => [...document.querySelectorAll('.slot kbd')].map(k => k.textContent.trim()).filter(Boolean));
  if (!keys.length) throw new Error(spec + ': no action bar keys found (page failed to start?)');
  R.keys = keys.join(',');
  for (let i = 0; i < 45; i++) {
    if (i === 3) { await page.keyboard.press('h'); await page.clock.runFor(200); R['hint'+i] = await snap(); }
    const k = keys[(i * 7) % keys.length];
    await page.keyboard.press(k.length === 1 ? k.toLowerCase() : k);
    await page.clock.runFor(1600); R['p'+i+'a'] = await snap();
    await page.keyboard.press('Enter'); await page.clock.runFor(2500); R['p'+i+'b'] = await snap();
  }
  // tutor mode (from a fresh session if the fight ended, since the results screen hides the mode toggle)
  if (await page.evaluate(() => !document.getElementById("results").hidden)) { await page.click("#again"); await page.clock.runFor(800); }
  const tb = await page.$('#modeTg button:not([aria-pressed=true])');
  if (tb) { await tb.evaluate(b => b.click()); await page.clock.runFor(800); R.tutor0 = await snap();
    for (let i = 0; i < 6; i++) { await page.keyboard.press('Enter'); await page.clock.runFor(800); R['tutor'+(i+1)] = await snap(); }
    // a guess before stepping through, on a fresh state
    if (await page.$('#tNext')) { await page.keyboard.press('Enter'); await page.clock.runFor(800); }
    await page.keyboard.press(keys[1].length === 1 ? keys[1].toLowerCase() : keys[1]); await page.clock.runFor(1600); R.tutorGuess = await snap(); }
  // quick keybind mode: rebind by hovering and pressing, a clash, a mouse button, undo, then use the new key
  if (await page.$('#kbBtn')) {
    const slot = async i => { const all = await page.$$('.slot'); await all[i].hover(); };
    await page.click('#kbBtn'); await page.clock.runFor(200); R.kb0 = await snap();
    await slot(1); await page.keyboard.press('Shift+1'); await page.clock.runFor(200); R.kb1 = await snap();
    await slot(2); await page.keyboard.press(keys[0].length === 1 ? keys[0].toLowerCase() : keys[0]); await page.clock.runFor(200); R.kb2 = await snap();
    await slot(3); await page.mouse.down({ button: 'middle' }); await page.mouse.up({ button: 'middle' }); await page.clock.runFor(200); R.kb3 = await snap();
    await slot(4); await page.keyboard.press('h'); await page.clock.runFor(200); R.kb4 = await snap();
    await page.click('[data-kb=undo]'); await page.clock.runFor(200); R.kb5 = await snap();
    await page.keyboard.press('Escape'); await page.clock.runFor(200); R.kb6 = await snap();
    await page.keyboard.press('Enter'); await page.clock.runFor(800);
    await page.keyboard.press('Shift+1'); await page.clock.runFor(1600); R.kb7 = await snap();
  }
  // Saved run history (`hist.*`) is new storage the reference page never wrote; tests/history.test.ts covers it.
  R.ls = (await page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => !k.startsWith('hist.')).sort().map(k => [k, localStorage.getItem(k)])))).replace(/\\"ms\\":\d+/g,'ms');
  await ctx.close();
}
await browser.close();
fs.writeFileSync(out, JSON.stringify(res));
console.log('page errors:', errors.length, errors.slice(0,5));
if (errors.length) process.exit(1);
