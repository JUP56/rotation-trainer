import { lsGet, lsSet } from './storage';

/**
 * Saved progress: one record per practice session, kept on this device only.
 *
 * Shape (version 1) is meant to feed three later features without a migration:
 *  - accuracy history (the summary fields: `n`, `ok`, `hinted`, `slow`, `avgMs`, `best`, `cats`),
 *  - run review (the `timeline`: what was pressed versus what the rotation wanted, state by state),
 *  - top mistakes (`mistakes`, folded per rule, and `rule` on every timeline entry),
 *  - opt-in sharing / leaderboard (`exportRecords` gives plain JSON with no free text and no
 *    player identity; nothing here is ever sent anywhere).
 *
 * Stored per spec and mode, so Practice and Combat sim never mix: `hist.v1.<spec>.<mode>`.
 * Every record carries its own spec and mode, so exports from several keys can be merged.
 * Quota is small, so the list is capped (`MAX_RECORDS`) and only the newest `KEEP_TIMELINES`
 * records keep their timeline; older ones keep just the summary.
 */
export const HISTORY_VERSION = 1;
export const MAX_RECORDS = 200;
export const KEEP_TIMELINES = 20;

/** One answered state: what the player pressed and what the rotation wanted. `pick` is '' when time ran out. */
export interface TimelineEntry {
  pick: string;
  right: string;
  rule: string;
  ok: boolean;
  /** Hints used on this state. */
  hints: number;
  /** Milliseconds from the state appearing to the answer. */
  ms: number;
}

export interface CategoryScore { n: number; ok: number; hinted: number }

/** A mistake pattern: the rotation wanted `right` by `rule`, the player pressed `pick`, `count` times. */
export interface Mistake { rule: string; right: string; pick: string; count: number }

export interface RunRecord {
  v: typeof HISTORY_VERSION;
  /** Unique id: start time plus a counter. */
  id: string;
  /** When the session ended (ms since epoch). */
  t: number;
  spec: string;
  mode: 'practice' | 'combat';
  /** Training focus the session used (spec-defined id). */
  focus: string;
  /** False when the session was restarted before its last state. */
  finished: boolean;
  n: number;
  ok: number;
  hinted: number;
  slow: number;
  avgMs: number;
  /** Longest run of correct answers in the session. */
  best: number;
  cats: Record<string, CategoryScore>;
  mistakes: Mistake[];
  /** Absent on older records, see KEEP_TIMELINES. */
  timeline?: TimelineEntry[];
  /** True when the run used a build that is not verified (see core/foreverGate.ts): kept off the Friends board. */
  approx?: true;
}

/** A raw session log entry as the engine keeps it (extra fields such as the state are ignored). */
export interface LogEntry { right: string; rule: string; pick: string | null; ok: boolean; hints?: number; ms: number }

export interface RunInput {
  spec: string;
  mode: 'practice' | 'combat';
  focus: string;
  finished: boolean;
  log: readonly LogEntry[];
  /** Maps a rule id to its category id (the spec's `catOf`). */
  catOf: (rule: string) => string | undefined;
  now?: number;
  approx?: boolean;
}

const key = (spec: string, mode: string) => `hist.v1.${spec}.${mode}`;
let counter = 0;

/** Turns a finished (or abandoned) session log into a record. Pure: touches no storage. */
export function buildRecord(inp: RunInput): RunRecord {
  const L = inp.log, t = inp.now ?? Date.now();
  const cats: Record<string, CategoryScore> = {};
  const folded = new Map<string, Mistake>();
  let best = 0, run = 0;
  for (const x of L) {
    const c = inp.catOf(x.rule) ?? 'other';
    const s = cats[c] ??= { n: 0, ok: 0, hinted: 0 };
    s.n++;
    if (x.ok && !x.hints) s.ok++;
    else if (x.ok) s.hinted++;
    run = x.ok ? run + 1 : 0;
    if (run > best) best = run;
    if (!x.ok) {
      const k = `${x.rule}|${x.right}|${x.pick ?? ''}`;
      const m = folded.get(k);
      if (m) m.count++; else folded.set(k, { rule: x.rule, right: x.right, pick: x.pick ?? '', count: 1 });
    }
  }
  return {
    v: HISTORY_VERSION, id: `${t.toString(36)}-${(counter++).toString(36)}`, t,
    spec: inp.spec, mode: inp.mode, focus: inp.focus, finished: inp.finished,
    n: L.length, ok: L.filter(x => x.ok).length,
    hinted: L.filter(x => x.hints).length, slow: L.filter(x => !x.pick).length,
    avgMs: L.length ? Math.round(L.reduce((a, x) => a + x.ms, 0) / L.length) : 0,
    best, cats,
    mistakes: [...folded.values()].sort((a, b) => b.count - a.count),
    timeline: L.map(x => ({ pick: x.pick ?? '', right: x.right, rule: x.rule, ok: x.ok, hints: x.hints ?? 0, ms: x.ms })),
    ...(inp.approx ? { approx: true as const } : {}),
  };
}

export const isRecord = (r: unknown): r is RunRecord =>
  !!r && typeof r === 'object' && (r as RunRecord).v === HISTORY_VERSION &&
  typeof (r as RunRecord).id === 'string' && typeof (r as RunRecord).t === 'number' &&
  typeof (r as RunRecord).spec === 'string' && typeof (r as RunRecord).n === 'number' &&
  !!(r as RunRecord).cats && typeof (r as RunRecord).cats === 'object' &&
  Array.isArray((r as RunRecord).mistakes) && (r as RunRecord).mistakes.every(m => !!m && typeof m.rule === 'string' && typeof m.count === 'number');

/** Newest-last list for one spec and mode. Bad or foreign-version data is dropped, never thrown on. */
export function loadHistory(spec: string, mode: string): RunRecord[] {
  try {
    const raw = lsGet(key(spec, mode));
    const a: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(a) ? a.filter(isRecord) : [];
  } catch { return []; }
}

/** Applies the caps: newest MAX_RECORDS kept, timelines only on the newest KEEP_TIMELINES. */
export function trim(list: RunRecord[]): RunRecord[] {
  const out = list.slice(-MAX_RECORDS);
  const cut = out.length - KEEP_TIMELINES;
  return out.map((r, i) => {
    if (i >= cut || !r.timeline) return r;
    const { timeline: _t, ...rest } = r;
    return rest;
  });
}

/** Saves one record. Sessions with no answers are not worth keeping. If storage is full, drops timelines, then oldest records. */
export function recordRun(rec: RunRecord): boolean {
  if (!rec.n) return false;
  let list = trim([...loadHistory(rec.spec, rec.mode).filter(r => r.id !== rec.id), rec]);
  for (let step = 0; step <= 4; step++) {
    if (lsSet(key(rec.spec, rec.mode), JSON.stringify(list))) return true;
    list = step === 0
      ? list.map((r, i) => (i === list.length - 1 ? r : { ...r, timeline: undefined }))
      : list.slice(Math.ceil(list.length / 2));
  }
  return false;
}

/** Every saved session for every spec and mode on this device, oldest first (for a full backup). */
export function loadAllHistory(): RunRecord[] {
  const out: RunRecord[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const m = localStorage.key(i)?.match(/^hist\.v1\.(.+)\.(practice|combat)$/);
      if (m) out.push(...loadHistory(m[1], m[2]));
    }
  } catch { /* storage blocked */ }
  return out.sort((a, b) => a.t - b.t);
}

export function clearHistory(spec: string, mode: string): void { lsSet(key(spec, mode), '[]'); }

export interface Summary {
  sessions: number;
  answers: number;
  /** Fraction right (0..1) over every answer, null with no data. */
  accuracy: number | null;
  /** Fraction right in the newest `window` sessions versus the `window` before them. */
  recent: number | null;
  previous: number | null;
  bestStreak: number;
  cats: Record<string, CategoryScore>;
  topMistakes: Mistake[];
}

const frac = (rs: RunRecord[]) => {
  const n = rs.reduce((a, r) => a + r.n, 0);
  return n ? rs.reduce((a, r) => a + r.ok, 0) / n : null;
};

/** Accuracy trend, per-category totals and the most repeated mistakes over a history. */
export function summarize(list: readonly RunRecord[], window = 5, topN = 5): Summary {
  const cats: Record<string, CategoryScore> = {};
  const folded = new Map<string, Mistake>();
  for (const r of list) {
    for (const [c, s] of Object.entries(r.cats)) {
      const t = cats[c] ??= { n: 0, ok: 0, hinted: 0 };
      t.n += s.n; t.ok += s.ok; t.hinted += s.hinted;
    }
    for (const m of r.mistakes) {
      const k = `${m.rule}|${m.right}|${m.pick}`, f = folded.get(k);
      if (f) f.count += m.count; else folded.set(k, { ...m });
    }
  }
  return {
    sessions: list.length,
    answers: list.reduce((a, r) => a + r.n, 0),
    accuracy: frac([...list]),
    recent: frac(list.slice(-window)),
    previous: list.length > window ? frac(list.slice(-2 * window, -window)) : null,
    bestStreak: list.reduce((a, r) => Math.max(a, r.best), 0),
    cats,
    topMistakes: [...folded.values()].sort((a, b) => b.count - a.count).slice(0, topN),
  };
}

/** Plain JSON for backup, moving to another device, or (later, opt-in) sharing. `withTimelines` false keeps it to summaries. */
export function exportRecords(list: readonly RunRecord[], withTimelines = true): string {
  return JSON.stringify({ kind: 'rotation-trainer-history', v: HISTORY_VERSION, records: list.map(r => (withTimelines ? r : { ...r, timeline: undefined })) });
}

/** Parses an export and merges it into storage by record id. Returns how many new records were added. */
export function importRecords(json: string): number {
  let data: { kind?: string; records?: unknown };
  try { data = JSON.parse(json); } catch { return 0; }
  if (data?.kind !== 'rotation-trainer-history' || !Array.isArray(data.records)) return 0;
  const groups = new Map<string, RunRecord[]>();
  for (const r of data.records) if (isRecord(r) && (r.mode === 'practice' || r.mode === 'combat')) {
    const k = key(r.spec, r.mode);
    (groups.get(k) ?? groups.set(k, []).get(k)!).push(r);
  }
  let added = 0;
  for (const rs of groups.values()) {
    const have = loadHistory(rs[0].spec, rs[0].mode), ids = new Set(have.map(r => r.id));
    const fresh = rs.filter(r => !ids.has(r.id));
    if (!fresh.length) continue;
    const merged = trim([...have, ...fresh].sort((a, b) => a.t - b.t));
    if (lsSet(key(rs[0].spec, rs[0].mode), JSON.stringify(merged))) added += fresh.length;
  }
  return added;
}
