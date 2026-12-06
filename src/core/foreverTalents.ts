import { lsGet, lsSet } from './storage';

/**
 * WoW Forever talent builds (hybrid trees, level 60). No imports from the game, no network.
 *
 * The string every Forever planner and the sim's own presets share is the old Classic one: one group per tree
 * (in the spec's tree order), one digit per talent cell in reading order (row by row, left to right), with
 * trailing zeros trimmed and groups joined by "-": Arcane Mage "250205203100311531-35-03303". A planner link
 * (talentsforever.com/mage/60/<code>) works too: the code is its last path part. Anything after the last tree
 * ("-12" on talentsforever links) is ignored.
 *
 * A build answers the questions a rotation rule asks: `rank('Arcane Blast')`, `has('missile_barrage')`,
 * `points('Frost')`, or `matches({all:[{talent:'pyroblast'},{talent:'heating_up'}], none:[{talent:'improved_scorch',min:2}]})`.
 * Names compare without case, spaces or punctuation, so "Nature's Majesty", natures_majesty and naturesMajesty are one talent.
 */
/** A tree as the spec modules write it: cells are [name, rank in the trainer's build, max rank, ...]. */
export interface FTree { n: string; t: [string, number, number, ...unknown[]][][] }
export class ForeverError extends Error {}
export const FOREVER_POINTS = 51; // level 60: one point a level from 10

const key = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export interface ForeverBuild {
  /** The normalized string, or '' for the trainer's own build. */
  code: string;
  imported: boolean;
  /** Ranks per tree, one entry per cell in reading order. */
  ranks: number[][];
  warnings: string[];
  rank(talent: string): number;
  has(talent: string, min?: number): boolean;
  /** Points spent in a tree (by name, e.g. 'Frost'). */
  points(tree: string): number;
  matches(cond: any): boolean;
}

function make(trees: FTree[], ranks: number[][], code: string, imported: boolean, warnings: string[]): ForeverBuild {
  const by = new Map<string, number>(), pts = new Map<string, number>();
  trees.forEach((T, ti) => {
    pts.set(key(T.n), ranks[ti].reduce((a, b) => a + b, 0));
    T.t.flat().forEach((c, i) => by.set(key(c[0]), ranks[ti][i]));
  });
  const rank = (t: string) => by.get(key(t)) ?? 0;
  const points = (t: string) => pts.get(key(t)) ?? 0;
  const matches = (c: any): boolean => {
    if (c === 'otherwise') return true;
    if (c.talent != null) return rank(c.talent) >= (c.min ?? 1);
    const ok = (l: any[]) => l.map(matches);
    return Object.keys(c).every(k =>
      k === 'all' ? ok(c.all).every(Boolean) : k === 'any' ? ok(c.any).some(Boolean) : k === 'none' ? !ok(c.none).some(Boolean)
      : k.endsWith('PointsMin') ? points(k.slice(0, -9)) >= c[k] : true);
  };
  return { code, imported, ranks, warnings, rank, has: (t, m = 1) => rank(t) >= m, points, matches };
}

/** The spec's own build (the ranks written in its tree data). */
export const trainerForeverBuild = (trees: FTree[]) => make(trees, trees.map(T => T.t.flat().map(c => c[1])), '', false, []);

/** Read a Forever talent string or planner link for these trees. Throws ForeverError with a message to show. */
export function parseForeverBuild(raw: string, trees: FTree[]): ForeverBuild {
  let s = raw.trim().replace(/[?#].*$/, '');
  if (!s) throw new ForeverError('Paste a talent string first.');
  if (s.includes('/')) s = s.replace(/\/+$/, '').split('/').pop()!;
  if (!/^[0-9-]+$/.test(s)) throw new ForeverError('That doesn\'t look like a Forever talent string. It is digits and dashes, like 250205203100311531-35-03303.');
  const groups = s.split('-');
  const ranks = trees.map((T, ti) => {
    const cells = T.t.flat(), g = groups[ti] ?? '';
    if (g.length > cells.length) throw new ForeverError(`${T.n} has ${cells.length} talents but the string gives ${g.length} for it. Is it for another class or spec?`);
    return cells.map((c, i) => {
      const r = +(g[i] ?? 0);
      if (r > c[2]) throw new ForeverError(`${c[0]} can have at most ${c[2]} ranks, but the string says ${r}. Is it for another class or spec?`);
      return r;
    });
  });
  const total = ranks.flat().reduce((a, b) => a + b, 0), warnings: string[] = [];
  if (total > FOREVER_POINTS) throw new ForeverError(`That build spends ${total} points; a level 60 character has ${FOREVER_POINTS}.`);
  trees.forEach((T, ti) => {
    let before = 0, at = 0;
    T.t.forEach((row, ri) => {
      const spent = ranks[ti].slice(at, at + row.length).reduce((x, y) => x + y, 0);
      at += row.length;
      if (spent && before < 5 * ri) warnings.push(`${T.n} spends points in tier ${ri + 1} without ${5 * ri} points above it.`);
      before += spent;
    });
  });
  return make(trees, ranks, groups.slice(0, trees.length).join('-'), true, warnings);
}

const storeKey = (k: string) => 'ftal.' + k;
export interface SavedForever { code: string; label?: string }
export const readSavedForever = (k: string): SavedForever | null => {
  const raw = lsGet(storeKey(k));
  try { const v = raw && JSON.parse(raw); return v && typeof v.code === 'string' ? v : null; } catch { return null; }
};
export function writeSavedForever(k: string, s: SavedForever | null): void {
  if (s) lsSet(storeKey(k), JSON.stringify(s));
  else try { localStorage.removeItem(storeKey(k)); } catch { /* storage blocked */ }
}

/** The build in force for a spec: the saved import if there is one (and it still reads), else the trainer's own. */
export function loadForeverBuild(k: string, trees: FTree[]): ForeverBuild {
  const saved = readSavedForever(k);
  if (saved) try { return parseForeverBuild(saved.code, trees); } catch { /* the tree data changed: fall back */ }
  return trainerForeverBuild(trees);
}
