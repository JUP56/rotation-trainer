import { $, RM } from '../core/util';
import { ready } from './particles';
import { projectile, burstFx, OWN, groundNova, lightning, ray, fall, ground, gather, empower, type Col, type Imp } from './spells';

/**
 * Spell effects: projectiles, impact bursts, novas and floating text, drawn in the HUD's #fct
 * layer. Projectiles and particles go on a canvas (render/particles.ts, looks in render/spells.ts);
 * impact shapes such as slashes are DOM elements with CSS animations, and the DOM projectiles are
 * the fallback when a canvas can't be made. See FxRenderer in ./types.ts.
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
/** Runs `f` after `ms`, unless the player asked for reduced motion or the canvas can't draw. */
const later = (ms: number, f: () => void) => { if (!RM.matches && ready()) setTimeout(f, ms); };
export function burst(np: Element, cls: string, delay = 0, shake = true): void {
  setTimeout(() => {
    const w = np.querySelector('.sprw'); if (!w) return;
    const fx = !RM.matches && ready() && burstFx(np, cls);
    if (!fx || !OWN.has(cls.split(/\s+/)[0])) { const e = document.createElement('span'); e.className = 'fxb ' + cls; w.appendChild(e); setTimeout(() => e.remove(), 1200); }
    if (shake) { np.classList.remove('hit'); void (np as HTMLElement).offsetWidth; np.classList.add('hit'); }
  }, delay);
}
export function bolt(cls: string, np: Element, dur: number, delay?: number, then?: () => void): void {
  setTimeout(() => {
    if (!RM.matches && ready()) return projectile(cls, np, dur, then);
    const L = fxLayer(), [x, y] = ctrOf(np, L.box), p = document.createElement('div'); p.className = 'proj ' + cls; L.layer.appendChild(p);
    const an = p.animate([{ transform: `translate(${L.ox}px,${L.oy}px) scale(.5)`, opacity: .6 }, { transform: `translate(${x}px,${y}px) scale(1)`, opacity: 1 }], { duration: dur, easing: 'cubic-bezier(.45,0,.9,.6)' });
    an.onfinish = () => { p.remove(); then && then(); };
  }, delay);
}
const NOVA: Record<string, Col> = { nova: 'arcane', storm: 'storm', spirit: 'spirit', lavanova: 'fire', frostnova: 'frost', holynova: 'holy', voidnova: 'void' };
export function nova(cls = 'nova'): void {
  const L = fxLayer(), e = document.createElement('div'); e.className = cls; e.style.left = L.ox + 'px'; e.style.top = (L.oy + 30) + 'px'; L.layer.appendChild(e); setTimeout(() => e.remove(), 900);
  later(0, () => groundNova(NOVA[cls.split(/\s+/).pop()!] || 'arcane'));
}
/** Lightning from the player, or from `from` to `np` for a chain (the DOM bolt glyph without a canvas). */
export function zap(np: Element, delay = 0, from?: Element, col?: Col): void {
  if (RM.matches) return; if (ready()) setTimeout(() => lightning(np, from, col), delay); else burst(np, 'b-zap', delay, false);
}
/** A held beam from the player to a nameplate (Void Ray). */
export const beam = (np: Element, dur: number, delay = 0, col?: Col) => later(delay, () => ray(np, dur, col));
/** A projectile falling onto a nameplate from above; `then` runs on impact (also without a canvas). */
export function drop(cls: string, np: Element, dur: number, imp: Imp, delay = 0, then?: () => void): void {
  if (!RM.matches && ready()) setTimeout(() => fall(cls, np, dur, imp, then), delay); else if (then) setTimeout(then, delay + dur);
}
/** A lingering ground effect under a nameplate. */
export const patch = (np: Element, dur: number, col: Col, delay = 0) => later(delay, () => ground(np, dur, col));
/** Souls or energy pulled from nameplates to the player. */
export const pull = (nps: Element[], col?: Col, delay = 0) => later(delay, () => gather(nps, col));
/** A burst of power around the player (big cooldowns). */
export const power = (col: Col, big = false, delay = 0) => later(delay, () => empower(col, big));
