// Firefox smoke test: the player frame (name, health bar, resource bars) must be laid out
// with real size for every spec. Firefox once collapsed the frame to just the portrait.
//   node tests/firefox.mjs [page.html]        (CI installs Firefox: npx playwright install --with-deps firefox)
import { firefox } from 'playwright-core';
import path from 'path';
import http from 'http';
import fs from 'fs';
const file = process.argv[2] || 'dist/index.html';
const SPECS = (process.env.SPECS || 'mage,rogue,paladin,hunter,druid,assassination,arM,arR,elM,elR,dvM,dvR,dmM,dmR').split(',');
const server = http.createServer((_, res) => { res.setHeader('content-type', 'text/html'); res.end(fs.readFileSync(path.resolve(file))); });
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await firefox.launch({ executablePath: process.env.PW_FIREFOX_PATH || undefined });
const fails = [];
for (const spec of SPECS) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  page.on('pageerror', e => fails.push(spec + ': page error ' + e.message));
  await page.addInitScript(spec => { if (!localStorage.getItem('testInit')) { localStorage.clear(); localStorage.setItem('testInit', '1'); localStorage.setItem('spec', spec); } }, spec);
  await page.goto(URL_);
  await page.waitForSelector('#plF');
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const size = e => { const b = e.getBoundingClientRect(); return [Math.round(b.width), Math.round(b.height)]; };
    const frame = document.getElementById('plF');
    const bars = [...frame.querySelectorAll('.rbar')].filter(e => e.offsetParent).map(e => ({ id: e.id, s: size(e) }));
    const mc=[...frame.parentElement.children].map(c=>{const o=c.style.cssText;c.style.cssText+=';width:max-content!important;justify-self:start';const w=Math.round(c.getBoundingClientRect().width);c.style.cssText=o;return (c.id||c.className)+':'+w}).join(' ');
    const cs=getComputedStyle(frame),ps=getComputedStyle(frame.parentElement);
    return { dbg: { mc, w: cs.width, disp: cs.display, js: cs.justifySelf, pos: cs.position, parent: frame.parentElement.className, pdisp: ps.display, cols: ps.gridTemplateColumns, vw: innerWidth }, frame: size(frame), name: size(frame.querySelector('.uf-name')), bars };
  });
  if (r.frame[0] < 150) fails.push(`${spec}: player frame is ${r.frame[0]}px wide`);
  if (!r.bars.length) fails.push(`${spec}: no visible bars in the player frame`);
  for (const b of r.bars) if (b.s[0] < 80 || b.s[1] < 8) fails.push(`${spec}: bar ${b.id || '?'} is ${b.s.join('x')}`);
  console.log(spec, JSON.stringify(r));
  await ctx.close();
}
await browser.close(); server.close();
if (fails.length) { console.log('FAIL\n' + fails.join('\n')); process.exit(1); }
console.log('firefox ok:', SPECS.length, 'specs');
