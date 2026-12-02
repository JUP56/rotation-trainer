/**
 * Tutor mode's panel, shared by both engines. A spec's `tutorSteps(state)`
 * returns the checks in the order the rotation makes them; this file groups
 * the routine ones and draws the panel. The engines keep the state (which
 * step is showing, the player's guess) and wire up the buttons.
 */

export interface TutStep {
  /** Ids of the page elements the step looks at; they get a gold outline. */
  area: string[];
  q: string;
  a: string;
  /** y: this is it / yes, n: ruled out / no, i: information. */
  mk: 'y' | 'n' | 'i';
  /** The action this step settles on, if it does. */
  act?: string | null;
  /**
   * Short form for the "Quick checks" line. null keeps the step on its own
   * line. Left out, a few common questions get a built-in short form.
   */
  sh?: string | null;
}

const strip = (t: string) => t.replace(/^(Yes|No|Not this one): /, '').replace(/\.\s*$/, '');

function shortOf(t: TutStep): string | null {
  if (t.sh !== undefined) return t.sh;
  const q = t.q;
  if (q === 'Are you in danger?') return t.mk === 'y' ? null : 'not in danger';
  if (q === 'Does anything need interrupting?') return t.mk === 'y' ? null : (/^No/.test(t.a) ? 'nothing to interrupt' : 'enemy casting, but your interrupt is on cooldown');
  if (q === 'Do you have to move?' || q === 'Are you moving?') return t.mk === 'y' ? null : 'no need to move';
  if (q === 'Do you have mana?') return 'mana ' + strip(t.a);
  if (t.mk === 'y') return null;
  return q.replace(/\?$/, '') + ': ' + strip(t.a);
}

/**
 * Folds runs of routine checks into one "Quick checks" line and runs of
 * ruled-out spells into one "Ruled out" line. `detail` keeps every step.
 */
export function compactSteps(L: TutStep[], detail: boolean): TutStep[] {
  if (detail) return L;
  const out: TutStep[] = [];
  let grp: { kind: 'c' | 'r'; items: string[]; area: string[] } | null = null;
  const flush = () => {
    if (grp) out.push(grp.kind === 'c'
      ? { area: grp.area, q: 'Quick checks:', a: grp.items.join(' · ') + '.', mk: 'i' }
      : { area: grp.area, q: 'Ruled out:', a: grp.items.join(' · ') + '.', mk: 'n' });
    grp = null;
  };
  for (const t of L) {
    const info = !t.act && !/^Not this one/.test(t.a);
    const sh = info ? shortOf(t) : null;
    if (t.act || (info && sh === null)) { flush(); out.push(t); continue; }
    const kind = info ? 'c' : 'r';
    let item = sh as string;
    if (!info) {
      const lab = t.q.replace(/\?$/, ''), core = lab.replace(/ up$/, '');
      const full = strip(t.a);
      let why = full;
      const i = why.toLowerCase().indexOf(core.toLowerCase());
      if (i >= 0) why = (why.slice(0, i) + why.slice(i + core.length)).replace(/^\s*(is|are)\s+/, '').replace(/\s{2,}/g, ' ').trim();
      // "no Arcane Soul" would leave just "no": say the whole reason instead.
      item = /^(no|not)?$/i.test(why) ? full : `${lab} (${why})`;
    }
    if (!grp || grp.kind !== kind) { flush(); grp = { kind, items: [], area: [] }; }
    grp.items.push(item); grp.area.push(...t.area);
  }
  flush();
  return out;
}

/** Outlines the page areas the current step looks at (none once the answer shows). */
export function markFocus(steps: TutStep[], ti: number): void {
  document.querySelectorAll('.focus').forEach(e => e.classList.remove('focus'));
  if (ti < 1 || ti >= steps.length) return;
  steps[ti - 1].area.forEach(id => document.getElementById(id)?.classList.add('focus'));
}

export interface TutorView {
  steps: TutStep[];
  /** Steps showing; at steps.length the answer shows too. */
  ti: number;
  right: string;
  ruleText: string;
  name(a: string): string;
  icon(a: string): string;
  /** Key bound to an action, as the player reads it ('' if unbound). */
  key(a: string): string;
  /** "spell map" or "ability map". */
  mapName: string;
  /** Current "every check" setting, or undefined when the spec has no grouping. */
  detail?: boolean;
  /** The player's guess for this state, if any. */
  guess: string | null;
  /** Guesses made before the answer showed, this visit. */
  tally: { n: number; ok: number };
}

const MK: Record<string, string> = { y: '✓', n: '–', i: 'i' };

export function tutorHTML(v: TutorView): string {
  const { steps, ti, right } = v, fin = ti >= steps.length, total = steps.length;
  const pips = Array.from({ length: total }, (_, i) => `<i class="${i < ti - (fin ? 0 : 1) ? 'on' : i === ti - 1 ? 'cur' : ''}"></i>`).join('');
  const li = (t: TutStep, i: number) => `<li class="${fin ? '' : i === ti - 1 ? 'cur' : 'done'}"><span class="mk ${t.mk}">${MK[t.mk]}</span><span><b>${t.q}</b> ${t.a}</span></li>`;
  // Once the answer shows, the step that settled it is the answer box itself.
  const last = steps[total - 1], list = fin && last && last.act === right && last.mk === 'y' ? steps.slice(0, -1) : steps.slice(0, ti);
  const shown = list.map(li).join('');
  const ok = v.guess === right;
  let h = `<div class="tuthd"><h3>${fin ? 'The answer' : ti ? `Check ${ti} of ${total}` : 'Read the state'}</h3><span class="tpips" aria-hidden="true">${pips}</span></div>`;
  if (!ti) h += `<p class="tprompt">What would you cast? Press its key or click it to guess, or press <kbd>Enter</kbd> to go check by check.</p>`;
  else if (fin && v.guess && ok && shown) h += `<details class="tall"><summary>The checks behind it</summary><ol class="tsteps">${shown}</ol></details>`;
  else if (shown) h += `<ol class="tsteps">${shown}</ol>`;
  if (fin) {
    const k = v.key(right);
    h += `<div class="tfinal${v.guess ? (ok ? ' gok' : ' gno') : ''}">`
      + (v.guess ? `<p class="tguess">${ok ? '✓ Your guess was right.' : `✗ You guessed ${v.name(v.guess)}.`}</p>` : '')
      + `<div class="tans"><span class="aic">${v.icon(right)}</span><div><b>${v.name(right)}</b>${k ? ` <kbd>${k}</kbd>` : ''}<p>${v.ruleText}</p></div></div></div>`;
  }
  h += `<div class="row tbtns">` + (fin
    ? `<button class="btn pri" id="tNext">Next state <kbd>Enter</kbd></button><button class="btn" id="tMap">Open on the ${v.mapName}</button>`
    : `<button class="btn pri" id="tStep">${ti ? 'Next check' : 'Start'} <kbd>Enter</kbd></button><button class="btn" id="tAll">Skip to the answer</button>`) + `</div>`;
  const foot = [v.tally.n ? `Guesses right: ${v.tally.ok} of ${v.tally.n}` : 'Not scored'];
  if (fin && v.detail !== undefined) foot.push(`<button class="tlink" id="tDet">${v.detail ? 'Group the checks' : 'Show every check'}</button>`);
  return h + `<p class="tfoot">${foot.join(' · ')}</p>`;
}
