import { lsGet, lsSet } from '../core/storage';
import { loadAllHistory } from '../core/history';
import { CATEGORIES, NOTE_CODE_MAX, NOTE_MAX, NICK_MAX, fitNote, fitWithProgress, makeBundle, sizeClass, type Bundle, type Category } from '../core/feedback';
import { useCap } from './reviewPanel';
import pkg from '../../package.json';

/**
 * The Feedback pop-out (footer link and settings gear). A friend writes a note and picks a route:
 * copy a short text code (paste it to Jeff on Discord), post it straight to Jeff when the page is the
 * published artifact (database present), or save it as a file. Nothing leaves the device until the
 * player presses one of those buttons, and a preview shows exactly what the code holds first. Saved
 * progress is attached only if the box is ticked (off by default). The bundle format is core/feedback.ts.
 *
 * Everything the player typed is shown with textContent, never as markup.
 */
export const BUILD = `v${(pkg as { version: string }).version}`;
const NICK_KEY = 'fb.nick';
const CAT_LABEL: Record<Category, [string, string]> = {
  bug: ['Bug', 'Something is broken or wrong'],
  confusing: ['Confusing', 'I did not understand something'],
  idea: ['Idea', 'Something I would like to see'],
  nice: ['Nice', 'Something that works well'],
};
/** The post route stays well under any document limit; longer codes go by file. */
const POST_MAX = 120_000;
const KEEP_POSTS = 10;

interface Db { doc(p: string): { get(): Promise<{ exists: boolean; data(): unknown }>; set(d: object): Promise<void> } }
interface UserApi { id(): Promise<string | null> }

export function mountFeedback(section: HTMLElement, ctx: () => { spec: string; mode: string; tab: string }): void {
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  let cat: Category = 'idea', withProgress = false, sending = false, say = '', fallback = '';

  const h2 = el('h2', undefined, 'Send feedback');
  const intro = el('p', 'lbl', 'Tell Jeff what is broken, confusing, missing or great. Nothing is sent until you press a button below.');
  const form = el('div', 'card fbform');
  const catRow = el('div', 'tg fbcats'); catRow.setAttribute('role', 'radiogroup'); catRow.setAttribute('aria-label', 'Category');
  const catBtns = CATEGORIES.map(k => { const b = el('button', undefined, CAT_LABEL[k][0]); b.type = 'button'; b.title = CAT_LABEL[k][1]; b.setAttribute('role', 'radio'); b.onclick = () => { cat = k; sync(); }; catRow.append(b); return b; });
  const note = el('textarea', 'fbnote'); note.rows = 5; note.maxLength = NOTE_MAX; note.placeholder = 'What happened? Which spell or screen? What did you expect?'; note.setAttribute('aria-label', 'Your note');
  const count = el('span', 'lbl fbcount');
  const nickRow = el('label', 'fbrow');
  const nick = el('input'); nick.type = 'text'; nick.maxLength = NICK_MAX; nick.placeholder = 'e.g. Dana'; nick.value = lsGet(NICK_KEY) ?? ''; nick.autocomplete = 'off';
  nickRow.append(el('span', undefined, 'Your name (so Jeff knows who to ask)'), nick);
  const progRow = el('label', 'fbchk'); const prog = el('input'); prog.type = 'checkbox'; const progTx = el('span'); progRow.append(prog, progTx);
  form.append(catRow, note, count, nickRow, progRow);

  const prevCard = el('div', 'card fbprev'); prevCard.append(el('h3', undefined, 'This is exactly what will be sent'));
  const prevList = el('dl', 'fbdl'); const prevNote = el('pre', 'fbpre');
  const sizeLine = el('p', 'lbl'); prevCard.append(prevList, prevNote, sizeLine);

  const acts = el('div', 'rvtools fbacts');
  const copyB = el('button', 'btn pri', 'Copy code'); copyB.type = 'button';
  const postB = el('button', 'btn', 'Post to Jeff'); postB.type = 'button'; postB.hidden = true;
  const fileB = el('button', 'btn', 'Save as file'); fileB.type = 'button';
  acts.append(copyB, postB, fileB);
  const status = el('p', 'lbl fbstatus'); status.setAttribute('role', 'status');
  const box = el('textarea', 'fbcode'); box.readOnly = true; box.rows = 4; box.hidden = true; box.setAttribute('aria-label', 'The feedback code. Select all and copy it.');
  box.onfocus = () => box.select();
  const fine = el('p', 'lbl', 'Sent along automatically: the page version, the spec and mode you are on, the tab and a coarse screen size (phone, tablet or desktop). No account, email or device details.');
  section.append(h2, intro, form, prevCard, acts, status, box, fine);

  const progressCount = () => loadAllHistory();
  async function build(): Promise<{ code: string; bundle: Bundle; cut: boolean; kept: number; all: number }> {
    const c = ctx(), all = withProgress ? progressCount() : [];
    const b = makeBundle({ category: cat, nick: nick.value, note: note.value, ctx: { b: BUILD, s: c.spec, d: c.mode, z: sizeClass(innerWidth), t: c.tab } });
    if (withProgress && all.length) { const r = await fitWithProgress(b, all); return { ...r, cut: false, kept: r.kept, all: all.length }; }
    const r = await fitNote(b); return { ...r, kept: 0, all: 0 };
  }
  const hasText = () => note.value.trim().length > 0;

  let seq = 0;
  async function sync() {
    catBtns.forEach((b, i) => { const on = CATEGORIES[i] === cat; b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-pressed', String(on)); });
    count.textContent = `${[...note.value].length}/${NOTE_MAX}`;
    const n = progressCount().length;
    progTx.textContent = n ? ` Also include my saved progress (${n} session${n > 1 ? 's' : ''}: scores, timings and mistakes per spell, no typed text)` : ' Also include my saved progress (none saved on this device yet)';
    prog.disabled = !n; if (!n) { prog.checked = false; withProgress = false; }
    const my = ++seq, r = await build();
    if (my !== seq) return; // a newer keystroke is already being drawn
    prevList.textContent = '';
    const row = (k: string, v: string) => { prevList.append(el('dt', undefined, k), el('dd', undefined, v)); };
    row('Category', CAT_LABEL[r.bundle.c][0]); row('Name', r.bundle.n || '(none)');
    row('Context', `${r.bundle.x.b} · ${r.bundle.x.s} · ${r.bundle.x.d} · ${r.bundle.x.z} · ${r.bundle.x.t}`);
    row('Progress', withProgress && r.kept ? `${r.kept} session${r.kept > 1 ? 's' : ''}${r.kept < r.all ? ` (the newest of ${r.all}, to fit)` : ''}` : 'not included');
    prevNote.textContent = r.bundle.m || '(write a note above)';
    const long = r.code.length > NOTE_CODE_MAX;
    sizeLine.textContent = `${r.code.length.toLocaleString('en-US')} characters as a code.` + (r.cut ? ` Your note was cut to fit one Discord message (${NOTE_CODE_MAX.toLocaleString('en-US')} characters). Shorten it or use Save as file to keep it whole.` : '') + (long ? ' Too long to paste into Discord: use Save as file and send the file.' : '');
    copyB.disabled = fileB.disabled = !hasText();
    postB.disabled = sending || !hasText() || r.code.length > POST_MAX;
    status.textContent = say;
    box.hidden = !fallback; box.value = fallback;
  }
  const touch = () => { say = ''; fallback = ''; sync(); };
  note.addEventListener('input', touch);
  nick.addEventListener('input', () => { lsSet(NICK_KEY, nick.value.trim()); touch(); });
  prog.onchange = () => { withProgress = prog.checked; touch(); };

  copyB.onclick = async () => {
    const { code } = await build();
    try { await navigator.clipboard.writeText(code); say = 'Copied. Paste it to Jeff on Discord.'; fallback = ''; }
    catch { say = 'Your browser blocked copying. Select the code below and copy it yourself.'; fallback = code; }
    await sync(); if (fallback) { box.focus(); box.select(); }
  };
  fileB.onclick = async () => {
    const { code } = await build();
    const filename = `rotation-trainer-feedback-${new Date().toISOString().slice(0, 10)}.txt`;
    try {
      const dl = await useCap<{ save(o: { filename: string; data: string }): Promise<unknown> }>('downloads');
      if (dl) await dl.save({ filename, data: code });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([code], { type: 'text/plain' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
      say = 'Saved to a file. Send that file to Jeff.';
    } catch { say = 'The file was not saved. Use Copy code instead.'; }
    sync();
  };
  postB.onclick = async () => {
    if (sending) return;
    const { code } = await build(); sending = true; say = 'Sending…'; sync();
    try {
      const db = await useCap<Db>('db'), user = await useCap<UserApi>('user'), uid = await user?.id();
      if (!db || !uid) { say = 'This link cannot post. Use Copy code instead.'; return; }
      const ref = db.doc(`feedback/${uid}`);
      const old = await ref.get(), items = old.exists && Array.isArray((old.data() as { items?: unknown })?.items) ? (old.data() as { items: Array<{ t: number; code: string }> }).items : [];
      await ref.set({ v: 1, items: [{ t: Date.now(), code }, ...items.filter(i => i && typeof i.code === 'string')].slice(0, KEEP_POSTS) });
      say = 'Sent to Jeff. Thank you!'; note.value = '';
    } catch { say = 'Could not send it. Use Copy code instead.'; }
    finally { sending = false; sync(); }
  };
  void useCap<Db>('db').then(db => { if (db) { postB.hidden = false; sync(); } });
  sync();
  /** Called each time the pop-out opens: refreshes the context line and the saved-progress count. */
  section.addEventListener('feedback:open', () => { say = ''; fallback = ''; sync(); });
}
