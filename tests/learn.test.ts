// Checks on the Learn page content (run by `npm test`): every spec has a learn.ts, text stays short and
// plain, names are unique and cross-references resolve, and retail `needs` lists name real talents.
import fs from 'node:fs';
import { LEARN_LIMITS } from '../src/engine/learnTypes.ts';
import { GLOSSARY } from '../src/engine/learnGlossary.ts';
import type { LearnContent } from '../src/engine/learnTypes.ts';

const specsDir = new URL('../src/specs/', import.meta.url);
const folders = fs.readdirSync(specsDir).filter(d => fs.existsSync(new URL(`${d}/spec.ts`, specsDir)));
const knownUrls = [...folders.flatMap(d => fs.readdirSync(new URL(`${d}/`, specsDir)).filter(f => /\.(ts|html)$/.test(f) && f !== 'learn.ts').map(f => fs.readFileSync(new URL(`${d}/${f}`, specsDir), 'utf8'))),
  fs.readFileSync(new URL('../scripts/simc/README.md', import.meta.url), 'utf8')];
let fails = 0;
const ok = (c: boolean, m: string) => { if (!c) { fails++; console.error('FAIL', m); } };

const ROLES = ['builder', 'spender', 'filler', 'cooldown', 'defensive', 'interrupt', 'utility', 'movement', 'upkeep'];
const KINDS = ['proc', 'passive', 'buff', 'debuff', 'resource'];

for (const folder of folders) {
  const file = new URL(`${folder}/learn.ts`, specsDir);
  if (!fs.existsSync(file)) { ok(false, `${folder} has no learn.ts`); continue; }
  const L: LearnContent = (await import(file.href)).learn;
  const at = (s: string) => `${folder}: ${s}`;
  const specSrc = fs.readFileSync(new URL(`${folder}/spec.ts`, specsDir), 'utf8');

  ok(L.spec === folder, at(`spec field is "${L.spec}"`));
  ok(L.game === (folder.startsWith('retail') ? 'retail' : 'forever'), at('game field matches the folder'));
  ok(L.pitch.length > 0 && L.pitch.length <= LEARN_LIMITS.pitch, at(`pitch length ${L.pitch.length}`));
  ok(L.basics.length >= 3 && L.basics.length <= 5, at('3 to 5 basics'));
  L.basics.forEach(b => ok(b.length <= LEARN_LIMITS.basic, at(`basic too long: ${b}`)));

  // talent names: retail specs can be checked against the embedded tree
  let talentNames: Set<string> | null = null;
  const tj = new URL(`${folder}/talents.json`, specsDir);
  if (fs.existsSync(tj)) {
    talentNames = new Set();
    for (const n of JSON.parse(fs.readFileSync(tj, 'utf8')).nodes) for (const x of (n[6] ?? [])) talentNames.add(x);
  }
  const checkNeeds = (where: string, needs?: string[]) => {
    if (!needs) return;
    ok(needs.length > 0, at(`${where}: empty needs`));
    if (talentNames) for (const t of needs) ok(talentNames.has(t), at(`${where}: "${t}" is not a talent of this spec`));
  };

  const names = new Set<string>();
  const entry = (kind: string, e: { name: string; short: string; more?: string; needs?: string[] }) => {
    ok(!names.has(e.name), at(`duplicate name "${e.name}"`));
    names.add(e.name);
    ok(e.short.length > 0 && e.short.length <= LEARN_LIMITS.short, at(`${kind} "${e.name}" short is ${e.short.length} chars`));
    if (e.more !== undefined) ok(e.more.length <= LEARN_LIMITS.more, at(`${kind} "${e.name}" more is ${e.more.length} chars`));
    checkNeeds(`${kind} "${e.name}"`, e.needs);
  };
  L.resources.forEach(e => entry('resource', e));
  L.spells.forEach(s => {
    entry('spell', s);
    ok(ROLES.includes(s.role), at(`spell "${s.name}" has role ${s.role}`));
    if (s.key) ok(new RegExp(`\\b${s.key}:\\s*\\{\\s*n:`).test(specSrc), at(`spell "${s.name}": key ${s.key} is not in the spec's SP`));
  });
  L.auras.forEach(a => { entry('aura', a); ok(KINDS.includes(a.kind), at(`aura "${a.name}" has kind ${a.kind}`)); });
  ok(L.spells.length >= 6, at('at least 6 spells'));

  L.interactions.forEach(i => {
    ok(i.short.length <= LEARN_LIMITS.short, at(`interaction "${i.title}" short too long`));
    if (i.more) ok(i.more.length <= LEARN_LIMITS.more, at(`interaction "${i.title}" more too long`));
    ok(i.involves.length >= 2, at(`interaction "${i.title}" involves fewer than 2 things`));
    for (const n of i.involves) ok(names.has(n), at(`interaction "${i.title}" involves unknown "${n}"`));
    checkNeeds(`interaction "${i.title}"`, i.needs);
  });

  ok(L.rotation.idea.length > 0 && L.rotation.idea.length <= LEARN_LIMITS.more, at('rotation idea length'));
  ok(L.rotation.blocks.length >= 2, at('at least 2 rotation blocks'));
  for (const b of L.rotation.blocks) {
    ok(b.steps.length > 0, at(`block "${b.title}" is empty`));
    for (const s of b.steps) {
      for (const f of ['when', 'press', 'why'] as const) ok(s[f].length > 0 && s[f].length <= LEARN_LIMITS.step, at(`step "${s.when}" ${f} is ${s[f].length} chars`));
      if (s.key) ok(new RegExp(`\\b${s.key}:\\s*\\{\\s*n:`).test(specSrc), at(`step "${s.when}": key ${s.key} is not in the spec's SP`));
      checkNeeds(`step "${s.when}"`, s.needs);
    }
  }
  ok(L.whys.length >= 3, at('at least 3 whys'));
  L.whys.forEach(w => { ok(w.text.length <= LEARN_LIMITS.why, at(`why "${w.title}" is ${w.text.length} chars`)); checkNeeds(`why "${w.title}"`, w.needs); });
  L.terms?.forEach(t => ok(t.meaning.length <= LEARN_LIMITS.more, at(`term "${t.term}" too long`)));
  ok(L.sources.length >= 2, at('at least 2 sources'));
  L.sources.forEach(s => {
    ok(!s.url || /^https:\/\//.test(s.url), at(`source "${s.name}" url`));
    // links must come from somewhere already in the repo (spec Sources lists, docs): no invented URLs
    if (s.url && !s.url.startsWith('https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/')) ok(knownUrls.some(t => t.includes(s.url!)), at(`source URL not found elsewhere in the repo: ${s.url}`));
  });
  ok(L.talentAssumption.length > 0, at('talentAssumption'));

  // no markup or key-like strings anywhere: the page renders this as text
  const all = JSON.stringify(L);
  ok(!/<\/?[a-z][^>]*>/i.test(all), at('contains HTML'));
  ok(!/api[_-]?key|\bsecret\b|token=/i.test(all), at('looks like it contains a credential'));
}
// every spec folder must have content (a new spec cannot skip the Learn page)
ok(folders.length >= 9, `expected at least 9 spec folders, found ${folders.length}`);
GLOSSARY.forEach(g => ok(g.meaning.length <= LEARN_LIMITS.more, `glossary "${g.term}" too long`));
if (fails) { console.error(`${fails} learn content check(s) failed`); process.exit(1); }
console.log(`learn content ok: ${folders.length} specs`);
