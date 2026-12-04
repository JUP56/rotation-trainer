// Builds the talent tree data the page embeds (src/specs/<spec>/talents.json).
// Dev-time only: the page never contacts SimulationCraft or any game site.
//
//   (behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1)
//   node scripts/talents/build.mjs            download SimC's trait_data.inc and rebuild
//   node scripts/talents/build.mjs --file F   use a local copy of trait_data.inc
//
// A talent string lists, for every node of the class's whole talent tree (all
// specs, sorted by node id), whether it is taken, and with what rank or choice.
// To decode one the page needs that full node list, so each spec file carries it:
// nodes for the spec itself keep their names, other specs' nodes are placeholders.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '../..');
const URL = 'https://raw.githubusercontent.com/simulationcraft/simc/midnight/engine/dbc/generated/trait_data.inc';
// folder -> [class id, spec id]; hero trees by SimC sub-tree id (names from Blizzard's data)
const SPECS = {
  'retail-arcane': [8, 62],
  'retail-elemental': [7, 262],
  'retail-devourer': [12, 1480],
  'retail-demonology': [9, 266]
};
// Nodes Blizzard's tree has that SimC's data lacks, as placeholder node ids (found by decoding a
// real string against Talent Anvil's decoder; tests/talents.test.ts guards each spec).
const MISSING = { 'retail-devourer': [90913] };
const HEROES = { 39: 'Sunfury', 40: 'Spellslinger', 41: 'Frostfire', 55: 'Stormbringer', 56: 'Farseer', 54: 'Totemic', 124: 'Annihilator', 126: 'Void-Scarred', 34: 'Fel-Scarred', 35: 'Aldrachi Reaver', 57: 'Soul Harvester', 59: 'Diabolist' };

async function load() {
  const i = process.argv.indexOf('--file');
  if (i > 0) return fs.readFileSync(process.argv[i + 1], 'utf8');
  const r = await fetch(URL);
  if (!r.ok) throw new Error('download failed: ' + r.status);
  return r.text();
}

const text = await load();
const build = (text.match(/wow build ([\d.]+)/) || [])[1];
const rows = [];
for (const l of text.split('\n')) {
  const m = l.match(/^\s*\{\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*(\d+),\s*"(.*?)",\s*\{([^}]*)\},\s*\{([^}]*)\},\s*(\d+),\s*(\d+)\s*\}/);
  if (!m) continue;
  rows.push({
    tree: +m[1], cls: +m[2], node: +m[4], max: +m[5], req: +m[6], spell: +m[8], row: +m[11], sel: +m[13], name: m[14],
    specs: m[15].split(',').map(Number).filter(Boolean), sub: +m[17], type: +m[18]
  });
}

for (const [dir, [cls, spec]] of Object.entries(SPECS)) {
  const byNode = new Map();
  for (const r of rows.filter(r => r.cls === cls)) {
    if (!byNode.has(r.node)) byNode.set(r.node, []);
    byNode.get(r.node).push(r);
  }
  // the hero-tree selector node says which hero trees this spec can pick
  const heroIds = new Set(rows.filter(r => r.cls === cls && r.tree === 4 && r.specs.includes(spec)).map(r => r.sub));
  const nodes = [...byNode.entries()].sort((a, b) => a[0] - b[0]).map(([id, es]) => {
    es.sort((a, b) => a.sel - b.sel);
    const e0 = es[0], type = e0.type;
    const max = type === 1 ? es.reduce((a, e) => a + e.max, 0) : type === 0 ? e0.max : 1;
    // a node belongs to this spec when its entries list the spec, or list none (class nodes)
    const mine = es.every(e => !e.specs.length || e.specs.includes(spec)) || es.some(e => e.specs.includes(spec));
    const tree = e0.tree;
    if (tree === 3 && !heroIds.has(e0.sub)) return [id, type, max];
    if (tree === 4 && !es.some(e => e.specs.includes(spec))) return [id, type, max];
    if (tree !== 3 && tree !== 4 && !mine) return [id, type, max];
    return [id, type, max, tree, e0.row, e0.sub, es.map(e => e.name), es.map(e => e.sub)];
  });
  // keep only nodes the spec can use: spec-less placeholders stay (needed for bit alignment)
  for (const id of MISSING[dir] || []) nodes.push([id, 0, 1]);
  nodes.sort((a, b) => a[0] - b[0]);
  const heroes = Object.fromEntries([...heroIds].map(h => [h, HEROES[h] || 'Hero ' + h]));
  const out = { simc: build, spec, class: cls, heroes, nodes };
  fs.writeFileSync(path.join(ROOT, 'src/specs', dir, 'talents.json'), JSON.stringify(out));
  console.log(dir, nodes.length, 'nodes,', nodes.filter(n => n.length > 3).length, 'named, heroes', JSON.stringify(heroes));
}
