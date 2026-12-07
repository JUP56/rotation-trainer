import { lsGet, lsSet } from './storage';
import { summarize, type RunRecord } from './history';

/**
 * Friends leaderboard: the pure part (what is shared, how it is ranked, the opt-in flag).
 * The database calls live in `engine/reviewPanel.ts`, so this file runs in plain node for tests.
 *
 * Private by design: sharing is off until the player turns it on; a shared entry holds only
 * totals per spec and mode (no keypresses, no timelines, no free text) and is keyed by an opaque
 * account id. Names are looked up when drawn and never stored.
 */
export const BOARD_VERSION = 1;
/** Answers needed in one spec and mode before a player is ranked (a lucky 3-for-3 is not a score). */
export const MIN_ANSWERS = 20;
/** Sessions that count toward the ranked accuracy, newest first. */
export const RECENT_SESSIONS = 5;

/** Totals for one spec in one mode. Accuracy values are 0..1. */
export interface Stat {
  sessions: number;
  answers: number;
  /** Accuracy over the newest RECENT_SESSIONS sessions: what the board ranks by. */
  recent: number;
  /** Accuracy over every kept session. */
  acc: number;
  /** Longest streak of correct answers. */
  best: number;
  /** Average answer time in ms. */
  avgMs: number;
  /** When the last session ended (ms since epoch). */
  t: number;
}

/** A player's shared document: stats keyed by `<spec>.<mode>`. */
export interface BoardEntry { v: typeof BOARD_VERSION; t: number; s: Record<string, Stat> }

export const statKey = (spec: string, mode: string) => `${spec}.${mode}`;

const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** The shared totals for one spec and mode, or null with no answers. */
export function statOf(all: readonly RunRecord[]): Stat | null {
  const list = all.filter(r => !r.approx); // runs on approximate or learn-only builds stay off the board
  const sum = summarize(list, RECENT_SESSIONS);
  if (!sum.answers) return null;
  const n = list.reduce((a, r) => a + r.n, 0);
  return {
    sessions: sum.sessions, answers: sum.answers,
    recent: r3(sum.recent ?? sum.accuracy ?? 0), acc: r3(sum.accuracy ?? 0), best: sum.bestStreak,
    avgMs: Math.round(list.reduce((a, r) => a + r.avgMs * r.n, 0) / n),
    t: list.reduce((a, r) => Math.max(a, r.t), 0),
  };
}

/** Puts one spec-and-mode stat into a player's entry (a copy; the old entry may be null or foreign). */
export function withStat(old: unknown, key: string, stat: Stat, now = Date.now()): BoardEntry {
  const s: Record<string, Stat> = {};
  const prev = isEntry(old) ? old.s : {};
  for (const [k, v] of Object.entries(prev)) if (isStat(v)) s[k] = v;
  s[key] = stat;
  return { v: BOARD_VERSION, t: now, s };
}

const num = (x: unknown) => typeof x === 'number' && Number.isFinite(x);
export const isStat = (x: unknown): x is Stat => {
  const s = x as Stat;
  return !!s && typeof s === 'object' && num(s.sessions) && num(s.answers) && num(s.recent) && num(s.acc) && num(s.best) && num(s.avgMs) && num(s.t) &&
    s.recent >= 0 && s.recent <= 1 && s.acc >= 0 && s.acc <= 1;
};
export const isEntry = (x: unknown): x is BoardEntry => {
  const e = x as BoardEntry;
  return !!e && typeof e === 'object' && e.v === BOARD_VERSION && !!e.s && typeof e.s === 'object';
};

export interface Row { id: string; stat: Stat }

/** Ranks the players that have a stat for `key`: ranked ones first by recent accuracy (ties: more answers), then those still under MIN_ANSWERS. Foreign or bad data is skipped. */
export function rank(docs: ReadonlyArray<{ id: string; data: unknown }>, key: string): { ranked: Row[]; warming: Row[] } {
  const rows: Row[] = [];
  for (const d of docs) if (isEntry(d.data) && isStat(d.data.s[key])) rows.push({ id: d.id, stat: d.data.s[key] });
  const ranked = rows.filter(r => r.stat.answers >= MIN_ANSWERS).sort((a, b) => b.stat.recent - a.stat.recent || b.stat.answers - a.stat.answers);
  const warming = rows.filter(r => r.stat.answers < MIN_ANSWERS).sort((a, b) => b.stat.answers - a.stat.answers);
  return { ranked, warming };
}

const OPT = 'board.optin.v1';
export const optedIn = (): boolean => lsGet(OPT) === '1';
export const setOptIn = (on: boolean): boolean => lsSet(OPT, on ? '1' : '0');
