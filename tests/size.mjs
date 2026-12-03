// Size budget for the built page (run by `npm test`). The page is one file that
// carries every spec, its icons and its fonts, so it only grows when we add to it.
// Growing past the budget should be a deliberate choice: raise BUDGET here in the
// same commit and say why in the commit message.
import fs from 'node:fs';
import zlib from 'node:zlib';

const BUDGET = 1_250_000; // bytes of dist/index.html (1,185,293 on 2026-12-03)
const file = process.argv[2] ?? 'dist/index.html';
const buf = fs.readFileSync(file);
const kb = n => (n / 1000).toFixed(1) + ' kB';
const gz = zlib.gzipSync(buf).length;
console.log(`page size: ${kb(buf.length)} of ${kb(BUDGET)} budget (${kb(gz)} gzipped)`);
if (buf.length > BUDGET) {
  console.error(`The page is ${kb(buf.length - BUDGET)} over its size budget. Trim it, or raise BUDGET in tests/size.mjs on purpose.`);
  process.exit(1);
}
