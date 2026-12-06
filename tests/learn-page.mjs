// Page-level checks for the Learn page and the Practice clean-up (run by `npm test`, after the build):
//  - every spec: the nav is Learn / Practice / Talent build, every Learn panel has content, the Hint, Review and
//    Sources pop-outs open and close, the gear holds the GCD timer and auto-advance, history and mini map are folded,
//    there is no proc-glow toggle, and nothing throws;
//  - Forever specs: the "Spells by level" pop-out opens from the Spells panel;
//  - retail: after a level 30 Arcane build is imported, Learn greys the lines that need talents the build lacks.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] ?? 'dist/index.html');
const SPECS = (process.env.SPECS || 'mage,frost,rogue,paladin,hunter,survival,marksmanship,druid,assassination,arM,arR,elM,elR,dvM,dvR,dmM,dmR').split(',');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
const settle = page => page.waitForTimeout(120); // hashchange fires after the click returns
const vis = (page, sel) => page.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; }, sel);

for (const spec of SPECS) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(s => { if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', s); sessionStorage.setItem('init', '1'); } }, spec);
  await page.goto('file://' + file + '#learn');
  const at = m => `${spec}: ${m}`;

  ok(JSON.stringify(await page.$$eval('#tabs a', a => a.map(x => x.textContent))) === '["Learn","Practice","Talent build"]', at('nav tabs'));
  ok(await vis(page, '#learn-v'), at('Learn shows'));
  for (const k of ['start', 'spells', 'procs', 'rot', 'why', 'keys']) {
    await page.click('#lt-' + k);
    const n = await page.$$eval(`#lp-${k}:not([hidden]) :is(li, details, .keygrid span)`, e => e.length);
    ok(n >= 3, at(`panel ${k} has content (${n})`));
  }
  await page.click('#lt-spells');
  ok((await page.$$eval('#lp-spells .lrow', e => e.length)) >= 6, at('spell rows'));
  await page.hover('#lp-spells .lrow[data-tip]');
  ok(await vis(page, '.lpop'), at('hover shows the pop-out'));
  await page.click('#lt-start');
  await page.click('#lGloss');
  ok(await page.$eval('#lGlossD', d => d.open), at('glossary opens'));
  await page.keyboard.press('Escape');

  if (spec.length > 3 && !spec.startsWith('ar') && !spec.startsWith('el') && !spec.startsWith('dv')) {
    await page.evaluate(() => (location.hash = 'spells'));
    await settle(page);
    ok(await vis(page, '#spells-v') && await vis(page, '#learn-v'), at('Spells by level pop-out opens over Learn'));
    await page.keyboard.press('Escape');
    await settle(page);
    ok((await page.evaluate(() => location.hash)) === '#learn', at('Escape returns to Learn'));
  }

  await page.evaluate(() => (location.hash = 'practice'));
  await settle(page);
  ok(!(await vis(page, '#learn-v')) && await vis(page, '#practice-v'), at('Practice shows'));
  ok(!(await page.$('#glowBtn')) && !(await page.$('#toMap')), at('no proc-glow toggle or hint button'));
  ok(!(await vis(page, '#gcdBtn')), at('GCD timer is tucked in the gear'));
  await page.click('#gearBtn');
  ok(await vis(page, '#gcdBtn') && await vis(page, '#autoBtn'), at('gear holds GCD timer and auto-advance'));
  await page.keyboard.press('Escape');
  ok(await page.$eval('#histCard', d => !d.open) && await page.$eval('#miniCard', d => !d.open), at('history and mini map start folded'));

  await page.click('#popMap');
  await settle(page);
  ok((await page.evaluate(() => location.hash)) === '#map' && await vis(page, '#bigmap .cell') && await vis(page, '#practice-v'), at('Hint opens the map over Practice'));
  await page.click('#map-v .popx');
  await settle(page);
  ok((await page.evaluate(() => location.hash)) === '#practice' && !(await vis(page, '#bigmap')), at('the close button returns to Practice'));
  await page.click('#popWin');
  await settle(page);
  ok(await vis(page, '#window-v #tl'), at('Review opens the opener window'));
  await page.keyboard.press('Escape');
  await settle(page);
  await page.click('.pgfoot a');
  await settle(page);
  ok(await vis(page, '#sources-v #srcList .card'), at('footer Sources link opens the pop-out'));
  ok((await page.$$eval('#srcList .card h3', h => h.map(x => x.textContent))).some(t => /Learn text/.test(t)), at('Sources lists where the Learn text comes from'));
  await page.keyboard.press('Escape');
  ok(errs.length === 0, at('page errors: ' + errs));
  await page.context().close();
}

// retail: Learn follows an imported talent build
{
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(() => { if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', 'arM'); sessionStorage.setItem('init', '1'); } });
  await page.goto('file://' + file + '#learn');
  await page.click('#lt-spells');
  ok((await page.$$eval('#lp-spells .lrow.off', e => e.length)) === 0, 'default build: no line is greyed');
  const code = JSON.parse(fs.readFileSync('src/specs/retail-arcane/builds.json', 'utf8')).builds.at(-1).code;
  await page.goto('file://' + file + '#build');
  // Applying right after the hash change can land before the build panel is wired up (the click does
  // nothing, the status never changes), so fill and apply again if the status has not moved.
  for (let tries = 0; ; tries++) {
    await page.fill('#tbCode', code);
    await page.evaluate(() => { const l = document.getElementById('tbLvl'); l.value = '30'; l.dispatchEvent(new Event('input', { bubbles: true })); });
    await page.click('#tbApply');
    try { await page.waitForFunction(() => document.getElementById('tbStatus')?.textContent.includes('level 30'), null, { timeout: tries < 3 ? 8000 : 40000 }); break; }
    catch (e) { if (tries >= 3) throw e; }
  }
  await page.evaluate(() => (location.hash = 'learn'));
  await settle(page);
  await page.click('#lt-spells');
  const off = await page.$$eval('#lp-spells .lrow.off b', e => e.map(x => x.textContent));
  ok(off.includes('Touch of the Magi'), 'a level 30 build greys Touch of the Magi: ' + off);
  ok((await page.$$eval('#lp-spells .lrow:not(.off)', e => e.length)) > 0, 'other spells stay normal');
  ok(errs.length === 0, 'page errors: ' + errs);
  await page.context().close();
}
await browser.close();
if (fails) process.exit(1);
console.log(`learn page ok: ${SPECS.length} specs`);
