import { $ } from '../core/util';
import { SPEED_MAX, SPEED_MIN, WEAPON_LABEL, type Weapons, type WeaponType, writeWeapons } from '../core/weapons';

export interface WeaponSetup {
  /** storage key, usually the spec id */
  key: string;
  def: Weapons;
  w: Weapons;
  /** what the current weapons mean for this spec's rotation; null when nothing changes */
  note: (w: Weapons) => string | null;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const opts = (types: WeaponType[], sel: WeaponType) => types.map(t => `<option value="${t}"${t === sel ? ' selected' : ''}>${WEAPON_LABEL[t]}</option>`).join('');

/**
 * The "Your weapons" card at the top of the Build tab. Moving the controls only previews what it means; "Use these
 * weapons" saves them and reloads the page, as importing talents does (each trainer owns a lot of state).
 * Independent of the talent build.
 */
export function mountWeaponPanel(S: WeaponSetup): void {
  const host = document.querySelector('[data-view="build"]');
  if (!host) return;
  const el = document.createElement('div');
  el.className = 'card'; el.id = 'weaponCard';
  const { w } = S;
  const note = S.note(w);
  el.innerHTML = `<h3>Your weapons</h3>
<div class="tbrow"><label>Main hand <select id="wMh">${opts(['dagger', 'fist', 'sword', 'axe', 'mace', 'twohand'], w.mh)}</select></label>
<label>Off hand <select id="wOh">${opts(['dagger', 'fist', 'sword', 'axe', 'mace', 'shield', 'none'], w.oh)}</select></label>
<label>Main-hand speed <input type="range" id="wSp" min="${SPEED_MIN}" max="${SPEED_MAX}" step="0.1" value="${w.speed}" aria-describedby="wSpV"><output id="wSpV">${w.speed.toFixed(1)} s</output></label></div>
<p class="${note ? 'tbwarn' : 'lbl'}" id="wNote" role="status">${esc(note ?? 'Your weapons don\'t change this rotation.')}</p>
<div class="tbrow"><button type="button" id="wApply">Use these weapons</button><button type="button" id="wReset"${JSON.stringify(w) === JSON.stringify(S.def) ? ' hidden' : ''}>Back to the default</button></div>
<p class="lbl">Some presses depend on what you hold, so the trainer asks. It is saved on this device and has nothing to do with your talents.</p>`;
  host.prepend(el);
  const mh = $<HTMLSelectElement>('wMh'), oh = $<HTMLSelectElement>('wOh'), sp = $<HTMLInputElement>('wSp');
  const read = (): Weapons => ({ ...w, mh: mh.value as WeaponType, oh: mh.value === 'twohand' ? 'none' : (oh.value as WeaponType), speed: +sp.value });
  const preview = () => { const n = S.note(read()); $('wSpV').textContent = (+sp.value).toFixed(1) + ' s'; $('wNote').textContent = n ?? 'Your weapons don\'t change this rotation.'; $('wNote').className = n ? 'tbwarn' : 'lbl'; };
  [mh, oh, sp].forEach(c => c.addEventListener('input', preview));
  $('wApply').addEventListener('click', () => { writeWeapons(S.key, read()); location.reload(); });
  $('wReset').addEventListener('click', () => { writeWeapons(S.key, null); location.reload(); });
}
