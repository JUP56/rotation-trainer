/**
 * Retail talent strings: decode, level-trim and query. No imports, no network:
 * the node list for each spec is embedded at build time (scripts/talents/build.mjs).
 *
 * A loadout string is base64 bits (low bit first): version (8), spec id (16), a
 * 128-bit tree hash, then one record per node of the class's whole tree, sorted by
 * node id: taken (1); if taken: bought (1) (0 = granted free); if bought: partly
 * ranked (1) + rank (6); choice node (1) + entry (2).
 */

/** [id, type, max] for nodes of other specs; the spec's own nodes carry the rest. type: 0 single, 1 tiered, 2 choice, 3 hero selector. */
export type TalentNode = [id: number, type: number, max: number, tree?: number, row?: number, sub?: number, names?: string[], subs?: number[]];
export interface TalentData { simc: string; spec: number; class: number; heroes: Record<string, string>; nodes: TalentNode[] }
export interface Pick { rank: number; choice: number; bought: boolean }
export interface Build { spec: number; picks: Map<number, Pick>; hero: string | null; level: number | null }

export type TreeName = 'class' | 'spec' | 'hero';
const TREE: Record<number, TreeName> = { 1: 'class', 2: 'spec', 3: 'hero' };
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

export class TalentError extends Error {}

export function decodeLoadout(raw: string, data: TalentData): Build {
  const str = raw.replace(/\s+/g, '');
  if (!str) throw new TalentError('Paste a talent string first.');
  const bits: number[] = [];
  for (const c of str) {
    const v = B64.indexOf(c);
    if (v < 0) throw new TalentError('That doesn\'t look like a talent string (unexpected character "' + c + '").');
    for (let i = 0; i < 6; i++) bits.push((v >> i) & 1);
  }
  if (bits.length < 152) throw new TalentError('That talent string is too short.');
  let p = 0;
  const rd = (n: number) => { let v = 0; for (let i = 0; i < n; i++) v |= (bits[p++] || 0) << i; return v; };
  const ver = rd(8), spec = rd(16);
  if (ver !== 2) throw new TalentError('Unsupported talent string version ' + ver + '.');
  if (spec !== data.spec) throw new TalentError('That string is for a different specialization (id ' + spec + ').');
  p += 128;
  const picks = new Map<number, Pick>();
  let selected: number | null = null;
  for (const n of data.nodes) {
    if (!rd(1)) continue;
    const bought = rd(1);
    let rank = n[2], choice = 0;
    if (bought) {
      if (rd(1)) rank = rd(6);
      if (rd(1)) choice = rd(2);
    }
    if (n[3] === undefined) continue; // another spec's node: counted for alignment only
    if (n[3] === 4 && n[7]) selected = n[7][choice] ?? null;
    picks.set(n[0], { rank, choice, bought: !!bought });
  }
  if (p > bits.length + 6) throw new TalentError('That talent string is cut off.');
  // Hero tree: the selector node says which; otherwise the tree with most points (strings built by tools can tick several).
  let hero = selected;
  if (hero === null) {
    const cnt: Record<number, number> = {};
    for (const n of data.nodes) if (n[3] === 3 && picks.has(n[0])) cnt[n[5]!] = (cnt[n[5]!] || 0) + 1;
    const best = Object.entries(cnt).sort((a, b) => b[1] - a[1])[0];
    hero = best ? +best[0] : null;
  }
  for (const n of data.nodes) if (n[3] === 3 && n[5] !== hero) picks.delete(n[0]);
  return { spec, picks, hero: hero === null ? null : data.heroes[hero] ?? null, level: null };
}

/** Talent points a character has at a level, per tree. An approximation of Blizzard's schedule
 *  (class and spec points every other level from 10 and 11, hero points one a level from 71,
 *  the 10 extra Midnight points spread over 81 to 90). */
export function pointsAt(level: number): Record<TreeName, number> {
  const L = Math.max(1, Math.min(90, Math.floor(level)));
  const late = Math.max(0, L - 80);
  return {
    class: (L < 10 ? 0 : 1 + Math.min(30, Math.floor((L - 10) / 2))) + Math.ceil(late * 0.3),
    spec: (L < 10 ? 0 : Math.min(30, Math.floor((L - 9) / 2))) + Math.ceil(late * 0.4),
    hero: (L < 71 ? 0 : Math.min(10, L - 70)) + Math.ceil(late * 0.3)
  };
}

/** The build a character of this level could hold: bought nodes are kept in row order until the points run out. */
export function trimToLevel(b: Build, data: TalentData, level: number): Build {
  const budget = pointsAt(level);
  const left: Record<string, number> = { ...budget };
  const byRow = data.nodes.filter(n => n[3] && TREE[n[3]] && b.picks.get(n[0])?.bought)
    .sort((x, y) => (x[4]! - y[4]!) || (x[0] - y[0]));
  const picks = new Map<number, Pick>();
  const heroNodes = new Set(data.nodes.filter(n => n[3] === 3).map(n => n[0]));
  for (const [id, pk] of b.picks) if (!pk.bought && (budget.hero > 0 || !heroNodes.has(id))) picks.set(id, pk); // granted free (hero grants only once hero talents exist)
  for (const n of byRow) {
    const t = TREE[n[3]!], pk = b.picks.get(n[0])!;
    const take = Math.min(pk.rank, left[t]);
    if (take > 0) { left[t] -= take; picks.set(n[0], { ...pk, rank: take }); }
  }
  // the hero tree selector is free once hero points exist
  for (const n of data.nodes) if (n[3] === 4 && b.picks.has(n[0]) && budget.hero > 0) picks.set(n[0], b.picks.get(n[0])!);
  return { ...b, picks, level, hero: budget.hero > 0 ? b.hero : null };
}

export interface Known { name: string; rank: number; max: number; tree: TreeName; free: boolean; other?: string }
/** The talents a build holds, by name (the chosen entry of a choice node, other entry as `other`). */
export function knownTalents(b: Build, data: TalentData): Known[] {
  const out: Known[] = [];
  for (const n of data.nodes) {
    const pk = b.picks.get(n[0]);
    if (!pk || !n[6] || !n[3] || !TREE[n[3]]) continue;
    if (n[1] === 2) out.push({ name: n[6][pk.choice] ?? n[6][0], rank: 1, max: 1, tree: TREE[n[3]], free: !pk.bought, other: n[6].find((_, i) => i !== pk.choice) });
    else out.push({ name: n[6][0], rank: pk.rank, max: n[2], tree: TREE[n[3]], free: !pk.bought });
  }
  return out;
}

/** What a spec asks of the build: `has(name)` for a talent held, `rank(name)` for its rank. With no build, everything counts as held (the original page). */
export interface TalentSet {
  active: boolean;
  hero: string | null;
  level: number | null;
  has(name: string): boolean;
  rank(name: string): number;
}

export const ALL_TALENTS: TalentSet = { active: false, hero: null, level: null, has: () => true, rank: () => 1 };

export function talentSet(b: Build, data: TalentData): TalentSet {
  const m = new Map(knownTalents(b, data).map(k => [k.name, k.rank]));
  return { active: true, hero: b.hero, level: b.level, has: n => m.has(n), rank: n => m.get(n) ?? 0 };
}

/** The saved choice for a spec: a string and an optional level. */
export interface SavedBuild { code: string; level?: number; label?: string }

/** Decode a saved choice, trimmed to its level. Returns null for a bad string. */
export function applySaved(s: SavedBuild | null, data: TalentData): Build | null {
  if (!s || !s.code) return null;
  try {
    const b = decodeLoadout(s.code, data);
    return s.level && s.level < 90 ? trimToLevel(b, data, s.level) : b;
  } catch { return null; }
}
