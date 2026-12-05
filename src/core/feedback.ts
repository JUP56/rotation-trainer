/**
 * Feedback bundle: a short note from a player (bug, confusing, idea, nice) with a little automatic
 * context and, only if the player ticks the box, their saved progress. Pure: no DOM, no network, runs in
 * plain node (tests/feedback.test.ts).
 *
 * One bundle shape, one text code. Every route (copy the code into Discord, post from the published page,
 * save as a file) carries the same `RT1:` code, so a single importer can read them all. The code is
 *   RT1:<checksum>:<base64url(deflate(JSON))>
 * Everything decoded is treated as untrusted: keys are whitelisted, strings are capped, and the result must
 * only ever be shown with textContent.
 */
import { isRecord, type RunRecord } from './history';

export const FEEDBACK_VERSION = 1;
export const PREFIX = 'RT1:';
export const CATEGORIES = ['bug', 'confusing', 'idea', 'nice'] as const;
export type Category = (typeof CATEGORIES)[number];
/** A note-only code stays under this, so it fits a Discord message (limit 2,000) with room to spare. */
export const NOTE_CODE_MAX = 1500;
/** Longest note and nickname the form accepts, in characters. A note-only code may cut the note shorter to fit NOTE_CODE_MAX. */
export const NOTE_MAX = 1000;
export const NICK_MAX = 24;
/** Hard caps on what a decoder will accept. */
export const CODE_MAX = 400_000;
const JSON_MAX = 2_000_000;
const RECORDS_MAX = 1000;

export interface Context {
  /** build id */ b: string;
  /** spec id */ s: string;
  /** mode: practice | combat */ d: string;
  /** screen size class: phone | tablet | desktop */ z: string;
  /** tab or pop-out the player was on */ t: string;
}
export interface Bundle {
  v: 1;
  /** category */ c: Category;
  /** nickname the player chose */ n: string;
  /** free text */ m: string;
  x: Context;
  /** saved progress (history records), only when the player opted in */ p?: RunRecord[];
}

const clip = (s: unknown, n: number): string => (typeof s === 'string' ? [...s].slice(0, n).join('') : '');
/** Control characters (except newline) are dropped; the note is plain text only. */
const clean = (s: unknown, n: number): string => clip(s, n).replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '');

export function makeBundle(inp: { category: string; nick: string; note: string; ctx: Partial<Context>; progress?: RunRecord[] }): Bundle {
  const b: Bundle = {
    v: 1,
    c: (CATEGORIES as readonly string[]).includes(inp.category) ? (inp.category as Category) : 'idea',
    n: clean(inp.nick, NICK_MAX).replace(/\n/g, ' ').trim(),
    m: clean(inp.note, NOTE_MAX).trim(),
    x: { b: clean(inp.ctx.b, 24), s: clean(inp.ctx.s, 32), d: clean(inp.ctx.d, 12), z: clean(inp.ctx.z, 12), t: clean(inp.ctx.t, 16) },
  };
  if (inp.progress?.length) b.p = inp.progress;
  return b;
}

/** Validates anything (a parsed code, a database document) into a clean Bundle, or null. */
export function validate(raw: unknown): Bundle | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (o.v !== FEEDBACK_VERSION || !(CATEGORIES as readonly string[]).includes(o.c as string)) return null;
  const x = (o.x && typeof o.x === 'object' ? o.x : {}) as Record<string, unknown>;
  const b: Bundle = {
    v: 1, c: o.c as Category, n: clean(o.n, NICK_MAX).replace(/\n/g, ' '), m: clean(o.m, NOTE_MAX),
    x: { b: clean(x.b, 24), s: clean(x.s, 32), d: clean(x.d, 12), z: clean(x.z, 12), t: clean(x.t, 16) },
  };
  if (Array.isArray(o.p)) b.p = o.p.slice(0, RECORDS_MAX).filter(isRecord).filter(r => r.mode === 'practice' || r.mode === 'combat');
  if (b.p && !b.p.length) delete b.p;
  return b;
}

/* ---------- text code ---------- */
const enc = new TextEncoder(), dec = new TextDecoder();
function toB64(u: Uint8Array): string {
  let s = ''; for (let i = 0; i < u.length; i += 0x2000) s += String.fromCharCode(...u.subarray(i, i + 0x2000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
function fromB64(t: string): Uint8Array | null {
  if (!/^[A-Za-z0-9_-]*$/.test(t)) return null;
  try { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(s, c => c.charCodeAt(0)); } catch { return null; }
}
/** FNV-1a over the payload text, 7 base36 characters: catches a code cut or mangled by a chat app. */
function sum(s: string): string {
  let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36).padStart(7, '0');
}

/** Raw deflate through the browser's own CompressionStream (also in node): no library in the page. */
async function pipe(data: Uint8Array, t: CompressionStream | DecompressionStream, max = Infinity): Promise<Uint8Array | null> {
  const w = t.writable.getWriter();
  const fed = w.write(data as BufferSource).then(() => w.close()).catch(() => {});
  const r = t.readable.getReader(), parts: Uint8Array[] = []; let n = 0;
  try {
    for (;;) {
      const { done, value } = await r.read(); if (done) break;
      n += value.length;
      if (n > max) { await r.cancel().catch(() => {}); return null; } // a hostile code stops expanding here
      parts.push(value);
    }
  } catch { return null; }
  await fed;
  const out = new Uint8Array(n); let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

export async function encodeBundle(b: Bundle): Promise<string> {
  const z = await pipe(enc.encode(JSON.stringify(b)), new CompressionStream('deflate-raw'));
  const body = toB64(z ?? new Uint8Array());
  return `${PREFIX}${sum(body)}:${body}`;
}

/** Reads a code the player pasted. Tolerates surrounding text, whitespace and line breaks a chat app added. Null when anything is off. */
export async function decodeBundle(text: string): Promise<Bundle | null> {
  if (typeof text !== 'string' || text.length > CODE_MAX * 2) return null;
  const at = text.indexOf(PREFIX); if (at < 0) return null;
  const m = /^RT1:([0-9a-z]{7}):(\S+)((?:\s+\S+)*)/.exec(text.slice(at));
  if (!m) return null;
  // a chat app may have wrapped the code, and the sender may have added words after it: take the
  // first run of pieces whose checksum matches
  const pieces = [m[2], ...m[3].split(/\s+/).filter(Boolean).slice(0, 2000)];
  let body = '', ok = false;
  for (const p of pieces) { if (!/^[A-Za-z0-9_-]+$/.test(p)) break; body += p; if (body.length > CODE_MAX) return null; if (sum(body) === m[1]) { ok = true; break; } }
  if (!ok) return null;
  const bytes = fromB64(body); if (!bytes) return null;
  try {
    const raw = await pipe(bytes, new DecompressionStream('deflate-raw'), JSON_MAX); // capped: a hostile code cannot expand without limit
    if (!raw) return null;
    const json = dec.decode(raw);
    return validate(JSON.parse(json));
  } catch { return null; }
}

/**
 * A note-only code that fits NOTE_CODE_MAX. Cuts the note if it must (`cut` says so, so the UI can tell the player).
 */
export async function fitNote(b: Bundle, max = NOTE_CODE_MAX): Promise<{ code: string; bundle: Bundle; cut: boolean }> {
  const base: Bundle = { ...b }; delete base.p;
  let code = await encodeBundle(base);
  if (code.length <= max) return { code, bundle: base, cut: false };
  const chars = [...base.m]; let lo = 0, hi = chars.length;
  while (lo < hi) { // longest prefix of the note that fits
    const mid = (lo + hi + 1) >> 1;
    if ((await encodeBundle({ ...base, m: chars.slice(0, mid).join('') })).length <= max) lo = mid; else hi = mid - 1;
  }
  const bundle = { ...base, m: chars.slice(0, lo).join('') };
  code = await encodeBundle(bundle);
  return { code, bundle, cut: true };
}

/**
 * A code with progress attached. Drops the oldest sessions until it is at most `max` characters
 * (default CODE_MAX), so a long history never makes an undecodable code.
 */
export async function fitWithProgress(b: Bundle, progress: RunRecord[], max = CODE_MAX): Promise<{ code: string; bundle: Bundle; kept: number }> {
  let list = progress.slice(-RECORDS_MAX);
  for (;;) {
    const bundle: Bundle = { ...b, p: list.length ? list : undefined };
    if (!list.length) delete bundle.p;
    const code = await encodeBundle(bundle);
    if (code.length <= max || list.length === 0) return { code, bundle, kept: list.length };
    list = list.slice(Math.ceil(list.length * 0.25));
  }
}

/** Short, readable size/words for the preview: how many sessions are attached and how long the code is. */
export const describeCode = (code: string): string => `${code.length.toLocaleString('en-US')} characters`;

/** Screen size class for the context line: only a coarse bucket is sent, never the exact size. */
export const sizeClass = (w: number): string => (w < 600 ? 'phone' : w < 1000 ? 'tablet' : 'desktop');
