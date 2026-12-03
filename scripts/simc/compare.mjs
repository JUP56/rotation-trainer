// Compares the trainer's recommendation shares with SimulationCraft's cast shares.
//   node scripts/simc/compare.mjs <specId> [--tol=8] [--fights=25] [--page=dist/index.html]
// Needs a simc binary and its source tree (profiles + action lists): SIMC=/path/to/simc/build/simc and
// SIMC_DIR=/path/to/simc checkout (see scripts/simc/README.md). Dev-time only: the page never calls simc.
// Prints, per scenario, each spell group's share of casts in SimC and in the trainer; exits 1 if a
// group differs by more than --tol percentage points, so a drift from the action list is visible.
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const spec = args.find(a => !a.startsWith('--'));
const opt = (k, d) => (args.find(a => a.startsWith(`--${k}=`)) || '').split('=')[1] || d;
const tol = +opt('tol', 8), fights = opt('fights', '25'), page = opt('page', 'dist/index.html');
const SIMC = process.env.SIMC || 'simc', DIR = process.env.SIMC_DIR;
if (!spec || !DIR) { console.error('usage: SIMC_DIR=<simc checkout> [SIMC=<binary>] node scripts/simc/compare.mjs <specId>'); process.exit(2); }
const all = JSON.parse(fs.readFileSync(path.join(here, 'specs.json'), 'utf8'));
let cfg = all[spec]; if (!cfg) { console.error('no entry for', spec, 'in specs.json'); process.exit(2); }
if (cfg.extends) cfg = { ...all[cfg.extends], ...cfg };
const trainer = JSON.parse(execFileSync('node', [path.join(here, 'measure.mjs'), page, spec, fights], { encoding: 'utf8', maxBuffer: 1 << 28 }));
let bad = 0;
// some profiles carry talent lines a given simc build may not know yet; run a copy without them
const profile = `/tmp/simc-${spec}.simc`;
const full = fs.readFileSync(path.join(DIR, cfg.profile), 'utf8');
const stripped = full.split('\n').filter(l => !l.startsWith('omnium_talents')).join('\n');
// keep the profile whole (it carries the hero talents); only fall back to the stripped copy if this simc build rejects it
fs.writeFileSync(profile, full);
try { execFileSync(SIMC, [profile, 'max_time=20', 'iterations=1'], { stdio: 'ignore' }); } catch { fs.writeFileSync(profile, stripped); }
console.log(`${cfg.name}  (SimC ${cfg.profile}; tolerance ${tol} points)`);
for (const [focus, sc] of Object.entries(cfg.scenarios)) {
  const json = `/tmp/simc-${spec}-${focus}.json`;
  execFileSync(SIMC, [profile, 'max_time=300', 'vary_combat_length=0.2', 'iterations=200', `desired_targets=${sc.targets}`, `fight_style=${sc.style}`, `json2=${json}`], { stdio: 'ignore' });
  const p = JSON.parse(fs.readFileSync(json, 'utf8')).sim.players[0];
  const sim = Object.fromEntries(p.stats.map(s => [s.name, s.num_executes?.mean || 0]));
  const tc = (sc.trainerTargets ? trainer.byTargets[sc.trainerTargets]?.counts : trainer.perFocus[focus]?.counts) || {};
  const rows = Object.entries(cfg.groups).map(([g, m]) => ({ g, s: m.simc.reduce((a, k) => a + (sim[k] || 0), 0), t: m.trainer.reduce((a, k) => a + (tc[k] || 0), 0) }));
  const nm = (cfg.notModelled || []).reduce((a, k) => a + (sim[k] || 0), 0);
  const sT = rows.reduce((a, r) => a + r.s, 0), tT = rows.reduce((a, r) => a + r.t, 0);
  console.log(`\n${focus}: ${sc.targets} target(s), ${sc.style}; SimC ${Math.round(p.collected_data.dps.mean)} dps`);
  for (const r of rows) {
    const a = 100 * r.s / sT, b = 100 * r.t / tT, d = b - a, flag = !(Math.abs(d) <= (sc.tol ?? tol)); // NaN (no trainer data) counts as a failure
    if (flag) bad++;
    console.log(`  ${r.g.padEnd(26)} SimC ${a.toFixed(0).padStart(3)}%  trainer ${b.toFixed(0).padStart(3)}%  ${d >= 0 ? '+' : ''}${d.toFixed(0)}${flag ? '  <-- differs' : ''}`);
  }
  if (nm) console.log(`  (not modelled, left out of both sides: ${cfg.notModelled.join(', ')} = ${(100 * nm / (sT + nm)).toFixed(0)}% of SimC casts)`);
}
if (cfg.note) console.log('\nNote:', cfg.note);
console.log(bad ? `\n${bad} group(s) outside tolerance.` : '\nAll groups within tolerance.');
process.exit(bad ? 1 : 0);
