// Reads feedback codes (`RT1:...`) and prints them readably. Not part of the page, so it costs no page size.
//
//   npm run feedback -- notes.txt              codes in a saved file (a Discord paste, a downloaded feedback file, anything)
//   npm run feedback -- a.txt b.txt            several files
//   pbpaste | npm run feedback                 or paste on stdin (Windows: Get-Clipboard | npm run feedback)
//   npm run feedback -- --json notes.txt       machine-readable output
//
// Any text works: codes are found anywhere in it, line breaks a chat app added are tolerated, and the same code
// pasted twice is shown once. A dump of the page's `feedback/*` documents (from the "Post to Jeff" route) works the same,
// because each post carries the same code. Codes that fail their checksum are listed as damaged, never dropped silently.
import fs from 'node:fs';
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const { decodeBundle, PREFIX } = await import('../../src/core/feedback.ts');


const args = process.argv.slice(2), json = args.includes('--json');
const files = args.filter(a => !a.startsWith('--'));
const text = files.length ? files.map(p => fs.readFileSync(p, "utf8")).join('\n') : fs.readFileSync(0, 'utf8');

// split at each prefix: a code runs until the next one
const starts: number[] = []; for (let i = text.indexOf(PREFIX); i >= 0; i = text.indexOf(PREFIX, i + 1)) starts.push(i);
const seen = new Set<string>(), found: Array<{ bundle: any; when?: number }> = []; let damaged = 0;
for (let k = 0; k < starts.length; k++) {
  // quotes, brackets and commas never occur in a code: cut there, so a JSON dump of the page's posts reads too
  const chunk = text.slice(starts[k], starts[k + 1] ?? text.length).split(/["'\\\]\[{},<>]/)[0];
  const b = await decodeBundle(chunk);
  if (!b) { damaged++; continue; }
  const key = JSON.stringify(b); if (seen.has(key)) continue; seen.add(key);
  const t = /"t":(\d{12,})\D{0,12}$/.exec(text.slice(Math.max(0, starts[k] - 40), starts[k])); // page post: {"t":..., "code":"RT1:..
  found.push({ bundle: b, when: t ? +t[1] : undefined });
}

if (json) { console.log(JSON.stringify({ notes: found, damaged }, null, 2)); process.exit(0); }
if (!found.length) console.log(starts.length ? 'No readable codes.' : 'No feedback codes (RT1:...) found.');
const label: Record<string, string> = { bug: 'BUG', confusing: 'CONFUSING', idea: 'IDEA', nice: 'NICE' };
found.forEach(({ bundle: b, when }, i) => {
  const x = b.x;
  console.log(`\n#${i + 1}  [${label[b.c]}]  from ${b.n || '(no nickname)'}${when ? '  ' + new Date(when).toISOString().slice(0, 16).replace('T', ' ') + ' UTC' : ''}`);
  console.log(`    build ${x.b || '?'} · ${x.s || '?'} · ${x.d || '?'} · ${x.z || '?'} · tab ${x.t || '?'}`);
  console.log(b.m.split('\n').map((l: string) => '    ' + l).join('\n') || '    (no text)');
  if (b.p) {
    const by = new Map<string, { n: number; ok: number; sessions: number }>();
    for (const r of b.p) { const s = by.get(`${r.spec}/${r.mode}`) ?? { n: 0, ok: 0, sessions: 0 }; s.n += r.n; s.ok += r.ok; s.sessions++; by.set(`${r.spec}/${r.mode}`, s); }
    console.log(`    progress attached: ${b.p.length} sessions`);
    for (const [k, s] of by) console.log(`      ${k}: ${s.sessions} sessions, ${s.n} answers, ${s.n ? Math.round(100 * s.ok / s.n) : 0}% right`);
  }
});
if (damaged) console.log(`\n${damaged} code(s) were damaged or cut off (checksum failed). Ask the sender to paste again, or send it as a file.`);
console.log(`\n${found.length} note(s).`);
