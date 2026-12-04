// Size budget for the built page (run by `npm test`). The page is one file that
// carries every spec, its icons and its fonts, so it only grows when we add to it.
// Growing past the budget should be a deliberate choice: raise BUDGET here in the
// same commit and say why in the commit message.
//
// Each spec's code and data ship as a compressed pack (core/specPack.ts); the
// build lists their sizes in dist/spec-packs.json. A pack over PACK_BUDGET fails
// too, so one spec can't quietly eat the headroom meant for new ones.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const BUDGET = 1_250_000; // bytes of dist/index.html (924,904 on 2026-12-04, after per-spec packs; 1,211,770 before)
const PACK_BUDGET = 60_000; // bytes of one spec's pack as stored in the page (largest 45,540: forever-mage, 2026-12-04)
const file = process.argv[2] ?? 'dist/index.html';
const buf = fs.readFileSync(file);
const kb = n => (n / 1000).toFixed(1) + ' kB';
const gz = zlib.gzipSync(buf).length;
console.log(`page size: ${kb(buf.length)} of ${kb(BUDGET)} budget (${kb(gz)} gzipped)`);
let fail = false;
if (buf.length > BUDGET) {
  console.error(`The page is ${kb(buf.length - BUDGET)} over its size budget. Trim it, or raise BUDGET in tests/size.mjs on purpose.`);
  fail = true;
}
const packsFile = path.join(path.dirname(file), 'spec-packs.json');
if (fs.existsSync(packsFile)) {
  const packs = Object.entries(JSON.parse(fs.readFileSync(packsFile, 'utf8')));
  const total = packs.reduce((n, [, p]) => n + p.packed, 0);
  console.log(`spec packs: ${packs.length}, ${kb(total)} stored (${packs.map(([f, p]) => `${f} ${kb(p.packed)}`).join(', ')})`);
  for (const [f, p] of packs) if (p.packed > PACK_BUDGET) {
    console.error(`Spec pack ${f} is ${kb(p.packed)}, over its ${kb(PACK_BUDGET)} budget. Trim it, or raise PACK_BUDGET in tests/size.mjs on purpose.`);
    fail = true;
  }
}
if (fail) process.exit(1);
