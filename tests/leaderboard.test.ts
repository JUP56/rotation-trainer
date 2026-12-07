// Friends leaderboard, pure part: what is shared, how it is ranked, the opt-in flag. Run by `npm test`.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const H = await import('../src/core/history.ts');
const B = await import('../src/core/leaderboard.ts');

const mk = (ok: number, t: number, ms = 500) => H.buildRecord({ spec: 's', mode: 'practice', focus: '', finished: true, catOf: () => 'c', now: t,
  log: Array.from({ length: 10 }, (_, i) => ({ right: 'a', rule: 'r', pick: i < ok ? 'a' : 'b', ok: i < ok, ms })) });

assert.equal(B.statOf([]), null);
const st = B.statOf([mk(5, 1), mk(5, 2), mk(10, 3, 1000)])!;
assert.equal(st.sessions, 3); assert.equal(st.answers, 30); assert.equal(st.acc, 0.667);
assert.equal(st.best, 10); assert.equal(st.avgMs, 667); assert.equal(st.t, 3);
// runs on an approximate or learn-only build never reach the board
const mkA = (t: number) => H.buildRecord({ spec: 's', mode: 'practice', focus: '', finished: true, catOf: () => 'c', now: t, approx: true,
  log: Array.from({ length: 10 }, (_, i) => ({ right: 'a', rule: 'r', pick: 'a', ok: true, ms: 500 })) });
assert.equal(mkA(9).approx, true); assert.equal(mk(5, 1).approx, undefined);
assert.equal(B.statOf([mkA(4), mkA(5)]), null, 'only approximate runs: nothing to share');
assert.deepEqual(B.statOf([mk(5, 1), mkA(2)]), B.statOf([mk(5, 1)]), 'an approximate run changes nothing on the board');
// the shared stat carries only numbers: no timeline, mistakes or text
assert.ok(Object.values(st).every(v => typeof v === 'number'));

const e1 = B.withStat(null, 's.practice', st, 100);
const e2 = B.withStat(e1, 's.combat', { ...st, recent: 0.5 }, 200);
assert.deepEqual(Object.keys(e2.s).sort(), ['s.combat', 's.practice']); assert.equal(e2.t, 200);
assert.deepEqual(Object.keys(B.withStat({ junk: 1 }, 'k', st).s), ['k'], 'foreign data is dropped');

const P = (recent: number, answers: number) => ({ ...st, recent, answers });
const docs = [
  { id: 'a', data: B.withStat(null, 'k', P(0.8, 40)) }, { id: 'b', data: B.withStat(null, 'k', P(0.9, 30)) },
  { id: 'c', data: B.withStat(null, 'k', P(1, 5)) }, { id: 'd', data: B.withStat(null, 'other', P(1, 99)) },
  { id: 'e', data: { v: 1, s: { k: { recent: 7 } } } }, { id: 'f', data: 'nope' }, { id: 'g', data: B.withStat(null, 'k', P(0.9, 50)) },
];
const r = B.rank(docs, 'k');
assert.deepEqual(r.ranked.map(x => x.id), ['g', 'b', 'a'], 'by recent accuracy, ties by answers');
assert.deepEqual(r.warming.map(x => x.id), ['c'], 'under the minimum answers is listed apart');

assert.equal(B.optedIn(), false, 'sharing is off until chosen');
B.setOptIn(true); assert.equal(B.optedIn(), true); B.setOptIn(false); assert.equal(B.optedIn(), false);
console.log('leaderboard tests passed');
