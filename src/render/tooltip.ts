/**
 * Game-style spell tooltips: hover (or keyboard-focus) an element and a dark panel
 * follows it with the spell's name, key, cast time, cooldown and description.
 * The engine supplies a lookup; this file only draws.
 */
export interface SpellTip {
  name: string;
  /** Key label shown top right, e.g. "s1". */
  key?: string;
  /** Resource cost line, e.g. "2% of base mana". */
  cost?: string;
  /** Range line, e.g. "40 yd range". */
  range?: string;
  /** Cast time in seconds; 0 is "Instant cast". */
  cast?: number;
  /** Cooldown in seconds, shown on the right of the cast line. */
  cd?: number;
  desc?: string;
}

const fmtCd = (s: number): string => (s >= 60 ? `${+(s / 60).toFixed(1)} min cooldown` : `${s} sec cooldown`);
const esc = (t: string): string => t.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function tipHTML(t: SpellTip): string {
  const cast = t.cast === undefined ? '' : t.cast === 0 ? 'Instant' : `${t.cast} sec cast`;
  const cd = t.cd && t.cd > 1 ? fmtCd(t.cd) : '';
  return `<div class="tt-head"><b>${esc(t.name)}</b>${t.key ? `<span>${esc(t.key)}</span>` : ''}</div>`
    + (t.cost ? `<div class="tt-l">${esc(t.cost)}</div>` : '')
    + (t.range || cast ? `<div class="tt-2"><span>${esc(t.range || '')}</span><span>${esc(cast)}</span></div>` : '')
    + (cd ? `<div class="tt-2"><span></span><span>${cd}</span></div>` : '')
    + (t.desc ? `<div class="tt-d">${esc(t.desc)}</div>` : '');
}

/** Show a tooltip for any `selector` element under `root`; `lookup` maps it to the tip content. */
export function mountTooltips(root: HTMLElement, selector: string, lookup: (el: HTMLElement) => SpellTip | null): void {
  const box = document.createElement('div');
  box.className = 'gtip';
  box.setAttribute('role', 'tooltip');
  box.hidden = true;
  document.body.appendChild(box);
  let cur: HTMLElement | null = null;
  const place = (el: HTMLElement, x?: number, y?: number): void => {
    const r = el.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight;
    let left = x === undefined ? r.left + r.width / 2 - w / 2 : x + 14;
    let top = (y === undefined ? r.top : y) - h - 12;
    if (top < 6) top = (y === undefined ? r.bottom : y + 22) + 8;
    left = Math.max(6, Math.min(left, window.innerWidth - w - 6));
    box.style.left = left + 'px';
    box.style.top = top + 'px';
  };
  const show = (el: HTMLElement, x?: number, y?: number): void => {
    const tip = lookup(el);
    if (!tip) { hide(); return; }
    cur = el;
    box.innerHTML = tipHTML(tip);
    box.hidden = false;
    place(el, x, y);
  };
  const hide = (): void => { cur = null; box.hidden = true; };
  root.addEventListener('pointerover', e => {
    if ((e as PointerEvent).pointerType === 'touch') return;
    const el = (e.target as HTMLElement).closest<HTMLElement>(selector);
    if (el && el !== cur) show(el, e.clientX, e.clientY);
  });
  root.addEventListener('pointermove', e => { if (cur && !box.hidden) place(cur, e.clientX, e.clientY); });
  root.addEventListener('pointerout', e => {
    const to = (e as PointerEvent).relatedTarget as Node | null;
    if (cur && !(to && cur.contains(to))) hide();
  });
  root.addEventListener('focusin', e => { const el = (e.target as HTMLElement).closest<HTMLElement>(selector); if (el) show(el); });
  root.addEventListener('focusout', hide);
  root.addEventListener('pointerdown', hide);
  window.addEventListener('scroll', hide, true);
}
