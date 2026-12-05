// Feedback pop-out on the built page: nothing is sent until a button is pressed, the preview matches the
// code, Copy code works (and falls back to a select-all box), Post to Jeff only appears with a database,
// and progress is attached only when ticked.   node tests/feedback-page.mjs [page.html]
import { chromium } from 'playwright-core';
import path from 'path';
import http from 'http';
import fs from 'fs';
import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const F = await import('../src/core/feedback.ts');
const file = process.argv[2] || 'dist/index.html';
const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(fs.readFileSync(path.resolve(file))); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const rec = i => ({ v: 1, id: 'seed-' + i, t: 1_700_000_000_000 + i, spec: 'ram', mode: 'practice', focus: 'all', finished: true, n: 10, ok: 7, hinted: 1, slow: 0, avgMs: 900, best: 4, cats: { core: { n: 10, ok: 7, hinted: 1 } }, mistakes: [{ rule: 'r1', right: 'a', pick: 'b', count: 2 }] });
const FAKE = `(() => { window.__writes = []; const store = new Map();
  const db = { doc: p => ({ get: async () => ({ exists: store.has(p), data: () => store.get(p) }), set: async d => { window.__writes.push([p, JSON.stringify(d)]); store.set(p, JSON.parse(JSON.stringify(d))); } }) };
  window.claude = { use: async n => (n === 'db' ? db : n === 'user' ? { id: async () => 'me' } : null) }; })();`;

async function open({ db, viewport, clip }) {
  const ctx = await browser.newContext({ viewport, permissions: clip ? ['clipboard-read', 'clipboard-write'] : [] });
  const page = await ctx.newPage(); const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(h => { if (!localStorage.getItem('testInit')) { localStorage.clear(); localStorage.setItem('testInit', '1'); localStorage.setItem('spec', 'arM'); localStorage.setItem('hist.v1.ram.practice', JSON.stringify(h)); } }, [rec(1), rec(2), rec(3)]);
  if (db) await page.addInitScript(FAKE);
  await page.goto(URL_);
  await page.waitForSelector('#feedback-v', { state: 'attached', timeout: 30000 });
  return { page, ctx, errs };
}
const vis = (p, s) => p.$eval(s, e => !!(e.offsetWidth || e.offsetHeight)).catch(() => false);

// 1. no database: the footer link opens it, Copy code puts a decodable code on the clipboard, no Post button
{
  const { page, ctx, errs } = await open({ db: false, viewport: { width: 1280, height: 900 }, clip: true });
  await page.click('.pgfoot a[href="#feedback"]');
  await page.waitForSelector('#feedback-v .fbnote', { state: 'visible', timeout: 5000 }).catch(() => {});
  ok(await vis(page, '#feedback-v .fbnote'), 'feedback opens from the footer link');
  ok(await page.$eval('#feedback-v .fbacts .btn.pri', b => b.disabled), 'Copy is disabled with no note');
  await page.click('#feedback-v .fbcats button:nth-child(1)');
  await page.fill('#feedback-v .fbnote', 'Blast greys out <b>early</b>');
  await page.fill('#feedback-v .fbrow input', 'Dana');
  await page.waitForFunction(() => document.querySelector('#feedback-v .fbpre')?.textContent.includes('early'));
  ok((await page.textContent('#feedback-v .fbpre')).includes('<b>early</b>'), 'preview shows the note as plain text');
  ok(await page.$eval('#feedback-v .fbpre', e => !e.querySelector('b')), 'markup is not injected');
  ok(!(await vis(page, '#feedback-v .fbacts .btn:nth-child(2)')), 'no Post button without a database');
  await page.waitForSelector('#feedback-v .fbacts .btn.pri:not([disabled])');
  await page.click('#feedback-v .fbacts .btn.pri');
  const got = await page.evaluate(() => navigator.clipboard.readText());
  const b = await F.decodeBundle(got);
  ok(b && b.c === 'bug' && b.n === 'Dana' && b.m === 'Blast greys out <b>early</b>' && b.x.s === 'ram' && b.x.z === 'desktop' && !b.p, 'copied code decodes to the note, context and no progress: ' + JSON.stringify(b));
  ok(got.length < 500, 'note-only code is short');
  // progress is attached only when ticked
  ok(!(await page.$eval('#feedback-v .fbchk input', i => i.checked)), 'progress box is off by default');
  await page.check('#feedback-v .fbchk input');
  await page.waitForFunction(() => document.querySelector('#feedback-v .fbdl')?.textContent.includes('3 sessions'));
  ok((await page.textContent('#feedback-v .fbdl')).includes('3 sessions'), 'preview says 3 sessions are attached');
  await page.click('#feedback-v .fbacts .btn.pri');
  const b2 = await F.decodeBundle(await page.evaluate(() => navigator.clipboard.readText()));
  ok(b2?.p?.length === 3, 'ticked box attaches the 3 sessions');
  // gear entry
  await page.keyboard.press('Escape');
  await page.click('#gearBtn'); await page.click('#gearPop > .gopt');
  await page.waitForSelector('#feedback-v .fbnote', { state: 'visible', timeout: 5000 }).catch(() => {});
  ok(await vis(page, '#feedback-v .fbnote'), 'feedback opens from the gear');
  ok(errs.length === 0, 'page errors: ' + errs);
  await ctx.close();
}
// 2. clipboard refused: the code shows in a select-all box
{
  const { page, ctx } = await open({ db: false, viewport: { width: 1280, height: 900 }, clip: false });
  await page.evaluate(() => { location.hash = 'feedback'; Object.defineProperty(navigator, 'clipboard', { value: { writeText: () => Promise.reject(new Error('no')) } }); });
  await page.fill('#feedback-v .fbnote', 'hello');
  await page.waitForSelector('#feedback-v .fbacts .btn.pri:not([disabled])');
  await page.click('#feedback-v .fbacts .btn.pri');
  ok(await vis(page, '#feedback-v .fbcode'), 'fallback box shown when copying is refused');
  ok(!!(await F.decodeBundle(await page.$eval('#feedback-v .fbcode', e => e.value))), 'fallback box holds a valid code');
  await ctx.close();
}
// 3. with a database: Post to Jeff writes feedback/<id> only when pressed
{
  const { page, ctx } = await open({ db: true, viewport: { width: 390, height: 800 } });
  await page.evaluate(() => { location.hash = 'feedback'; });
  await page.fill('#feedback-v .fbnote', 'Phone layout check');
  await page.waitForFunction(() => !document.querySelector('#feedback-v .fbpre')?.textContent.startsWith('(write'));
  await page.waitForSelector('#feedback-v .fbacts .btn:nth-child(2):not([hidden])');
  ok((await page.evaluate(() => window.__writes.length)) === 0, 'nothing is written before pressing Post');
  await page.screenshot({ path: process.env.FB_SHOT || '/tmp/fb-phone.png' });
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'no sideways scroll on a phone');
  await page.click('#feedback-v .fbacts .btn:nth-child(2)');
  await page.waitForFunction(() => window.__writes.length === 1);
  const [p, d] = await page.evaluate(() => window.__writes[0]);
  const doc = JSON.parse(d);
  ok(p === 'feedback/me' && doc.v === 1 && doc.items.length === 1, 'wrote feedback/me: ' + p);
  const pb = await F.decodeBundle(doc.items[0].code);
  ok(pb?.m === 'Phone layout check' && pb.x.z === 'phone', 'posted code decodes');
  ok((await page.inputValue('#feedback-v .fbnote')) === '', 'note is cleared after sending');
  await ctx.close();
}
await browser.close(); server.close();
if (fails.length) { console.error('feedback page FAILED:\n - ' + fails.join('\n - ')); process.exit(1); }
console.log('feedback page tests passed');
