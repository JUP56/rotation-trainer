// Page check for the Feral Druid Shredding Attacks gate (run by `npm test`): the trainer's own build has the talent (Shred 42 energy);
// an imported build without it (the popular 34% build) makes Shred cost 60, which is what turns the builder into Claw (docs/forever-druid-research).
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';
const file = path.resolve(process.argv[2] ?? 'dist/index.html');
const browser = await chromium.launch({ ...(process.env.PW_CHROME_PATH ? { executablePath: process.env.PW_CHROME_PATH } : fs.existsSync('/opt/pw-browsers/chromium') ? { executablePath: '/opt/pw-browsers/chromium' } : { channel: 'chrome' }), args: ['--no-sandbox'] });
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL', m); } };
async function shredTip(code, after) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(c => { if (!sessionStorage.getItem('init')) { localStorage.clear(); localStorage.setItem('spec', 'druid'); if (c) localStorage.setItem('ftal.dr.', JSON.stringify({ code: c })); sessionStorage.setItem('init', '1'); } }, code);
  await page.goto('file://' + file);
  await page.waitForSelector('#slot-SHRED');
  if (after) { await page.evaluate(c => localStorage.setItem('ftal.dr.', JSON.stringify({ code: c })), after); await page.hover('#slot-BITE'); }
  await page.hover('#slot-SHRED');
  await page.waitForFunction(() => /Shred/.test(document.body.innerText) && [...document.querySelectorAll('[class*=tip],#tip,.tt')].some(e => /energy/.test(e.innerText)));
  const t = await page.evaluate(() => [...document.querySelectorAll('[class*=tip],#tip,.tt')].map(e => e.innerText).join('|'));
  ok(errors.length === 0, 'page errors: ' + errors);
  await page.close();
  return t;
}
ok(/Shred\s*5\s*42 energy/.test(await shredTip('')), 'trainer build: Shred costs 42');
ok(/Shred\s*5\s*60 energy/.test(await shredTip('050022-5023030212310112501-055')), 'no Shredding Attacks: Shred costs 60');
ok(/Shred\s*5\s*60 energy/.test(await shredTip('', '050022-5023030212310112501-055')), 'importing without a reload takes effect');
await browser.close();
if (fails) process.exit(1);
console.log('druid gate page ok');
