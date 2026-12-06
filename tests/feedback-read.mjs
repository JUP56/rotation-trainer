// The feedback reader script (scripts/feedback/read.ts): finds codes in pasted chat text and in a JSON dump of page posts.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
const mk = `
const mem = new Map(); globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent('export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith(".")) return n(s + ".ts", c); throw e; } }'));
const F = await import('./src/core/feedback.ts');
const ctx = { b: 'v1', s: 'arM', d: 'practice', z: 'phone', t: 'practice' };
for (const [c, n, m] of [['bug', 'Dana', 'Blast greyed out'], ['idea', 'Sam', 'Add a timer']]) console.log((await F.fitNote(F.makeBundle({ category: c, nick: n, note: m, ctx }))).code);`;
const [a, b] = execFileSync('node', ['--input-type=module', '-e', mk], { encoding: 'utf8' }).trim().split('\n');
const input = `hey, here: ${a} thx\n[{"t":1796529223000,"code":"${b}"}]\n${a}\nRT1:abc1234:zzzz\n`;
const out = execFileSync('node', ['scripts/feedback/read.ts'], { input, encoding: 'utf8' });
assert.match(out, /\[BUG\]\s+from Dana/); assert.match(out, /\[IDEA\]\s+from Sam\s+2026-12-06/);
assert.match(out, /1 code\(s\) were damaged/); assert.match(out, /2 note\(s\)/); // duplicate shown once
assert.match(execFileSync('node', ['scripts/feedback/read.ts'], { input: 'nothing', encoding: 'utf8' }), /No feedback codes/);
console.log('feedback reader ok');
