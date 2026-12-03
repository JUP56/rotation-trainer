// Patch watch, retail half: reports changes to the SimulationCraft files our retail specs follow
// (their action priority lists and profiles) since the last check. Dev-time only.
//   node scripts/watch/simc-watch.mjs [--update]      (--update stores today's commit as the new baseline)
// Needs git and network access to github.com. Prints a plain report and exits 1 if anything changed.
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
const here = path.dirname(fileURLToPath(import.meta.url));
const stateFile = path.join(here, 'state.json');
const state = JSON.parse(fs.readFileSync(stateFile, 'utf8'));
const BRANCH = state.simc.branch;
const FILES = state.simc.files;
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'simc-watch-'));
const git = (...a) => execFileSync('git', a, { cwd: dir, encoding: 'utf8', maxBuffer: 1 << 26 });
git('init', '-q');
git('remote', 'add', 'origin', 'https://github.com/simulationcraft/simc.git');
git('fetch', '-q', '--depth=2000', '--filter=blob:none', 'origin', BRANCH);
const head = git('rev-parse', 'FETCH_HEAD').trim();
let report = '';
if (head === state.simc.commit) {
  console.log(`SimC ${BRANCH} unchanged since ${state.simc.checked} (${head.slice(0, 9)}).`);
  process.exit(0);
}
let reachable = true;
try { git('cat-file', '-e', state.simc.commit + '^{commit}'); } catch { reachable = false; }
for (const f of FILES) {
  let stat = '';
  if (reachable) {
    stat = git('log', '--format=%h %ad %s', '--date=short', `${state.simc.commit}..${head}`, '--', f).trim();
  }
  if (!reachable) {
    const now = git('rev-parse', `${head}:${f}`).trim();
    stat = state.simc.blobs?.[f] === now ? '' : '(changed; older history not fetched)';
  }
  if (stat) report += `\n${f}\n${stat.split('\n').slice(0, 15).map((l) => '  ' + l).join('\n')}\n`;
}
if (!report) console.log(`SimC ${BRANCH} moved (${state.simc.commit.slice(0, 9)} to ${head.slice(0, 9)}) but none of our ${FILES.length} files changed.`);
else console.log(`SimC ${BRANCH}: changes to files our specs follow, ${state.simc.commit.slice(0, 9)} to ${head.slice(0, 9)}:\n${report}`);
if (process.argv.includes('--update')) {
  state.simc.commit = head;
  state.simc.checked = new Date().toISOString().slice(0, 10);
  state.simc.blobs = Object.fromEntries(FILES.map((f) => [f, git('rev-parse', `${head}:${f}`).trim()]));
  fs.writeFileSync(stateFile, JSON.stringify(state, null, 2) + '\n');
  console.log('Baseline updated.');
}
process.exit(report ? 1 : 0);
