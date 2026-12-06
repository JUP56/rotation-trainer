// Review pop-out: run review (My runs) and the opt-in friends leaderboard, on the built page.
//   node tests/review.mjs [page.html]
// Seeds saved history, fakes the artifact database (window.claude.use), and checks what is drawn
// and what is (and is not) sent. Without the database the page must still work.
import { chromium } from 'playwright-core';
import path from 'path';
import http from 'http';
import fs from 'fs';
const file = process.argv[2] || 'dist/index.html';
const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(fs.readFileSync(path.resolve(file))); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const vis = (p, s) => p.$eval(s, e => !!(e.offsetWidth || e.offsetHeight)).catch(() => false);

const SPEC = 'ram'; // the id history is saved under (the spec's storage prefix)
const PICK = 'arM'; // the id the spec picker saves
const rec = (i, good) => ({ v: 1, id: 'seed-' + i, t: 1_700_000_000_000 + i * 3_600_000, spec: SPEC, mode: 'practice', focus: 'all', finished: true,
  n: 10, ok: good, hinted: 0, slow: 0, avgMs: 900, best: good, cats: { cds: { n: 10, ok: good, hinted: 0 } },
  mistakes: good < 10 ? [{ rule: 'surge', right: 'AB', pick: 'AM', count: 10 - good }] : [],
  timeline: Array.from({ length: 10 }, (_, k) => ({ pick: k < good ? 'AB' : 'AM', right: 'AB', rule: 'surge', ok: k < good, hints: 0, ms: 900 })) });
const seed = [rec(1, 5), rec(2, 6), rec(3, 7), rec(4, 8), rec(5, 9), rec(6, 9), rec(7, 10)];

const FAKE = `(() => {
  const store = new Map(); const subs = [];
  window.__writes = [];
  const emit = () => subs.forEach(f => f({ docs: [...store].map(([id, d]) => ({ id, data: () => d })) }));
  store.set('friend1', { v: 1, t: 1, s: { '${SPEC}.practice': { sessions: 9, answers: 90, recent: 0.95, acc: 0.9, best: 30, avgMs: 700, t: 1 } } });
  store.set('friend2', { v: 1, t: 1, s: { '${SPEC}.practice': { sessions: 1, answers: 8, recent: 1, acc: 1, best: 8, avgMs: 800, t: 1 } } });
  const db = {
    doc: p => { const id = p.split('/')[1]; return {
      get: async () => ({ exists: store.has(id), data: () => store.get(id) }),
      set: async d => { window.__writes.push(JSON.stringify(d)); store.set(id, JSON.parse(JSON.stringify(d))); emit(); },
      delete: async () => { store.delete(id); emit(); } }; },
    collection: () => ({ onSnapshot: next => { subs.push(next); setTimeout(emit, 0); return () => {}; } }),
  };
  const user = { id: async () => 'me', profiles: async ids => Object.fromEntries(ids.map(i => [i, { name: i === 'friend1' ? 'Ada' : i === 'me' ? 'Jeff' : 'Bo' }])) };
  window.claude = { use: async n => (n === 'db' ? db : n === 'user' ? user : null) };
})();`;

async function open(withDb, history) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  await page.addInitScript(([h, spec, pick]) => {
    if (!localStorage.getItem('testInit')) { localStorage.clear(); localStorage.setItem('testInit', '1'); localStorage.setItem('spec', pick); if (h) localStorage.setItem('hist.v1.' + spec + '.practice', JSON.stringify(h)); }
  }, [history, SPEC, PICK]);
  if (withDb) await page.addInitScript(FAKE);
  await page.goto(URL_);
  await page.waitForSelector('#popWin');
  // the spec's code unpacks on demand; clicking before the Review pop-out is mounted opens nothing
  await page.waitForSelector('#window-v .rvtabs', { state: 'attached', timeout: 30000 });
  return { page, ctx, errs };
}

// 1. no history, no database
{
  const { page, ctx, errs } = await open(false, null);
  await page.click('#popWin');
  await page.waitForSelector('#window-v #tl', { state: 'visible', timeout: 10000 }).catch(() => {});
  ok(await vis(page, '#window-v .rvtabs'), 'review has its tab bar');
  ok(await vis(page, '#window-v #tl'), 'with no history the example opener shows first');
  await page.click('.rvtabs [data-rv=runs]');
  ok(/No saved runs yet/.test(await page.textContent('#window-v .rvpane[data-rv=runs]')), 'empty state for My runs');
  await page.click('.rvtabs [data-rv=friends]');
  ok(/can't reach the shared board/.test(await page.textContent('#window-v .rvpane[data-rv=friends]')), 'friends says the board is unreachable offline');
  ok(await page.$eval('#window-v .rvpane[data-rv=friends] #rvOpt', b => b.disabled), 'sharing cannot be turned on without the database');
  ok(errs.length === 0, 'page errors: ' + errs);
  await ctx.close();
}

// 2. history + database
{
  const { page, ctx, errs } = await open(true, seed);
  await page.click('#popWin');
  // The pop-out opens when the hash changes, a moment after the click: wait for it instead of checking at once.
  await page.waitForSelector('#window-v .rvgrid', { state: 'visible', timeout: 5000 }).catch(() => {});
  ok(await vis(page, '#window-v .rvgrid'), 'with history, My runs shows first');
  const txt = await page.textContent('#window-v .rvpane[data-rv=runs]');
  ok(/Top mistakes/.test(txt) && /instead of/.test(txt), 'top mistakes are listed');
  ok((await page.$$('#window-v .rvs')).length === 7, 'every session is listed');
  ok((await page.$$('#window-v .rvrow')).length === 0, 'newest session was clean: no missed rows');
  await page.click('#window-v .rvs:nth-child(2)');
  ok((await page.$$('#window-v .rvrow.no')).length >= 1, 'selecting a session with misses shows them');
  await page.uncheck('#rvMiss');
  ok((await page.$$('#window-v .rvrow')).length === 10, 'unchecking shows the whole timeline');

  await page.click('.rvtabs [data-rv=friends]');
  await page.waitForSelector('#window-v .rvbrow');
  ok(!(await page.evaluate(() => window.__writes.length)), 'nothing is sent before opting in');
  ok(/Share my scores/.test(await page.textContent('#rvOpt')), 'sharing starts off');
  let t = await page.textContent('#window-v .rvboard');
  ok(/Ada/.test(t) && !/Jeff/.test(t), 'friends shown, not me yet');
  ok(/Warming up/.test(await page.textContent('#window-v .rvpane[data-rv=friends]')), 'a friend under the minimum answers is listed apart');
  await page.click('#rvOpt');
  await page.waitForFunction(() => /Jeff \(you\)/.test(document.querySelector('#window-v .rvpane[data-rv=friends]').textContent));
  const w = await page.evaluate(() => window.__writes);
  ok(w.length === 1, 'one write after opting in');
  const sent = JSON.parse(w[0]);
  ok(JSON.stringify(Object.keys(sent).sort()) === '["s","t","v"]', 'only totals are sent: ' + Object.keys(sent));
  ok(!/timeline|mistakes|Jeff|pick/.test(w[0]), 'no timeline, mistakes or name in what is sent');
  ok(sent.s[SPEC + '.practice'].answers === 70, 'answers total is right');
  const rows = await page.$$eval('#window-v .rvbrow .rvpl', e => e.map(x => x.textContent));
  ok(rows[0] === 'Ada' && rows[1].startsWith('Jeff'), 'ranked by recent accuracy: ' + rows);
  await page.click('#rvOpt');
  await page.waitForFunction(() => !/Jeff/.test(document.querySelector('#window-v .rvpane[data-rv=friends]').textContent));
  ok(/Share my scores/.test(await page.textContent('#rvOpt')), 'stop sharing turns it off and removes the entry');
  ok(errs.length === 0, 'page errors: ' + errs);
  await ctx.close();
}

await browser.close(); server.close();
if (fails.length) { console.error('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('review tests passed');
