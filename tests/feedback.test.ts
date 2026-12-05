// Feedback bundle: encode/decode, validation, size caps. Run by `npm test`.
import assert from 'node:assert/strict';
const mem = new Map<string, string>();
(globalThis as any).localStorage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k), key: (i: number) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const F = await import('../src/core/feedback.ts');
const H = await import('../src/core/history.ts');

const ctx = { b: 'v1.0.0', s: 'arM', d: 'practice', z: 'phone', t: 'practice' };
const b = F.makeBundle({ category: 'bug', nick: 'Dana', note: 'Arcane Blast is greyed out <b>too early</b>\nafter Touch', ctx });
const { code, cut } = (await F.fitNote(b));
assert.ok(code.startsWith('RT1:') && !cut && code.length < 400, 'short note, short code');
assert.deepEqual((await F.decodeBundle(code)), b, 'round trip');
assert.deepEqual((await F.decodeBundle(`here you go!\n${code}\nthanks`)), b, 'tolerates chat text around it');
assert.deepEqual((await F.decodeBundle(code.slice(0, 20) + '\n' + code.slice(20))), b, 'tolerates a line break');

// damage is caught
assert.equal((await F.decodeBundle(code.slice(0, -3))), null, 'cut code fails the checksum');
assert.equal((await F.decodeBundle(code.replace(/.$/, c => (c === 'A' ? 'B' : 'A')))), null);
assert.equal((await F.decodeBundle('nothing here')), null); assert.equal((await F.decodeBundle('RT1:')), null);
assert.equal((await F.decodeBundle('RT2:abcdef:xyz')), null);

// a note that is too long for one Discord message is cut to fit, and the UI is told
const rnd = (n: number, alpha: string) => Array.from({ length: n }, () => alpha[Math.floor(Math.random() * alpha.length)]).join('');
for (const alpha of ['abcdefghijklmnopqrstuvwxyz0123456789 ', '你好世界这是一个很长的反馈测试文字ぁあぃいぅうぇえぉお日本語한국어😀🎮'.repeat(1)]) {
  const big = F.makeBundle({ category: 'idea', nick: 'x', note: rnd(1500, alpha), ctx });
  const r = (await F.fitNote(big));
  assert.ok(r.code.length <= F.NOTE_CODE_MAX, 'fits: ' + r.code.length);
  assert.equal((await F.decodeBundle(r.code))!.m, r.bundle.m);
  assert.ok(r.bundle.m.length > 100, 'keeps a useful part of the note');
}
assert.equal(F.makeBundle({ category: 'bug', nick: '', note: 'a'.repeat(5000), ctx }).m.length, F.NOTE_MAX, 'form cap');
// the longest note that fits is never cut when it already fits
assert.equal((await F.fitNote(F.makeBundle({ category: 'bug', nick: '', note: 'ok', ctx }))).cut, false);

// untrusted input: whitelist, caps, wrong types
const v = F.validate({ v: 1, c: 'bug', n: 'n'.repeat(99), m: 'hi\u0000there', x: { b: 1, s: 'arM', evil: 'x', t: 't'.repeat(99) }, extra: 'drop me', p: 'nope' })!;
assert.equal(v.n.length, F.NICK_MAX); assert.equal(v.m, 'hithere'); assert.equal(v.x.b, ''); assert.equal(v.x.t.length, 16);
assert.ok(!('extra' in v) && !('evil' in v.x) && !('p' in v));
assert.equal(F.validate({ v: 1, c: 'weird' }), null); assert.equal(F.validate({ v: 2, c: 'bug' }), null);
assert.equal(F.validate(null), null); assert.equal(F.validate('x'), null);
assert.equal(F.makeBundle({ category: 'weird', nick: '', note: '', ctx }).c, 'idea');
// markup is kept as plain text (the page renders it with textContent)
assert.equal((await F.decodeBundle((await F.fitNote(F.makeBundle({ category: 'bug', nick: '<i>', note: '<script>x</script>', ctx }))).code))!.m, '<script>x</script>');

// a hostile code that inflates to far more than the cap is refused, not expanded
const { deflateRawSync } = await import('node:zlib');
const bomb = deflateRawSync(new Uint8Array(50_000_000)).toString('base64url');
const sum = (s: string) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); } return (h >>> 0).toString(36).padStart(7, '0'); };
assert.equal((await F.decodeBundle(`RT1:${sum(bomb)}:${bomb}`)), null);

// with progress: records survive, bad records are dropped, oldest are shed to fit
const catOf = () => 'core';
const mk = (i: number) => H.buildRecord({ spec: 'arM', mode: 'practice', focus: '', finished: true, catOf, now: 1000 + i, log: Array.from({ length: 12 }, (_, k) => ({ right: 'a' + k, rule: 'r' + k, pick: k % 3 ? 'a' + k : 'z', ok: k % 3 !== 0, ms: 400 + k * 37 + i })) });
const recs = Array.from({ length: 30 }, (_, i) => mk(i));
const wp = (await F.fitWithProgress(b, recs));
assert.equal(wp.kept, 30); assert.equal((await F.decodeBundle(wp.code))!.p!.length, 30);
assert.equal((await F.decodeBundle(wp.code))!.p![5].id, recs[5].id);
const small = (await F.fitWithProgress(b, recs, 1200));
assert.ok(small.code.length <= 1200 && small.kept < 30 && small.kept > 0, 'sheds oldest: ' + small.kept);
assert.equal((await F.decodeBundle(small.code))!.p!.at(-1)!.id, recs.at(-1)!.id, 'keeps the newest');
assert.deepEqual(F.validate({ ...b, p: [{ junk: 1 }, { ...recs[0], mode: 'x' }] })!.p, undefined);
assert.equal(F.sizeClass(390), 'phone'); assert.equal(F.sizeClass(1400), 'desktop');
console.log('feedback tests passed');
