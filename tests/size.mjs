// Size budgets for the built page (run by `npm test`). The page is one file that
// carries every spec, its icons and its fonts, so it only grows when we add to it.
// Growing past a budget should be a deliberate choice: raise it here in the same
// commit and say why in the commit message.
//
// The page has three parts, each with its own budget:
//  - the shell: engine, styles, fonts, the LZMA decoder (everything but spec data);
//  - one blob per group (src/specs/groups.json: one per game), holding the code and icon
//    images of that group's specs, LZMA-compressed (core/specPack.ts). The build
//    lists them in dist/spec-packs.json;
//  - the total, which caps the sum.
// Icons are not in the stylesheet: the page must carry no data: image URIs at
// all, because the artifact host refuses to share a file with hundreds of them.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const SHELL_BUDGET = 372_000; // +1,000 for the shared Forever build gate and tiers (2026-12-07, about 0.5 kB of code, the rest is other merged specs); earlier: raised from 360,000 on 2026-12-06 for the visual polish layer (Jeff approved), then +5,000 for Forever talent import (+4.4 kB). bytes of the page without the group blobs (347,000 on 2026-12-04: engine ~160k, styles ~90k, fonts ~85k, LZMA decoder ~14k)
const SPEC_BUDGET = 60_000; // average bytes one spec costs in its group (code + icons, as stored in the page): retail 52,450 and Forever 40,500 on 2026-12-05. Target for a typical new spec: ~35,000.
const BUDGET = 1_250_000; // bytes of dist/index.html in total (799,240 on 2026-12-05; was 930,654 before grouped packs, 1,211,770 before per-spec packs)
const file = process.argv[2] ?? 'dist/index.html';
const buf = fs.readFileSync(file);
const kb = n => (n / 1000).toFixed(1) + ' kB';
const gz = zlib.gzipSync(buf).length;
console.log(`page size: ${kb(buf.length)} of ${kb(BUDGET)} budget (${kb(gz)} gzipped)`);
let fail = false;
const check = (bad, msg) => { if (bad) { console.error(msg); fail = true; } };
check(buf.length > BUDGET, `The page is ${kb(buf.length - BUDGET)} over its size budget. Trim it, or raise BUDGET in tests/size.mjs on purpose.`);

// No icon image may be written into the page as a data: URI (icons are made at run time from the group pack).
const icons = buf.toString('latin1').match(/data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+\/]{40}/g)?.length ?? 0;
check(icons > 0, `The page has ${icons} image data: URI(s). Spell icons must stay inside the packs (see core/gameIcons.ts); the artifact host refuses to share a file with many of them.`);

const packsFile = path.join(path.dirname(file), 'spec-packs.json');
if (fs.existsSync(packsFile)) {
  const { packs, groups } = JSON.parse(fs.readFileSync(packsFile, 'utf8'));
  const stored = Object.values(groups).reduce((n, g) => n + g.packed, 0);
  const shell = buf.length - stored;
  console.log(`shell: ${kb(shell)} of ${kb(SHELL_BUDGET)} budget; ${Object.keys(packs).length} specs in ${Object.keys(groups).length} groups, ${kb(stored)} stored`);
  for (const [g, v] of Object.entries(groups)) console.log(`  ${g}: ${kb(v.packed)} (${v.packs.map(f => `${f}: ${(packs[f].code / 1000).toFixed(0)} kB code, ${packs[f].icons} icons`).join('; ')})`);
  check(shell > SHELL_BUDGET, `The page without its spec data is ${kb(shell)}, over its ${kb(SHELL_BUDGET)} shell budget. Trim it, or raise SHELL_BUDGET in tests/size.mjs on purpose.`);
  for (const [g, v] of Object.entries(groups)) {
    const per = v.packed / v.packs.length;
    check(per > SPEC_BUDGET, `Class group ${g} costs ${kb(per)} per spec, over the ${kb(SPEC_BUDGET)} budget. Trim it, or raise SPEC_BUDGET in tests/size.mjs on purpose.`);
  }
}
if (fail) process.exit(1);
