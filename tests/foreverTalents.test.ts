// Forever talent strings: parse, validate, query. Run by `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const { parseForeverBuild, trainerForeverBuild, loadForeverBuild, writeSavedForever, ForeverError } = await import('../src/core/foreverTalents.ts');

// The trees of each spec are read from its spec.ts (the same data the Build tab shows).
function trees(spec: string) {
  const t = fs.readFileSync(`src/specs/forever-${spec}/spec.ts`, 'utf8'), i = t.indexOf('const TREES=['), j = t.indexOf('[', i);
  let d = 0, k = j;
  for (; k < t.length; k++) { if (t[k] === '[') d++; else if (t[k] === ']' && !--d) break; }
  return new Function('return ' + t.slice(j, k + 1))();
}
const mage = trees('mage'), rogue = trees('assassination');

// A talentsforever.com link for the 32/16/3 Arcane-Fire build (the most-run Arcane build in thott.bot's census).
const base = trainerForeverBuild(mage);
assert.equal(base.rank('Arcane Blast'), 1);
assert.equal(base.imported, false);

// Links from talentsforever.com (the group after the third tree is ignored).
const url = 'https://talentsforever.com/mage/60/050205203100311531-525000012001-003-12';
const b = parseForeverBuild(url, mage);
assert.equal(b.imported, true);
assert.deepEqual([b.points('Arcane'), b.points('Fire'), b.points('Frost')], [32, 16, 3]);
assert.equal(b.rank('Improved Channeling'), 5);
assert.equal(b.rank('improved_channeling'), 5);
assert.equal(b.has('Pyroblast'), b.rank('Pyroblast') > 0);
assert.equal(parseForeverBuild('2302052001003--052530001101331251-12', mage).rank('Arcane Mind'), parseForeverBuild('2302052001003--052530001101331251', mage).rank('Arcane Mind'));
// The same string without the link around it, with spaces and a query.
assert.equal(parseForeverBuild(' 050205203100311531-525000012001-003 ', mage).code, '050205203100311531-525000012001-003');
assert.equal(parseForeverBuild(url + '?x=1#y', mage).code, b.code);
// Rules.
assert.ok(b.matches({ all: [{ talent: 'arcane_blast' }], none: [{ talent: 'improved_scorch', min: 9 }] }));
assert.ok(b.matches({ arcanePointsMin: 32 }) && !b.matches({ arcanePointsMin: 33 }));
assert.ok(b.matches({ any: [{ talent: 'nothing' }, { talent: 'arcane blast' }] }));
assert.ok(b.matches('otherwise'));

// Rogue strings from the WoWSims presets.
const asn = parseForeverBuild('00530311231251031-32030302020103-001', rogue);
assert.equal(asn.points('Assassination'), 31);
assert.equal(asn.points('Combat'), 19);
assert.equal(asn.points('Subtlety'), 1);

// Errors are readable and nothing partial is returned.
for (const bad of ['', 'hello', '99999', '1'.repeat(40), '55555555555555555555555555555555555555555555555-55555555', '9']) {
  assert.throws(() => parseForeverBuild(bad, mage), ForeverError, bad);
}
// Tier gate: points in a deep tier with nothing above are a warning, not an error.
assert.ok(parseForeverBuild('0000000000000000' + '1', mage).warnings.length > 0);

// Saving and loading.
assert.equal(loadForeverBuild('mf.', mage).imported, false);
writeSavedForever('mf.', { code: b.code });
assert.equal(loadForeverBuild('mf.', mage).rank('Improved Channeling'), 5);
writeSavedForever('mf.', { code: '9'.repeat(30) });
assert.equal(loadForeverBuild('mf.', mage).imported, false);
console.log('foreverTalents ok');
