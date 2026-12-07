// Page check for the Forever talent import card (run by `npm test`): paste a link, see the summary, keep it across a reload, reset; a bad string shows a message.
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const file = path.resolve(process.argv[2] ?? 'dist/index.html');
const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await page.addInitScript(() => { if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', 'mage'); sessionStorage.setItem('init', '1'); } });
await page.goto('file://' + file);
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftCode', { state: 'visible' });
await page.fill('#ftCode', 'hello');
ok(/talent string/.test(await page.textContent('#ftMsg')), 'bad string explains itself');
await page.fill('#ftCode', 'https://talentsforever.com/mage/60/050205203100311531-525000012001-003-12');
ok(/Arcane 32 \/ Fire 16 \/ Frost 3/.test(await page.textContent('#ftSum')), 'summary shows the split');
await page.click('#ftApply');
ok(await page.evaluate(() => localStorage.getItem('ftal.mf.')) === '{"code":"050205203100311531-525000012001-003"}', 'saved the normalized code');
await page.reload();
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftCode', { state: 'visible' });
ok((await page.inputValue('#ftCode')).startsWith('0502052031'), 'kept after reload');
await page.click('#ftReset');
ok(await page.evaluate(() => localStorage.getItem('ftal.mf.')) === null, 'reset clears it');

// The Paladin's own build is the documented one: pasting it shows no difference from the trainer's build (guards the ranks in its trees).
await page.evaluate(() => { localStorage.setItem('spec', 'paladin'); });
await page.reload();
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftCode', { state: 'visible' });
await page.fill('#ftCode', '050050002-503-05233011201301351');
const pal = await page.textContent('#ftSum');
ok(/Holy 12 \/ Protection 8 \/ Retribution 31/.test(pal), 'Paladin build splits 12/8/31: ' + pal);
ok(!/\d\/\d/.test(pal), 'Paladin trainer build equals 050050002-503-05233011201301351: ' + pal);
// A spec with build tiers (Frost) names the tier of the build in force on the card.
await page.evaluate(() => { localStorage.setItem('spec', 'frost'); location.hash = 'build'; });
await page.reload();
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftTier', { state: 'visible' });
ok(/Verified build/.test(await page.textContent('#ftTier')), 'the trainer\'s own Frost build shows as verified');
// Survival: its own build is verified; a build with an unsimulated talent (Improved Wing Clip in place of Survivalist) is approximate.
await page.evaluate(() => { localStorage.setItem('spec', 'survival'); location.hash = 'build'; });
await page.reload();
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftTier', { state: 'visible' });
ok(/Verified build/.test(await page.textContent('#ftTier')), 'the trainer\'s own Survival build shows as verified');
await page.evaluate(() => localStorage.setItem('ftal.sv.', JSON.stringify({ code: '-00530501114-500203230050220151' })));
await page.reload();
await page.evaluate(() => (location.hash = 'build'));
await page.waitForSelector('#ftTier', { state: 'visible' });
ok(/Approximate build/.test(await page.textContent('#ftTier')), 'a build with Improved Wing Clip shows as approximate: ' + await page.textContent('#ftTier'));
ok(errors.length === 0, 'page errors: ' + errors);
await browser.close();
if (fails) process.exit(1);
console.log('forever talent page ok');
