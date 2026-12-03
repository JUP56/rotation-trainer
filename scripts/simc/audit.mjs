// Checks the trainer's spell numbers (cooldowns, cast times, durations) against SimulationCraft's
// spell data. Dev-time only. Usage: SIMC=<binary> node scripts/simc/audit.mjs
// Exits 1 if a number differs and the check has no explanatory note. See audit.json.
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const SIMC = process.env.SIMC || 'simc';
const { checks } = JSON.parse(fs.readFileSync(path.join(here, 'audit.json'), 'utf8'));
const num = (s) => { const m = /([\d.]+)\s*seconds?/.exec(s || ''); return m ? +m[1] : null; };
const cache = {};
function read(id) {
  if (cache[id]) return cache[id];
  const out = execFileSync(SIMC, [`spell_query=spell.id=${id}`], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const f = {};
  for (const line of out.split('\n')) {
    const m = /^(Cast Time|Cooldown|Duration|Charges)\s*:\s*(.*)$/.exec(line);
    if (m && !(m[1] in f)) f[m[1]] = m[2];
  }
  return cache[id] = {
    cooldown: num(f.Cooldown),
    cast: num(f['Cast Time']),
    duration: num(f.Duration),
    charge_cd: f.Charges ? num(/\((.*) cooldown\)/.exec(f.Charges)?.[1]) : null,
  };
}
let bad = 0;
for (const c of checks) {
  const got = read(c.id)[c.field];
  const simc = c.simc ?? c.expect;
  const ok = got === simc;
  const explained = !ok ? false : c.simc !== undefined && c.simc !== c.expect;
  if (!ok) bad++;
  console.log(`${ok ? (explained ? 'note ' : 'ok   ') : 'DIFF '} ${c.spec.padEnd(4)} ${c.label.padEnd(36)} trainer ${String(c.expect).padStart(5)}  SimC ${String(got).padStart(5)}${c.note ? '  (' + c.note + ')' : ''}`);
}
console.log(bad ? `\n${bad} check(s) differ from SimC's data.` : '\nAll checks match SimC (notes are known, explained differences).');
process.exit(bad ? 1 : 0);
