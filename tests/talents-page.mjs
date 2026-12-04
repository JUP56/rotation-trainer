// Page-level checks for talent import (run by `npm test`, after the build):
//  1. the Build tab imports a string, saves it, and the bar then shows only spells the build has;
//  2. practice fights with a level-trimmed build never recommend a spell the build lacks.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] ?? 'dist/index.html');
const build = d => JSON.parse(fs.readFileSync(`src/specs/retail-${d}/builds.json`, 'utf8')).builds.at(-1).code;
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };

// 2. fights (spell keys the page recommends) with builds trimmed by level
const CASES = [
  ['arM', 'arcane', 30, ['TOUCH', 'PB']],
  ['elM', 'elemental', 45, ['ASC', 'AS', 'SWG']],
  ['dvM', 'devourer', 90, []],
  ['dmM', 'demonology', 90, []]
];
for (const [spec, key, level, banned] of CASES) {
  const out = JSON.parse(execFileSync('node', ['scripts/simc/measure.mjs', file, spec, '2'], { env: { ...process.env, TALENT_BUILD: JSON.stringify({ key, code: build(key), level }) }, maxBuffer: 1 << 28 }).toString());
  ok(out.errors.length === 0, `${spec}: page errors ${out.errors}`);
  ok(out.steps > 30, `${spec}: fights ran (${out.steps} steps)`);
  for (const b of banned) ok(!(b in out.counts), `${spec} level ${level} must not recommend ${b}: ${JSON.stringify(out.counts)}`);
  console.log(spec, 'level', level, Object.keys(out.counts).join(', '));
}

// 1. the Build tab
const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
// The context is fresh, so storage starts empty. Don't clear it from the init script: that script runs again on
// every reload, and a sessionStorage "already ran" flag is not reliable on file:// pages, so a flaky reload wiped the build the test had just saved.
await page.addInitScript(() => { if (!localStorage.getItem('spec')) localStorage.setItem('spec', 'arM'); });
await page.goto('file://' + file + '#build');
const slots = () => page.evaluate(() => [...document.querySelectorAll('#actbar .slot')].map(s => s.dataset.a));
ok((await slots()).includes('ORB') && (await slots()).includes('TOUCH'), 'original build shows every spell');
await page.fill('#tbCode', 'not a string!');
await page.click('#tbApply');
ok((await page.textContent('#tbMsg')).includes('talent string'), 'a bad string gets an error message');
// Fill the form and apply. Applying saves the build and reloads the page. Headless Chromium sometimes gives the
// reloaded file:// page an empty localStorage (the saved build is written, then not there: seen as the page
// still showing "original build"), so retry the whole apply a few times; a real bug fails all attempts.
const applyLevel30 = async () => {
  await page.selectOption('#tbPop', '2');
  ok((await page.textContent('#tbSum')).includes('Sunfury'), 'the preview names the hero tree');
  await page.evaluate(() => { const l = document.getElementById('tbLvl'); l.value = '30'; l.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.click('#tbApply');
};
let applied = false;
for (let attempt = 1; attempt <= 3 && !applied; attempt++) {
  await applyLevel30();
  applied = await page.waitForFunction(() => document.getElementById('tbStatus')?.textContent.includes('level 30'), null, { timeout: 5000 }).then(() => true, () => false);
  if (!applied) console.warn(`apply attempt ${attempt}: reloaded page lost the saved build, retrying`);
}
ok(applied, 'the saved build and level show after reload: ' + await page.textContent('#tbStatus'));
const s30 = await slots();
ok(s30.includes('ORB') && !s30.includes('TOUCH'), 'a level 30 build has Orb but no Touch macro: ' + s30);
await page.click('#tbReset');
await page.waitForFunction(() => !!document.querySelector('#actbar [data-a=TOUCH]'), null, { timeout: 15000 });
ok((await slots()).includes('TOUCH'), 'reset brings every spell back');
ok(errs.length === 0, 'page errors: ' + errs);
await browser.close();
if (fails) process.exit(1);
console.log('talent import page: ok');
