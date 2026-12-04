// Saved-progress storage: record building, caps, trend summary, export/import. Run by `npm test`.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
// src modules import each other without extensions (the bundler resolves them); teach node the same.
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const H = await import('../src/core/history.ts');

const catOf = (r: string) => (r.startsWith('m') ? 'move' : 'core');
const log = [
  { right: 'a', rule: 'core1', pick: 'a', ok: true, ms: 800 },
  { right: 'a', rule: 'core1', pick: 'a', ok: true, hints: 1, ms: 1200 },
  { right: 'b', rule: 'core2', pick: 'a', ok: false, ms: 1000 },
  { right: 'b', rule: 'core2', pick: 'a', ok: false, ms: 1000 },
  { right: 'c', rule: 'move1', pick: null, ok: false, ms: 2000 },
  { right: 'a', rule: 'core1', pick: 'a', ok: true, ms: 600 },
];
const rec = H.buildRecord({ spec: 'arM', mode: 'practice', focus: 'all', finished: true, log, catOf, now: 1000 });
assert.equal(rec.n, 6); assert.equal(rec.ok, 3); assert.equal(rec.hinted, 1); assert.equal(rec.slow, 1);
assert.equal(rec.best, 2); assert.equal(rec.avgMs, 1100);
assert.deepEqual(rec.cats.core, { n: 5, ok: 2, hinted: 1 }); assert.deepEqual(rec.cats.move, { n: 1, ok: 0, hinted: 0 });
assert.deepEqual(rec.mistakes[0], { rule: 'core2', right: 'b', pick: 'a', count: 2 });
assert.equal(rec.timeline!.length, 6); assert.equal(rec.timeline![4].pick, '');

assert.equal(H.recordRun(H.buildRecord({ ...{ spec: 'x', mode: 'practice', focus: '', finished: true, catOf }, log: [] })), false, 'empty session is not saved');
assert.ok(H.recordRun(rec));
assert.ok(H.recordRun(rec)); assert.equal(H.loadHistory('arM', 'practice').length, 1, 'same id replaces');
assert.equal(H.loadHistory('arM', 'combat').length, 0, 'modes are separate');

// caps: 230 records -> 200 kept, timelines only on the newest 20
for (let i = 0; i < 230; i++) H.recordRun(H.buildRecord({ spec: 'arM', mode: 'practice', focus: '', finished: true, log, catOf, now: 2000 + i }));
const h = H.loadHistory('arM', 'practice');
assert.equal(h.length, H.MAX_RECORDS);
assert.equal(h.filter(r => r.timeline).length, H.KEEP_TIMELINES);
assert.ok(h[h.length - 1].timeline && !h[0].timeline);

// summary and trend
const mk = (ok: number, t: number) => H.buildRecord({ spec: 's', mode: 'combat', focus: '', finished: true, catOf, now: t, log: Array.from({ length: 10 }, (_, i) => ({ right: 'a', rule: 'core1', pick: i < ok ? 'a' : 'b', ok: i < ok, ms: 500 })) });
const sum = H.summarize([mk(5, 1), mk(5, 2), mk(9, 3), mk(9, 4)], 2);
assert.equal(sum.recent, 0.9); assert.equal(sum.previous, 0.5); assert.equal(sum.accuracy, 0.7);
assert.equal(sum.topMistakes[0].count, 12); assert.equal(H.summarize([]).accuracy, null);

// corrupt storage never throws; wrong-version records are dropped
mem.set('hist.v1.bad.practice', '{not json'); assert.deepEqual(H.loadHistory('bad', 'practice'), []);
mem.set('hist.v1.old.practice', JSON.stringify([{ v: 0, id: 'x' }])); assert.deepEqual(H.loadHistory('old', 'practice'), []);

// export / import round trip, merged by id, no duplicates
const out = H.exportRecords([mk(7, 50), mk(8, 60)], false);
assert.ok(!out.includes('"timeline":['));
assert.equal(H.importRecords(out), 2); assert.equal(H.importRecords(out), 0);
assert.equal(H.loadHistory('s', 'combat').length, 2);
mem.set('hist.v1.n.practice', '[]');
assert.equal(H.importRecords(JSON.stringify({ kind: 'rotation-trainer-history', records: [{ ...mk(1, 9), cats: null }] })), 0);
assert.equal(H.importRecords('nope'), 0); assert.equal(H.importRecords('{"kind":"other","records":[]}'), 0);
// full backup collects every spec and mode
assert.ok(H.loadAllHistory().length >= 2);
assert.deepEqual(H.loadAllHistory().map(r => r.t), [...H.loadAllHistory().map(r => r.t)].sort((a, b) => a - b));
console.log('history tests passed');
