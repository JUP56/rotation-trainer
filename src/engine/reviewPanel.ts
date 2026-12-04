import { $ } from '../core/util';
import { loadHistory, summarize, exportRecords, importRecords, loadAllHistory, clearHistory, type RunRecord, type Mistake } from '../core/history';
import { statOf, statKey, withStat, rank, optedIn, setOptIn, MIN_ANSWERS, RECENT_SESSIONS, type Stat, type BoardEntry } from '../core/leaderboard';
import { SIM_MODES, type SimMode } from './simMode';

/**
 * The Review pop-out: "My runs" (run review: accuracy trend, every saved session, your cast timeline
 * against what the rotation wanted, top repeated mistakes), "Friends" (the opt-in leaderboard) and
 * "Example opener" (the old window, moved in unchanged). It wraps what the page template already put
 * in `#window-v`, so every spec gets it without template changes.
 *
 * Everything the player did stays on this device. The leaderboard talks to the artifact database only
 * after an explicit opt-in, and only sends the totals described in core/leaderboard.ts.
 */
interface Spell { n: string; c: string; t?: string }
export interface ReviewCtx {
  spec: string;
  mode: SimMode;
  SP: Record<string, Spell>;
  CAT: Record<string, { n: string }>;
  ruleTx: (rule: string) => string | undefined;
}

const esc = (s: unknown) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const pct = (x: number | null) => (x == null ? '–' : Math.round(x * 100) + '%');
const secs = (ms: number) => (ms / 1000).toFixed(1) + ' s';
const when = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) + ' ' + new Date(t).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
const cellColor = (x: { ok: boolean; hints: number }) => (x.ok ? (x.hints ? '#d4a106' : 'var(--ok)') : 'var(--bad)');

/* ---------- the artifact database (only present on the published page; null anywhere else) ---------- */
interface Db { doc(p: string): { get(): Promise<{ exists: boolean; data(): unknown }>; set(d: object): Promise<void>; delete(): Promise<void> }; collection(p: string): { onSnapshot(next: (s: { docs: Array<{ id: string; data(): unknown }> }) => void, err?: (e: { code?: string }) => void): () => void } }
interface UserApi { id(): Promise<string | null>; profiles?(ids: string[]): Promise<Record<string, { name?: string }>> }
export const withTimeout = <T,>(p: Promise<T>, ms = 10000): Promise<T | null> => Promise.race([p, new Promise<null>(r => setTimeout(() => r(null), ms))]);
export async function useCap<T>(name: string): Promise<T | null> {
  const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
  if (!c?.use) return null;
  try { return ((await withTimeout(c.use(name))) as T | null) ?? null; } catch { return null; }
}

export function mountReview(ctx: ReviewCtx): { onRun(): void } {
  const found = document.getElementById('window-v');
  if (!found) return { onRun() {} };
  const root: HTMLElement = found;
  const { spec, mode, SP, CAT, ruleTx } = ctx;
  const key = statKey(spec, mode);
  const modeName = SIM_MODES[mode].name;
  const tag = (k: string) => (SP[k] ? `<span class="tag" style="background:${esc(SP[k].c)};color:${esc(SP[k].t ?? "")}">${esc(k)}</span>` : '');
  const nm = (k: string) => (k ? SP[k]?.n ?? 'Unknown' : 'Nothing (too slow)');

  /* wrap the old opener window and add the tab bar */
  const h2 = root.querySelector('h2')!;
  const openerHead = document.createElement('h3');
  openerHead.textContent = h2.textContent;
  h2.textContent = 'Review';
  const opener = document.createElement('div');
  opener.className = 'rvpane'; opener.dataset.rv = 'opener';
  [...root.children].filter(c => c !== h2 && !c.classList.contains('popx')).forEach(c => opener.appendChild(c));
  opener.prepend(openerHead);
  // keep the code that sets #winH's text working: it now targets the sub-heading
  h2.id = 'winTitle'; openerHead.id = 'winH';
  const bar = document.createElement('div');
  bar.className = 'rvtabs'; bar.setAttribute('role', 'tablist');
  const TABS: Array<[string, string]> = [['runs', 'My runs'], ['friends', 'Friends'], ['opener', 'Example opener']];
  bar.innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" data-rv="${k}">${n}</button>`).join('');
  const runsP = document.createElement('div'); runsP.className = 'rvpane'; runsP.dataset.rv = 'runs';
  const friendsP = document.createElement('div'); friendsP.className = 'rvpane'; friendsP.dataset.rv = 'friends';
  root.append(bar, runsP, friendsP, opener);

  let tab = '', sel = '', onlyMiss = true, clearArmed = false, note = '';
  const history = () => loadHistory(spec, mode);

  function show(k: string) {
    tab = k;
    bar.querySelectorAll('button').forEach(b => { const on = b.dataset.rv === k; b.setAttribute('aria-selected', String(on)); b.classList.toggle('on', on); });
    root.querySelectorAll<HTMLElement>('.rvpane').forEach(p => { p.hidden = p.dataset.rv !== k; });
    if (k === 'runs') renderRuns();
    if (k === 'friends') openFriends();
  }
  bar.addEventListener('click', e => { const b = (e.target as HTMLElement).closest('button'); if (b) show(b.dataset.rv!); });

  /* ---------- run review ---------- */
  function spark(list: RunRecord[]) {
    const L = list.slice(-30);
    if (L.length < 2) return '<p class="lbl">Play a few sessions and your accuracy trend shows up here.</p>';
    const W = 300, H = 56, x = (i: number) => 6 + i * (W - 12) / (L.length - 1), y = (r: RunRecord) => H - 6 - (r.n ? r.ok / r.n : 0) * (H - 12);
    const pts = L.map((r, i) => `${x(i).toFixed(1)},${y(r).toFixed(1)}`).join(' ');
    return `<svg class="rvspark" viewBox="0 0 ${W} ${H}" role="img" aria-label="Accuracy per session, oldest to newest" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--arc)" stroke-width="2" vector-effect="non-scaling-stroke"/>${L.map((r, i) => `<circle cx="${x(i).toFixed(1)}" cy="${y(r).toFixed(1)}" r="3.2" fill="var(--arc)"><title>${esc(when(r.t))}: ${r.ok}/${r.n} (${pct(r.n ? r.ok / r.n : 0)})</title></circle>`).join('')}</svg>`;
  }
  const mistakeLine = (m: Mistake) => `<li><span>You pressed ${tag(m.pick)} <b>${esc(nm(m.pick))}</b> instead of ${tag(m.right)} <b>${esc(nm(m.right))}</b></span><span class="lbl rvwhy" title="${esc(ruleTx(m.rule) ?? '')}">${esc(ruleTx(m.rule) ?? '')}</span><span class="rvn">×${m.count}</span></li>`;

  function detail(r: RunRecord) {
    if (!r.timeline) return '<p class="lbl">The step-by-step timeline is only kept for your newest sessions. The summary above still counts.</p>';
    const T = r.timeline;
    const rows = T.map((x, i) => ({ x, i })).filter(({ x }) => !onlyMiss || !x.ok || x.hints);
    return `<div class="rvstrip" aria-hidden="true">${T.map((x, i) => `<i style="background:${cellColor(x)}" title="State ${i + 1}: ${x.ok ? (x.hints ? 'correct with a hint' : 'correct') : x.pick ? 'missed' : 'too slow'}"></i>`).join('')}</div>
    <div class="rvhead"><h4>Your timeline vs the rotation</h4><label class="rvchk"><input type="checkbox" id="rvMiss" ${onlyMiss ? 'checked' : ''}> Only states I missed or needed a hint for</label></div>
    ${rows.length ? `<div class="rvtl">${rows.map(({ x, i }) => `<div class="rvrow ${x.ok ? (x.hints ? 'h' : 'ok') : 'no'}"><span class="rvi">${i + 1}</span><span class="rvc">${x.ok ? '<b class="rvok">✓</b>' : `<span class="rvyou">You: ${tag(x.pick)} ${esc(nm(x.pick))}</span>`}${x.ok && !x.hints ? '' : ''} <span class="rvwant">${x.ok ? '' : 'Rotation: '}${tag(x.right)} ${esc(nm(x.right))}</span>${x.hints ? ` <span class="lbl">· ${x.hints} hint${x.hints > 1 ? 's' : ''}</span>` : ''}</span><span class="rvw lbl rvwhy" title="${esc(ruleTx(x.rule) ?? '')}">${esc(ruleTx(x.rule) ?? '')}</span><span class="rvms lbl">${secs(x.ms)}</span></div>`).join('')}</div>` : '<p class="lbl">Nothing missed in this session. Clean run.</p>'}`;
  }

  function renderRuns() {
    const list = history();
    if (!list.length) {
      runsP.innerHTML = `<div class="card rvempty"><h3>No saved runs yet</h3><p>Finish a ${esc(modeName)} session (or restart one after five answers) and it shows up here with your accuracy trend, your most repeated mistakes and a step-by-step timeline against the rotation.</p><p class="lbl">Saved on this device only. ${esc(SIM_MODES[mode === 'practice' ? 'combat' : 'practice'].name)} keeps its own history: switch in the settings gear.</p></div>${tools()}`;
      wireTools(); return;
    }
    const s = summarize(list, RECENT_SESSIONS, 6);
    const newest = [...list].reverse();
    const cur = newest.find(r => r.id === sel) ?? newest[0];
    sel = cur.id;
    const delta = s.recent != null && s.previous != null ? s.recent - s.previous : null;
    const cats = Object.entries(s.cats).filter(([, c]) => c.n).map(([k, c]) => ({ k, c, f: c.ok / c.n })).sort((a, b) => a.f - b.f);
    runsP.innerHTML = `
    <p class="lbl rvmode">${esc(modeName)} history on this device. Practice and Combat sim are scored separately.</p>
    <div class="rvgrid">
      <div class="card rvstats"><div class="rvbig"><b>${pct(s.recent)}</b><span>last ${Math.min(RECENT_SESSIONS, s.sessions)} session${s.sessions > 1 ? 's' : ''}${delta == null ? '' : ` <em class="${delta >= 0 ? 'up' : 'dn'}">${delta >= 0 ? '▲' : '▼'} ${Math.abs(Math.round(delta * 100))} pts</em>`}</span></div>
        <div class="rvmini"><span><b>${s.sessions}</b> sessions</span><span><b>${pct(s.accuracy)}</b> overall</span><span><b>${s.bestStreak}</b> best streak</span></div>${spark(list)}</div>
      <div class="card"><h3>Top mistakes</h3>${s.topMistakes.length ? `<ul class="rvmis">${s.topMistakes.map(mistakeLine).join('')}</ul>` : '<p class="lbl">No mistakes saved. Nice.</p>'}</div>
    </div>
    ${cats.length ? `<div class="card"><h3>By skill</h3><div class="rvcats">${cats.map(({ k, c, f }) => `<div class="rvcat" title="${c.ok} right, ${c.hinted} with a hint, ${c.n - c.ok - c.hinted} missed"><span>${esc(CAT[k]?.n ?? 'Other')}</span><span class="rvbar"><i style="width:${Math.round(f * 100)}%;background:${f >= .9 ? 'var(--ok)' : f >= .6 ? '#d4a106' : 'var(--bad)'}"></i></span><b>${pct(f)}</b></div>`).join('')}</div><p class="lbl">Right answers without a hint, per rotation skill. The weakest is first.</p></div>` : ''}
    <div class="card"><h3>Sessions</h3><div class="rvlist" role="listbox" aria-label="Saved sessions">${newest.slice(0, 20).map(r => `<button type="button" role="option" class="rvs${r.id === cur.id ? ' on' : ''}" data-id="${esc(r.id)}" aria-selected="${r.id === cur.id}"><span>${esc(when(r.t))}${r.finished ? '' : ' <em class="lbl">restarted</em>'}</span><span class="rvmeter"><i style="width:${Math.round(r.n ? r.ok / r.n * 100 : 0)}%"></i></span><b>${r.ok}/${r.n}</b></button>`).join('')}</div>
      <div class="rvdetail">${detail(cur)}</div></div>
    ${tools()}`;
    runsP.querySelectorAll<HTMLButtonElement>('.rvs').forEach(b => b.onclick = () => { sel = b.dataset.id!; renderRuns(); });
    const chk = $<HTMLInputElement>('rvMiss'); if (chk) chk.onchange = () => { onlyMiss = chk.checked; renderRuns(); };
    wireTools();
  }

  /* export / import / clear */
  const tools = () => `<div class="rvtools"><button type="button" class="btn sm" id="rvExp" title="Saves every session, for every spec and mode, to one file">Back up progress</button><button type="button" class="btn sm" id="rvImpB" title="Adds the sessions from a backup file. Sessions you already have are not duplicated">Restore from backup</button><input type="file" id="rvImp" accept="application/json,.json" hidden><button type="button" class="btn sm" id="rvClr">${clearArmed ? 'Really clear? Click again' : 'Clear this history'}</button><span class="lbl" id="rvNote" role="status">${esc(note)}</span></div>`;
  function wireTools() {
    const say = (t: string) => { note = t; const n = $('rvNote'); if (n) n.textContent = t; };
    $('rvExp').onclick = async () => {
      const all = loadAllHistory(); if (!all.length) { say('Nothing to back up yet.'); return; }
      const filename = `rotation-trainer-backup-${new Date().toISOString().slice(0, 10)}.json`, data = exportRecords(all);
      // the published page may only save files through its viewer; a plain link works everywhere else
      const dl = await useCap<{ save(o: { filename: string; data: string }): Promise<unknown> }>('downloads');
      try {
        if (dl) await dl.save({ filename, data });
        else {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
          a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
        }
        say(`Saved ${all.length} session${all.length > 1 ? 's' : ''} to a file.`);
      } catch { say('The file was not saved.'); }
    };
    $('rvImpB').onclick = () => $('rvImp').click();
    $<HTMLInputElement>('rvImp').onchange = async e => {
      const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
      const n = importRecords(await f.text()); note = n ? `Restored ${n} session${n > 1 ? 's' : ''}.` : 'No new sessions in that file (or it is not a backup).'; renderRuns();
    };
    $('rvClr').onclick = () => {
      if (!clearArmed) { clearArmed = true; $('rvClr').textContent = 'Really clear? Click again'; setTimeout(() => { if (clearArmed) { clearArmed = false; const b = document.getElementById('rvClr'); if (b) b.textContent = 'Clear this history'; } }, 4000); return; }
      clearArmed = false; clearHistory(spec, mode); note = 'History cleared.'; sel = ''; renderRuns();
    };
  }

  /* ---------- friends leaderboard ---------- */
  type DbState = { db: Db; uid: string | null; user: UserApi | null } | 'none' | 'loading';
  let dbs: DbState = 'loading', docs: Array<{ id: string; data: unknown }> = [], names: Record<string, string> = {}, subscribed = false, loaded = false, failed = false, chain: Promise<unknown> = Promise.resolve();

  let connecting: Promise<void> | null = null;
  const connect = () => (connecting ??= doConnect().finally(() => { connecting = null; }));
  async function doConnect() {
    if (dbs !== 'loading' && dbs !== 'none') return;
    const db = await useCap<Db>('db');
    if (!db) { dbs = 'none'; renderFriends(); return; }
    const user = await useCap<UserApi>('user');
    let uid: string | null = null;
    try { uid = (await user?.id()) ?? null; } catch { /* no id: read-only board */ }
    dbs = { db, uid, user };
    if (optedIn()) void publish();
    subscribe();
  }
  function subscribe() {
    if (subscribed || typeof dbs === 'string') return;
    subscribed = true;
    const timer = setTimeout(() => { if (!loaded) { failed = true; renderFriends(); } }, 10000);
    dbs.db.collection('board').onSnapshot(async snap => {
      clearTimeout(timer); loaded = true; failed = false;
      docs = snap.docs.map(d => ({ id: d.id, data: d.data() }));
      const ids = docs.map(d => d.id), u = typeof dbs === 'string' ? null : dbs.user;
      try { const p = await u?.profiles?.(ids); if (p) for (const id of ids) names[id] = p[id]?.name || names[id] || ''; } catch { /* names stay blank */ }
      renderFriends();
    }, () => { clearTimeout(timer); failed = true; renderFriends(); });
  }
  /** Writes this player's totals for the current spec and mode. One write at a time. */
  function publish(): Promise<unknown> {
    chain = chain.then(async () => {
      if (typeof dbs === 'string' || !dbs.uid || !optedIn()) return;
      const stat = statOf(history()); if (!stat) return;
      const ref = dbs.db.doc(`board/${dbs.uid}`);
      try { const old = await ref.get(); await ref.set(withStat(old.exists ? old.data() : null, key, stat)); note = ''; }
      catch { note = 'Could not reach the shared board. Your scores stay on this device.'; }
    }).catch(() => {});
    return chain;
  }
  function unpublish(): Promise<unknown> {
    chain = chain.then(async () => { if (typeof dbs !== 'string' && dbs.uid) { try { await dbs.db.doc(`board/${dbs.uid}`).delete(); } catch { /* already gone */ } } }).catch(() => {});
    return chain;
  }

  function openFriends() { renderFriends(); void connect(); }

  function renderFriends() {
    if (tab !== 'friends') return;
    const on = optedIn(), mine = typeof dbs === 'string' ? null : dbs.uid, myStat: Stat | null = statOf(history());
    const online = typeof dbs !== 'string';
    const consent = `<div class="card rvshare"><div class="rvhead"><h3>Share with friends</h3><button type="button" class="btn sm${on ? '' : ' pri'}" id="rvOpt" aria-pressed="${on}" ${online && mine ? '' : 'disabled'}>${on ? 'Stop sharing and remove me' : 'Share my scores'}</button></div>
      <p class="lbl">Off by default. When on, the page posts <b>only these totals</b> for each spec and mode you play: sessions, answers, accuracy, best streak, average answer time and the date you last played. Your name comes from your Claude profile. No keypresses, no timeline, no mistakes list. Anyone who can open this page can see the board. Turn it off and your entry is deleted.</p></div>`;
    let body: string;
    if (dbs === 'loading') body = '<p class="lbl">Connecting…</p>';
    else if (dbs === 'none') body = `<div class="card rvempty"><h3>The board is on the published page</h3><p>This copy of the page can't reach the shared board. Open the trainer from its Claude link (signed in) to see your friends and share your own scores. Everything else works as usual.</p></div>`;
    else if (!mine) body = '<p class="lbl">You can see the board but not post to it with this link. Ask Jeff for contributor access.</p>';
    else {
      const r = rank(docs, key), you = (id: string) => id === mine;
      const row = (x: { id: string; stat: Stat }, i: number | null) => `<div class="rvbrow${you(x.id) ? ' me' : ''}"><span class="rvrk">${i == null ? '·' : i + 1}</span><span class="rvpl">${esc(you(x.id) ? (names[x.id] ? names[x.id] + ' (you)' : 'You') : names[x.id] || 'A friend')}</span><b>${pct(x.stat.recent)}</b><span class="lbl">${x.stat.best} streak</span><span class="lbl">${secs(x.stat.avgMs)} avg</span><span class="lbl">${x.stat.sessions} sess</span></div>`;
      body = `<div class="card"><h3>${esc(modeName)} · ranked by your last ${RECENT_SESSIONS} sessions</h3>
        ${!loaded && !failed ? '<p class="lbl">Loading the board…</p>' : failed && !loaded ? '<p class="lbl">Can\'t reach the board yet. Retrying in the background.</p>' : ''}
        ${r.ranked.length ? `<div class="rvboard">${r.ranked.map((x, i) => row(x, i)).join('')}</div>` : loaded ? '<p class="lbl">Nobody is ranked here yet. Share your scores and play a few sessions.</p>' : ''}
        ${r.warming.length ? `<h4>Warming up (under ${MIN_ANSWERS} answers)</h4><div class="rvboard">${r.warming.map(x => row(x, null)).join('')}</div>` : ''}
        ${on && myStat && myStat.answers < MIN_ANSWERS ? `<p class="lbl">You need ${MIN_ANSWERS - myStat.answers} more answers to be ranked.</p>` : ''}
        <p class="lbl">${esc(SIM_MODES[mode === 'practice' ? 'combat' : 'practice'].name)} has its own board: switch mode in the settings gear. Spec: this one only.</p></div>`;
    }
    friendsP.innerHTML = consent + body + (note ? `<p class="lbl" role="status">${esc(note)}</p>` : '');
    const opt = document.getElementById('rvOpt');
    if (opt) opt.onclick = async () => {
      if (optedIn()) { setOptIn(false); await unpublish(); } else { setOptIn(true); await publish(); }
      renderFriends();
    };
  }

  show(history().length ? 'runs' : 'opener');
  if (optedIn()) void connect();
  return {
    /** A session was just saved: refresh what is open and update the shared totals when opted in. */
    onRun() {
      if (optedIn() && typeof dbs !== 'string') void publish();
      else if (optedIn() && dbs === 'loading') void connect();
      if (tab === 'runs') renderRuns();
    },
  };
}

export type { BoardEntry };
