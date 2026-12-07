// The shared Forever build gate: conditions and tiers. Run by `npm test`.
import assert from 'node:assert/strict';
import fs from 'node:fs';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const { trainerForeverBuild, writeSavedForever } = await import('../src/core/foreverTalents.ts');
const { buildGate, tierOf, open } = await import('../src/core/foreverGate.ts');

function trees(spec: string) {
  const t = fs.readFileSync(`src/specs/forever-${spec}/spec.ts`, 'utf8'), i = t.indexOf('const TREES=['), j = t.indexOf('[', i);
  let d = 0, k = j;
  for (; k < t.length; k++) { if (t[k] === '[') d++; else if (t[k] === ']' && !--d) break; }
  return new Function('return ' + t.slice(j, k + 1))();
}
const frost = trees('frost');
const { TIER_RULES: RULES } = await import('../src/specs/forever-frost/tiers.ts');

const own = trainerForeverBuild(frost);
assert.equal(tierOf(own, RULES), 'verified', "the trainer's own build is the verified one");
assert.equal(open(own), true, 'no gate is open');
assert.equal(open(own, { talent: 'Ice Lance' }), true);
assert.equal(open(own, { talent: 'Arcane Blast' }), false);

// A gate follows the saved import and re-reads when it changes.
const g = buildGate('mfr.', frost);
assert.equal(g.tier(RULES), 'verified');
assert.equal(g.has('Ice Barrier'), true);
const trained = own.ranks;
// Same build plus Arcane Blast: take the verified string and spend one Arcane point on it.
const arcane = frost[0].t.flat().findIndex((c: any) => c[0] === 'Arcane Blast');
const withAB = trained.map((r: number[]) => r.slice());
withAB[0][arcane] = 1;
withAB[0][0] -= 1; // one filler point moves to Arcane Blast: the build stays at 51 points
const str = (rs: number[][]) => rs.map(r => { let s = r.join(''); return s.replace(/0+$/, ''); }).join('-');
writeSavedForever('mfr.', { code: str(withAB) });
assert.equal(g.has('Arcane Blast'), true, 'the gate re-reads the saved build');
assert.equal(g.tier(RULES), 'approximate', 'Arcane Blast was never simmed with the Frost list');

// Boundaries: Fingers of Frost at 1/2, or no Ice Barrier, is approximate.
const cell = (n: string) => { const t = frost.flatMap((T: any, ti: number) => T.t.flat().map((c: any, i: number) => [ti, i, c[0]])); const f = t.find((x: any) => x[2] === n); return [f[0], f[1]]; };
for (const [name, to] of [['Fingers of Frost', 1], ['Ice Barrier', 0]] as const) {
  const r = trained.map((x: number[]) => x.slice()); const [ti, i] = cell(name); r[ti][i] = to;
  writeSavedForever('mfr.', { code: str(r) });
  assert.equal(g.tier(RULES), 'approximate', `${name} at ${to}: approximate`);
}
// No Frost to speak of: learn-only.
writeSavedForever('mfr.', { code: str(trained.map((r: number[], i: number) => (i === 2 ? r.map(() => 0) : r))) });
assert.equal(g.tier(RULES), 'learn-only');
writeSavedForever('mfr.', null);
assert.equal(g.tier(RULES), 'verified');
// Every verified rule line's gate in the Frost rules file is open on the verified build, and a build without the talent closes it.
const rules = JSON.parse(fs.readFileSync('docs/forever-mage-frost/frost-rules.json', 'utf8'));
for (const l of rules.lines) {
  if (!l.gate) continue;
  // unverified lines (the Missile Barrage note) name talents the verified build lacks, so their gate is closed there
  assert.equal(open(own, l.gate), !!l.verified, `${l.id}: gate ${l.verified ? 'open' : 'closed'} on the verified build`);
}
const noBarrier = rules.lines.find((l: any) => l.id === 'ice-barrier');
assert.equal(open(own, noBarrier.gate), true);
assert.equal(open(own, { all: [{ talent: 'Ice Barrier', min: 2 }] }), false, 'rank beyond the build closes a gate');
console.log('forever gate tests passed');
