import { $ } from '../core/util';

/**
 * DOM/CSS spell effects: projectiles, impact bursts, novas and floating text,
 * drawn in the HUD's #fct layer. This is the effects renderer the trainers use
 * today. A canvas renderer for richer animations can replace it by exporting
 * the same functions (see FxRenderer in ./types.ts).
 */
export function floatText(txt: string, cls: string): void {
  $('fct').querySelectorAll('.' + cls).forEach(e => e.remove());
  const hb = $('hudTop').getBoundingClientRect(), ab = ($('sao') && $('sao').offsetParent ? $('sao') : $('auras')).getBoundingClientRect();
  const el = document.createElement('div'); el.className = cls; el.textContent = txt;
  if (cls === 'ft') el.style.top = (ab.top - hb.top - 30) + 'px';
  $('fct').appendChild(el); setTimeout(() => el.remove(), 2100);
}
export function fxLayer() { const box = $('hudTop').getBoundingClientRect(), o = $('auras').getBoundingClientRect(); return { layer: $('fct'), box, ox: o.left + o.width / 2 - box.left, oy: o.top - box.top }; }
export function ctrOf(np: Element, box: DOMRect): [number, number] { const r = np.querySelector('.sprw')!.getBoundingClientRect(); return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]; }
export function burst(np: Element, cls: string, delay = 0, shake = true): void {
  setTimeout(() => {
    const w = np.querySelector('.sprw'); if (!w) return;
    const e = document.createElement('span'); e.className = 'fxb ' + cls; w.appendChild(e); setTimeout(() => e.remove(), 1200);
    if (shake) { np.classList.remove('hit'); void (np as HTMLElement).offsetWidth; np.classList.add('hit'); }
  }, delay);
}
export function bolt(cls: string, np: Element, dur: number, delay?: number, then?: () => void): void {
  setTimeout(() => {
    const L = fxLayer(), [x, y] = ctrOf(np, L.box), p = document.createElement('div'); p.className = 'proj ' + cls; L.layer.appendChild(p);
    const an = p.animate([{ transform: `translate(${L.ox}px,${L.oy}px) scale(.5)`, opacity: .6 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 }], { duration: dur, easing: 'cubic-bezier(.45,0,.9,.6)' });
    an.onfinish = () => { p.remove(); then && then(); };
  }, delay);
}
export function nova(cls = 'nova'): void { const L = fxLayer(), e = document.createElement('div'); e.className = cls; e.style.left = L.ox + 'px'; e.style.top = (L.oy + 30) + 'px'; L.layer.appendChild(e); setTimeout(() => e.remove(), 900); }
