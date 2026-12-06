// Page-level checks for the weapon setting (run by `npm test`, after the build): the Build tab shows "Your weapons",
// and Assassination only recommends Mutilate with a dagger in both hands, Ambush with one in the main hand.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const file = path.resolve(process.argv[2] ?? 'dist/index.html');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
const play = w => JSON.parse(execFileSync('node', ['scripts/simc/measure.mjs', file, 'assassination', '3'], { env: { ...process.env, ...(w ? { WEAPONS: JSON.stringify({ key: 'forever-assassination', w }) } : {}) }, maxBuffer: 1 << 26 }).toString());

const base = play(null);
ok(base.errors.length === 0 && base.steps > 30, 'default fights ran: ' + base.errors);
ok(base.counts.MUT > 0, 'two daggers: Mutilate is recommended');
const sword = play({ mh: 'sword', oh: 'dagger', speed: 2.6 });
ok(sword.errors.length === 0 && sword.steps > 30, 'sword fights ran: ' + sword.errors);
ok(!sword.counts.MUT, 'sword and dagger: Mutilate is never recommended');
ok(!sword.counts.AMB, 'a non-dagger main hand never recommends Ambush');
ok(sword.counts.SS > 0, 'sword and dagger: Sinister Strike builds');
const oh = play({ mh: 'dagger', oh: 'sword', speed: 1.8 });
ok(oh.errors.length === 0 && !oh.counts.MUT && oh.counts.SS > 0, 'dagger and sword: no Mutilate, Sinister Strike builds');

// Hunter: a two-hander weaves (walk in, Raptor Strike, walk out, Multi-Shot instead of Aimed Shot); dual wield stands still.
const hplay = w => JSON.parse(execFileSync('node', ['scripts/simc/measure.mjs', file, 'hunter', '2'], { env: { ...process.env, ...(w ? { WEAPONS: JSON.stringify({ key: 'forever-hunter', w }) } : {}) }, maxBuffer: 1 << 26 }).toString());
const weave = hplay(null);
ok(weave.errors.length === 0 && weave.steps > 30, 'hunter weave fights ran: ' + weave.errors);
ok(weave.counts.IN > 0 && weave.counts.RS > 0 && weave.counts.OUT > 0, 'a two-hander walks in, presses Raptor Strike and walks out');
ok(!weave.counts.AIM, 'the weave never recommends Aimed Shot');
ok(weave.counts.IN >= weave.counts.OUT - 3 && weave.counts.IN <= weave.counts.OUT + 3, 'every walk in is followed by a walk out');
const still = hplay({ mh: 'sword', oh: 'dagger', speed: 2.6, ranged: true });
ok(still.errors.length === 0 && still.steps > 30, 'hunter stand-still fights ran: ' + still.errors);
ok(!still.counts.IN && !still.counts.RS && !still.counts.OUT && !still.counts.WC, 'dual wield: no walking in, no melee presses');
ok(still.counts.AIM > 0, 'dual wield: Aimed Shot is back');

const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
const errs = []; page.on('pageerror', e => errs.push(e.message));
await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
await page.addInitScript(() => { if (!localStorage.getItem('spec')) localStorage.setItem('spec', 'assassination'); });
await page.goto('file://' + file + '#build');
ok(await page.locator('#weaponCard').count() === 1, 'the Build tab has a weapons card');
ok((await page.textContent('#wNote')).includes('don\'t change'), 'two daggers: no warning');
// the preview updates as the controls move (the page only reloads on change, which this test doesn't fire)
await page.evaluate(() => { const m = document.getElementById('wMh'); m.value = 'sword'; m.dispatchEvent(new Event('input', { bubbles: true })); });
ok((await page.textContent('#wNote')).includes('Mutilate needs a dagger'), 'a sword main hand shows the Mutilate warning: ' + await page.textContent('#wNote'));
ok(errs.length === 0, 'page errors: ' + errs);
await browser.close();
if (fails) { console.error(fails + ' failed'); process.exit(1); }
console.log('weapons page ok');
