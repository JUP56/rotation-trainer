import { $ } from '../core/util';
import { GLOSSARY } from './learnGlossary';
import type { LearnContent, LearnSpell, SpellRole, AuraKind, Basis } from './learnTypes';

/**
 * The Learn page: one place that teaches a spec to a brand-new player, drawn from the spec's `learn.ts`.
 * Five short panels, one visible at a time (Start here, Spells, Procs and buffs, Rotation, Why it works),
 * plus the key list. A line is one sentence; the longer `more` text shows in a hover or tap pop-out, and
 * glossary words ("proc", "GCD") get the same pop-out. Lines that need a talent the player's imported
 * build lacks are greyed rather than hidden, so nobody wonders where a spell went.
 */

/** What the page needs from the engine. `has` says whether a talent is held (retail import; everything if no build). */
export interface LearnCtx {
  SP: Record<string, { c?: string; t?: string }>;
  TALENTS?: { set: { has(name: string): boolean }; saved: unknown };
  drawKeys: () => void;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const GROUPS: { title: string; blurb: string; roles: SpellRole[] }[] = [
  { title: 'Your rotation', blurb: 'The buttons you press over and over.', roles: ['builder', 'spender', 'filler', 'upkeep'] },
  { title: 'Big cooldowns', blurb: 'Press on a timer, usually together.', roles: ['cooldown'] },
  { title: 'Stay alive, stop casts', blurb: 'Press when the fight asks for it.', roles: ['defensive', 'interrupt'] },
  { title: 'Utility and movement', blurb: 'Useful, but not part of the damage loop.', roles: ['utility', 'movement'] },
];
const ROLE_NAME: Record<SpellRole, string> = { builder: 'Builder', spender: 'Spender', filler: 'Filler', cooldown: 'Cooldown', defensive: 'Defensive', interrupt: 'Interrupt', utility: 'Utility', movement: 'Movement', upkeep: 'Upkeep' };
const KIND_NAME: Record<AuraKind, string> = { proc: 'Proc', passive: 'Passive', buff: 'Buff', debuff: 'Debuff', resource: 'Resource' };
const PANELS: [string, string][] = [['start', 'Start here'], ['spells', 'Spells'], ['procs', 'Procs and buffs'], ['rot', 'Rotation'], ['why', 'Why it works'], ['keys', 'Keys']];

/** Glossary words become hover or tap pop-outs, the first time each shows in a panel. */
function glossary(extra: { term: string; meaning: string }[] | undefined) {
  const list = [...GLOSSARY, ...(extra ?? [])];
  const pats: { re: string; i: number }[] = [];
  list.forEach(({ term }, i) => {
    const inner = /\(([^)]*)\)/.exec(term)?.[1];
    const all = (inner ? [term.replace(/\s*\(.*\)/, ''), inner] : [term]).flatMap(t => t.split(/ and | \/ /)).map(x => x.trim()).filter(Boolean);
    for (const f of all) pats.push({ re: f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), i });
  });
  pats.sort((a, b) => b.re.length - a.re.length);
  const rx = new RegExp(`\\b(${pats.map(p => p.re).join('|')})s?\\b`, 'gi');
  const idx = new Map(pats.map(p => [p.re.toLowerCase().replace(/\\/g, ''), p.i]));
  let seen = new Set<number>();
  return {
    list,
    reset: () => { seen = new Set(); },
    /** Escapes `text` and wraps the first use of each glossary word. */
    html(text: string) {
      return esc(text).replace(rx, (m, w: string) => {
        const i = idx.get(w.toLowerCase());
        if (i === undefined || seen.has(i)) return m;
        seen.add(i);
        return `<abbr class="gl" tabindex="0" data-g="${i}">${m}</abbr>`;
      });
    },
  };
}

export function mountLearn(L: LearnContent, ctx: LearnCtx) {
  const root = $('learnRoot');
  const gl = glossary(L.terms);
  const held = (needs?: string[]) => !needs || !ctx.TALENTS || needs.every(n => ctx.TALENTS!.set.has(n));
  const hasBuild = !!ctx.TALENTS?.saved;
  let nTip = 0;
  /** Pop-out bodies by id; the row only carries the id. */
  const tips = new Map<string, string>();
  const tip = (title: string, body: string, foot: string[]) => {
    const id = 'lt' + nTip++;
    tips.set(id, `<b>${esc(title)}</b>${body ? `<p>${gl.html(body)}</p>` : ''}${foot.map(f => `<p class="lf">${esc(f)}</p>`).join('')}`);
    return id;
  };
  const note = (b?: Basis) => (b === 'assumed' ? ["The trainer's own guess, not from a sim or the game files."] : b === 'unchecked' ? ['From a guide; not yet checked against the game files or a sim.'] : []);
  const notHeld = (needs?: string[]) => (held(needs) ? [] : [`Needs ${needs!.join(', ')}, which your imported build doesn't have.`]);
  const tag = (k?: string) => {
    const s = k && ctx.SP[k];
    return s ? `<span class="tag" style="background:${s.c ?? '#777'};color:${s.t ?? '#fff'}">${esc(k)}</span>` : '';
  };
  /** One list row: coloured key tag, name, one line, optional pill; `more` and notes live in the pop-out. */
  const row = (o: { key?: string; name: string; short: string; more?: string; pill?: string; needs?: string[]; basis?: Basis; foot?: string[] }) => {
    const id = tip(o.name, o.more ?? '', [...(o.foot ?? []), ...notHeld(o.needs), ...note(o.basis)]);
    const more = o.more || o.foot?.length || o.basis || !held(o.needs);
    return `<li class="lrow${held(o.needs) ? '' : ' off'}"${more ? ` tabindex="0" data-tip="${id}"` : ''}>${tag(o.key)}<span class="ln"><b>${esc(o.name)}</b>${o.basis === 'assumed' ? '<i class="lg" title="The trainer\'s own guess">guess</i>' : ''}<span>${gl.html(o.short)}</span></span>${o.pill ? `<em class="lp">${esc(o.pill)}</em>` : ''}${held(o.needs) ? '' : '<em class="lp lpoff">not in your build</em>'}</li>`;
  };

  const spellRows = (xs: LearnSpell[]) => xs.map(s => row({ key: s.key, name: s.name, short: s.short, more: s.more, pill: ROLE_NAME[s.role], needs: s.needs, basis: s.basis })).join('');

  const panelStart = () => {
    gl.reset();
    return `<p class="lpitch">${gl.html(L.pitch)}</p>
<h3>The whole job</h3><ol class="lbasics">${L.basics.map(b => `<li>${gl.html(b)}</li>`).join('')}</ol>
<div class="lcta"><a class="btn pri linkbtn" href="#practice">Start practicing</a><button type="button" class="btn" id="lGloss">Words you'll see</button></div>
<details class="lhow"><summary>How the Practice tab works</summary><p>Each round freezes one moment of a fight. Read the situation row, your buffs and procs, your resource and your cooldowns, then press the spell you would cast. You are told why it was right or wrong.</p><p><b>Drill</b> scores a whole fight. <b>Tutor</b> walks you through each moment one check at a time and isn't scored. <b>Hint</b> opens a map of how the answer changes with the situation (it counts as a hint if you open it before answering). <b>Review</b> shows an example opener. The gear holds the GCD timer, auto-advance and Practice versus Combat sim.</p></details>
<h3>What you're managing</h3><ul class="llist">${L.resources.map(r => row({ name: r.name, short: r.short, more: r.more, needs: r.needs, basis: r.basis, pill: 'Resource' })).join('')}</ul>
<p class="lbl lassume">${esc(L.talentAssumption)}${ctx.TALENTS ? (hasBuild ? ' Lines for talents your imported build lacks are greyed out.' : ' Import your build on the Talent build tab and lines for talents you don\'t have are greyed out.') : ''}</p>`;
  };
  const panelSpells = () => {
    gl.reset();
    return GROUPS.map(g => {
      const xs = L.spells.filter(s => g.roles.includes(s.role));
      return xs.length ? `<h3>${g.title}<small>${g.blurb}</small></h3><ul class="llist">${spellRows(xs)}</ul>` : '';
    }).join('') + '<p class="lbl">Lines marked ⓘ have more: hover or tap them.</p>' + (document.getElementById('spells-v') ? '<p><a class="btn" href="#spells">Which level do I get each spell?</a></p>' : '');
  };
  const panelProcs = () => {
    gl.reset();
    const byName = new Map<string, string>([...L.spells.map(s => [s.name, s.key ?? ''] as [string, string])]);
    const auras = L.auras.map(a => row({ name: a.name, short: a.short, more: a.more, pill: KIND_NAME[a.kind], needs: a.needs, basis: a.basis, foot: a.where ? [`Look for it: ${a.where}`] : [] })).join('');
    const ints = L.interactions.map(x => {
      const foot = [...notHeld(x.needs), ...note(x.basis)];
      const id = x.more || foot.length ? tip(x.title, x.more ?? '', foot) : '';
      return `<li class="lcard${held(x.needs) ? '' : ' off'}"${id ? ` tabindex="0" data-tip="${id}"` : ''}><b>${esc(x.title)}</b><span>${gl.html(x.short)}</span><span class="lchips">${x.involves.map(n => `<i>${tag(byName.get(n))}${esc(n)}</i>`).join('')}</span></li>`;
    }).join('');
    return `<h3>Procs and buffs you'll see<small>The pop-out says where to spot each one.</small></h3><ul class="llist">${auras}</ul><h3>How it fits together</h3><ul class="lcards">${ints}</ul>`;
  };
  const panelRot = () => {
    gl.reset();
    return `<p class="lpitch">${gl.html(L.rotation.idea)}</p>` + L.rotation.blocks.map(b => `<h3>${esc(b.title)}${b.note ? `<small>${gl.html(b.note)}</small>` : ''}</h3><p class="lbl">Read from the top and press the first line that applies.</p><ol class="lsteps">${b.steps.map(s => {
      const ok = held(s.needs);
      return `<li class="lstep${ok ? '' : ' off'}"><span class="lw">${gl.html(s.when)}</span><span class="lpr">${tag(s.key)}<b>${esc(s.press)}</b></span><span class="lwy">${gl.html(s.why)}${s.basis === 'assumed' ? ' <i class="lg">guess</i>' : ''}${ok ? '' : ` <i class="lg">needs ${esc(s.needs!.join(', '))}</i>`}</span></li>`;
    }).join('')}</ol>`).join('');
  };
  const panelWhy = () => {
    gl.reset();
    return L.whys.map(w => `<details class="lwhy${held(w.needs) ? '' : ' off'}"><summary>${esc(w.title)}</summary><p>${gl.html(w.text)}</p>${w.basis === 'assumed' ? '<p class="lbl">The trainer\'s own guess.</p>' : ''}</details>`).join('');
  };
  const panelKeys = () => `<p>These are the keys the practice bars use. Rebind any of them with <b>Key bindings</b> on the Practice tab.</p><div class="keygrid" id="keys"></div>`;

  const builders: Record<string, () => string> = { start: panelStart, spells: panelSpells, procs: panelProcs, rot: panelRot, why: panelWhy, keys: panelKeys };
  root.innerHTML = `<div class="ltabs" role="tablist" aria-label="Learn sections">${PANELS.map(([k, n], i) => `<button type="button" role="tab" id="lt-${k}" aria-controls="lp-${k}" aria-selected="${i === 0}" data-p="${k}">${n}</button>`).join('')}</div>` +
    PANELS.map(([k], i) => `<div class="lpanel" role="tabpanel" id="lp-${k}" aria-labelledby="lt-${k}"${i ? ' hidden' : ''}>${builders[k]()}</div>`).join('') +
    `<dialog class="lgloss" id="lGlossD"><form method="dialog"><button class="popx" aria-label="Close">×</button></form><h3>Words you'll see</h3><dl>${gl.list.map(g => `<dt>${esc(g.term)}</dt><dd>${esc(g.meaning)}</dd>`).join('')}</dl></dialog>`;

  const tabs = [...root.querySelectorAll<HTMLElement>('.ltabs button')];
  const show = (k: string) => {
    tabs.forEach(b => b.setAttribute('aria-selected', String(b.dataset.p === k)));
    root.querySelectorAll<HTMLElement>('.lpanel').forEach(p => { p.hidden = p.id !== 'lp-' + k; });
    hide();
  };
  root.querySelector('.ltabs')!.addEventListener('click', e => { const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (b) show(b.dataset.p!); });
  root.querySelector('.ltabs')!.addEventListener('keydown', e => {
    const ev = e as KeyboardEvent; const i = tabs.findIndex(b => b.getAttribute('aria-selected') === 'true');
    const j = ev.key === 'ArrowRight' ? i + 1 : ev.key === 'ArrowLeft' ? i - 1 : -1;
    if (j >= 0) { ev.preventDefault(); const b = tabs[(j + tabs.length) % tabs.length]; b.focus(); show(b.dataset.p!); }
  });
  $('lGloss').onclick = () => ($('lGlossD') as HTMLDialogElement).showModal();
  $('lGlossD').addEventListener('click', e => { if (e.target === e.currentTarget) ($('lGlossD') as HTMLDialogElement).close(); });

  /* the hover / tap pop-out (one element, moved to whatever is pointed at) */
  const pop = document.createElement('div');
  pop.className = 'lpop'; pop.role = 'tooltip'; pop.hidden = true;
  document.body.appendChild(pop);
  let anchor: HTMLElement | null = null;
  function hide() { pop.hidden = true; anchor = null; }
  function place(el: HTMLElement, html: string) {
    anchor = el; pop.innerHTML = html; pop.hidden = false;
    const r = el.getBoundingClientRect();
    /* rows: open in the empty space to the right (never over the rows below), narrowing the pop-out to fit if it has at least 240px; otherwise below/above */
    const side = el.classList.contains('lrow') || el.classList.contains('lcard');
    const edge = side ? (el.closest('.llist,.lcards') ?? el).getBoundingClientRect().right : 0;
    const room = innerWidth - edge - 24;
    const beside = side && room >= 240;
    const w = beside ? Math.min(340, room) : Math.min(340, innerWidth - 24);
    pop.style.width = w + 'px';
    const h = pop.offsetHeight;
    if (beside) {
      pop.style.left = edge + 12 + 'px';
      pop.style.top = Math.min(Math.max(8, r.top), innerHeight - h - 8) + 'px';
      return;
    }
    pop.style.left = Math.min(Math.max(12, r.left + 16), innerWidth - w - 12) + 'px';
    pop.style.top = (r.bottom + 6 + h < innerHeight - 8 || r.top - h - 6 < 8 ? r.bottom + 6 : r.top - h - 6) + 'px';
  }
  const bodyOf = (el: HTMLElement) => el.dataset.tip ? tips.get(el.dataset.tip) : el.dataset.g ? `<b>${esc(gl.list[+el.dataset.g].term)}</b><p>${esc(gl.list[+el.dataset.g].meaning)}</p>` : undefined;
  const target = (e: Event) => (e.target as HTMLElement).closest?.<HTMLElement>('[data-tip],[data-g]') ?? null;
  root.addEventListener('pointerover', e => { if ((e as PointerEvent).pointerType !== 'mouse') return; const t = target(e); const b = t && bodyOf(t); if (t && b) place(t, b); else if (!pop.contains(e.target as Node)) hide(); });
  root.addEventListener('pointerleave', hide);
  root.addEventListener('focusin', e => { const t = target(e); const b = t && bodyOf(t); if (t && b) place(t, b); else hide(); });
  root.addEventListener('focusout', hide);
  root.addEventListener('click', e => { const t = target(e); const b = t && bodyOf(t); if (!t || !b) return; if (anchor === t && !pop.hidden && (e as PointerEvent).pointerType !== 'mouse') hide(); else place(t, b); });
  addEventListener('scroll', hide, { passive: true });
  addEventListener('hashchange', hide);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });

  ctx.drawKeys();
  return {
    /** Adds a card to the Sources pop-out listing where this page's text comes from. */
    sources(into: HTMLElement) {
      const c = document.createElement('div');
      c.className = 'card';
      c.innerHTML = `<h3>Where the Learn text comes from</h3><ul>${L.sources.map(s => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.name)}</a>` : esc(s.name)}<span>${esc(s.usedFor)}</span></li>`).join('')}</ul>`;
      into.appendChild(c);
    },
  };
}
