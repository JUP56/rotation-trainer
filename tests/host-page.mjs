// Hosted build test (dist-host/: the page plus one LZMA file per game group, fetched when a spec is picked).
//   node tests/host-page.mjs [dist-host]
// For every spec: the page starts, asks for exactly its own group file and nothing else, talks only to the
// server it came from, and throws no errors. Also checks the visitor's download cost (page + one group).
import { chromium } from 'playwright-core';
import path from 'path';
import http from 'http';
import fs from 'fs';
const dir = path.resolve(process.argv[2] || 'dist-host');
const SPECS = { mage: 'forever', frost: 'forever', rogue: 'forever', paladin: 'forever', hunter: 'forever', survival: 'forever', marksmanship: 'forever', druid: 'forever', assassination: 'forever', arM: 'retail', arR: 'retail', elM: 'retail', elR: 'retail', dvM: 'retail', dvR: 'retail', dmM: 'retail', dmR: 'retail' };
const VISIT_BUDGET = 625_000; // bytes: page + the biggest group file a visitor downloads (raised from 600,000 on 2026-12-07 for the Survival and Marksmanship icons, 608,000 with them)
const TYPES = { '.html': 'text/html', '.bin': 'application/octet-stream' };
const server = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/$/, '/index.html'));
  if (!f.startsWith(dir) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { res.statusCode = 404; return res.end('no'); }
  res.setHeader('content-type', TYPES[path.extname(f)] ?? 'application/octet-stream');
  res.end(fs.readFileSync(f));
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const origin = 'http://127.0.0.1:' + server.address().port;
const browser = await chromium.launch({ channel: process.env.PW_CHROME_PATH ? undefined : 'chrome', executablePath: process.env.PW_CHROME_PATH, args: ['--no-sandbox'] });
const fails = [];
for (const [id, game] of Object.entries(SPECS)) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await ctx.addInitScript(s => { try { localStorage.setItem('spec', s); } catch {} }, id);
  const page = await ctx.newPage();
  const urls = [], errors = [];
  page.on('request', r => urls.push(r.url()));
  page.on('pageerror', e => errors.push(String(e)));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !r.url().endsWith('/favicon.ico')) errors.push(`${r.status()} ${r.url()}`); });
  await page.goto(origin + '/');
  try { await page.waitForFunction(s => document.documentElement.dataset.spec === s && document.getElementById('specSel'), id, { timeout: 15000 }); }
  catch { fails.push(`${id}: the page did not start (${errors.join('; ') || 'no error shown'})`); await ctx.close(); continue; }
  const outside = urls.filter(u => !u.startsWith(origin) && !u.startsWith('data:') && !u.startsWith('blob:'));
  const bins = urls.filter(u => u.endsWith('.bin'));
  if (outside.length) fails.push(`${id}: requested outside the host: ${outside.join(', ')}`);
  if (bins.length !== 1 || !bins[0].includes('/packs/' + game + '.')) fails.push(`${id}: expected one request for the ${game} group file, got ${bins.join(', ') || 'none'}`);
  if (errors.length) fails.push(`${id}: errors: ${errors.join('; ')}`);
  await ctx.close();
}
await browser.close();
server.close();
const page = fs.statSync(path.join(dir, 'index.html')).size;
const groups = fs.readdirSync(path.join(dir, 'packs')).map(f => fs.statSync(path.join(dir, 'packs', f)).size);
const visit = page + Math.max(...groups);
console.log(`hosted page: ${(page / 1000).toFixed(0)} kB + largest group ${(Math.max(...groups) / 1000).toFixed(0)} kB = ${(visit / 1000).toFixed(0)} kB per visit (budget ${(VISIT_BUDGET / 1000).toFixed(0)} kB)`);
if (visit > VISIT_BUDGET) fails.push(`A visit downloads ${visit} bytes, over the ${VISIT_BUDGET} budget. Trim it, or raise VISIT_BUDGET in tests/host-page.mjs on purpose.`);
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log(`hosted page ok: ${Object.keys(SPECS).length} specs`);
