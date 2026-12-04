/** Original stylized 2D enemy art (inline SVG, 60x62 box). One drawing per enemy type, shaded
 *  with a top-left light, a ground shadow and a rim light for a 3D look. Drawn from scratch;
 *  nothing here is copied from game models. Styling hooks (see practice-hud.css):
 *  `.cg` is a glow that shows while the enemy casts, `.ey` are eyes that brighten with it,
 *  `.bd` is the body that breathes when idle. */

export type EnemyKind = 'dummy' | 'boss' | 'caster' | 'grunt' | 'council';

const OUT = '#0b0812';
const G = (id: string, a: string, b: string, c: string) =>
  `<radialGradient id="${id}" cx="36%" cy="26%" r="85%"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const SHADOW = '<ellipse cx="30" cy="58.5" rx="19" ry="3.4" fill="#000" opacity=".5"/>';
const GLOW = (col: string, cy = 30) =>
  `<circle class="cg" cx="30" cy="${cy}" r="26" fill="${col}"/>`;
const svg = (defs: string, body: string) =>
  `<svg class="spr" viewBox="0 0 60 62" aria-hidden="true"><defs>${defs}</defs>${body}</svg>`;

const ART: Record<EnemyKind, string> = {
  // Wooden training dummy: post, canvas torso with painted rings, crossbar arms, stone base.
  dummy: svg(
    G('edW', '#c9a26a', '#8a6236', '#4a3119') + G('edC', '#e9dcb8', '#b9a574', '#6e5f3c')
      + G('edS', '#9a948c', '#5c5851', '#2e2b27'),
    SHADOW
      + `<path d="M13 57c0-4 7-6 17-6s17 2 17 6c0 2-7 3-17 3s-17-1-17-3z" fill="url(#edS)" stroke="${OUT}" stroke-width="1.4"/>`
      + `<rect x="26" y="40" width="8" height="13" fill="url(#edW)" stroke="${OUT}" stroke-width="1.4"/>`
      + `<g class="bd"><rect x="8" y="26" width="44" height="6" rx="3" fill="url(#edW)" stroke="${OUT}" stroke-width="1.4"/>`
      + `<path d="M17 14c0-4 5-7 13-7s13 3 13 7v26c0 3-6 5-13 5s-13-2-13-5z" fill="url(#edC)" stroke="${OUT}" stroke-width="1.5"/>`
      + `<ellipse cx="30" cy="25" rx="9.5" ry="9" fill="none" stroke="#a3322f" stroke-width="2.2"/>`
      + `<ellipse cx="30" cy="25" rx="5" ry="4.6" fill="none" stroke="#a3322f" stroke-width="2.2"/>`
      + `<circle cx="30" cy="25" r="1.6" fill="#a3322f"/>`
      + `<path d="M20 11c3-2 7-3 10-3" fill="none" stroke="#fff" stroke-width="1.3" opacity=".35" stroke-linecap="round"/>`
      + `<path d="M43 14v26" stroke="#000" stroke-width="2" opacity=".22"/></g>`,
  ),
  // Raid boss: a hulking horned brute with shoulder spikes, a chest rune and burning eyes.
  boss: svg(
    G('ebB', '#8a4a58', '#4a1f2e', '#1c0c14') + G('ebH', '#a35b66', '#5a2434', '#220d16'),
    GLOW('#ff5a3c') + SHADOW
      + `<g class="bd"><path d="M7 56c-4-16 0-30 10-34 5-2 21-2 26 0 10 4 14 18 10 34z" fill="url(#ebB)" stroke="${OUT}" stroke-width="1.8"/>`
      + `<path d="M8 28l-6-9 11 3zM52 28l6-9-11 3z" fill="#d9ccb0" stroke="${OUT}" stroke-width="1.1"/>`
      + `<path d="M5 33c-4 6-3 14 0 20M55 33c4 6 3 14 0 20" fill="none" stroke="#2a1019" stroke-width="7" stroke-linecap="round"/>`
      + `<circle cx="30" cy="20" r="11.5" fill="url(#ebH)" stroke="${OUT}" stroke-width="1.8"/>`
      + `<path d="M21 12L13 1l3 14zM39 12L47 1l-3 14z" fill="#e8dcc0" stroke="${OUT}" stroke-width="1.1"/>`
      + `<path d="M22 20l6 2M38 20l-6 2" stroke="${OUT}" stroke-width="2.2" stroke-linecap="round"/>`
      + `<ellipse class="ey" cx="25" cy="22" rx="2.7" ry="1.6" fill="#ff7a2a"/><ellipse class="ey" cx="35" cy="22" rx="2.7" ry="1.6" fill="#ff7a2a"/>`
      + `<path d="M24 28q6 4 12 0" fill="none" stroke="${OUT}" stroke-width="1.6" stroke-linecap="round"/>`
      + `<path class="ey" d="M30 36l4 6-4 6-4-6z" fill="#ff7a2a" stroke="${OUT}" stroke-width="1"/>`
      + `<path d="M19 17c3-3 8-4 12-4" fill="none" stroke="#fff" stroke-width="1.3" opacity=".22" stroke-linecap="round"/></g>`,
  ),
  // Caster add: a hooded robed figure hovering over the ground, holding a staff with an orb.
  caster: svg(
    G('ecR', '#6f5aa8', '#3a2c6a', '#171030') + G('ecO', '#f2e8ff', '#b79cff', '#6a45d6'),
    GLOW('#a78bfa', 28) + SHADOW
      + `<g class="bd"><path d="M13 55c2-16 3-27 9-33 3-3 13-3 16 0 6 6 7 17 9 33-6 3-28 3-34 0z" fill="url(#ecR)" stroke="${OUT}" stroke-width="1.7"/>`
      + `<path d="M22 25c0-8 4-14 8-14s8 6 8 14c0 4-4 7-8 7s-8-3-8-7z" fill="#120b24" stroke="${OUT}" stroke-width="1.4"/>`
      + `<ellipse class="ey" cx="26.5" cy="24" rx="2" ry="1.3" fill="#e6c8ff"/><ellipse class="ey" cx="33.5" cy="24" rx="2" ry="1.3" fill="#e6c8ff"/>`
      + `<path d="M19 20c2-6 6-9 11-9" fill="none" stroke="#fff" stroke-width="1.3" opacity=".25" stroke-linecap="round"/>`
      + `<path d="M17 42c-3 3-4 7-3 10M43 42c3 3 4 7 3 10" fill="none" stroke="#2d2352" stroke-width="5" stroke-linecap="round"/>`
      + `<path d="M48 8v46" stroke="#5b4326" stroke-width="2.4" stroke-linecap="round"/>`
      + `<circle class="ey" cx="48" cy="8" r="4.6" fill="url(#ecO)" stroke="${OUT}" stroke-width="1.2"/></g>`,
  ),
  // Pack mob: a hunched green brute with a club, small and sturdy.
  grunt: svg(
    G('egB', '#7fae6a', '#41703a', '#1a3318') + G('egC', '#9b7a4a', '#6a4a26', '#33220f'),
    GLOW('#ff4d4d', 32) + SHADOW
      + `<g class="bd"><path d="M12 56c-2-12 0-22 8-27 5-3 15-3 20 0 8 5 10 15 8 27z" fill="url(#egB)" stroke="${OUT}" stroke-width="1.7"/>`
      + `<path d="M14 40c-4 3-5 8-3 12M46 40c4 3 5 8 3 12" fill="none" stroke="#33602f" stroke-width="5" stroke-linecap="round"/>`
      + `<circle cx="30" cy="23" r="10" fill="url(#egB)" stroke="${OUT}" stroke-width="1.7"/>`
      + `<path d="M21 17l-6-6 10 3zM39 17l6-6-10 3z" fill="#b6d79b" stroke="${OUT}" stroke-width="1"/>`
      + `<ellipse class="ey" cx="26" cy="23" rx="2.3" ry="1.5" fill="#ffd84a"/><ellipse class="ey" cx="34" cy="23" rx="2.3" ry="1.5" fill="#ffd84a"/>`
      + `<path d="M25 29l2 2 2-2 2 2 2-2 2 2" fill="none" stroke="#f1ead2" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<path d="M22 17c3-2 6-3 9-3" fill="none" stroke="#fff" stroke-width="1.2" opacity=".25" stroke-linecap="round"/>`
      + `<path d="M50 52L46 28" stroke="url(#egC)" stroke-width="5" stroke-linecap="round"/><circle cx="45.5" cy="25" r="5" fill="url(#egC)" stroke="${OUT}" stroke-width="1.3"/></g>`,
  ),
  // Council member: an armoured knight in steel blue with a plumed helm; reads apart from the lone boss.
  council: svg(
    G('enA', '#8fb1cf', '#46657f', '#1a2a3a') + G('enP', '#e9b44c', '#b9791f', '#6a3f0a'),
    GLOW('#5ad1ff', 28) + SHADOW
      + `<g class="bd"><path d="M12 56c-1-14 1-24 8-29 5-3 15-3 20 0 7 5 9 15 8 29z" fill="url(#enA)" stroke="${OUT}" stroke-width="1.7"/>`
      + `<path d="M30 30v26M21 36h18" stroke="${OUT}" stroke-width="1.3" opacity=".45"/>`
      + `<circle cx="30" cy="38" r="3.2" fill="url(#enP)" stroke="${OUT}" stroke-width="1"/>`
      + `<ellipse cx="14" cy="32" rx="6" ry="4.6" fill="url(#enA)" stroke="${OUT}" stroke-width="1.4"/><ellipse cx="46" cy="32" rx="6" ry="4.6" fill="url(#enA)" stroke="${OUT}" stroke-width="1.4"/>`
      + `<path d="M19 22c0-8 4-13 11-13s11 5 11 13v5H19z" fill="url(#enA)" stroke="${OUT}" stroke-width="1.7"/>`
      + `<path d="M30 9c-2-5 2-9 8-8-3 2-3 5-2 8z" fill="url(#enP)" stroke="${OUT}" stroke-width="1"/>`
      + `<rect x="22" y="20" width="16" height="3.4" rx="1.4" fill="#0a1018"/><rect class="ey" x="23.4" y="20.9" width="13.2" height="1.6" fill="#7fe3ff"/>`
      + `<path d="M22 14c2-3 5-4 8-4" fill="none" stroke="#fff" stroke-width="1.3" opacity=".35" stroke-linecap="round"/></g>`,
  ),
};

/** Pick the art for an enemy from its name and boss flag. */
export function enemyKind(m: { n: string; boss?: number }): EnemyKind {
  if (/dummy/i.test(m.n)) return 'dummy';
  if (/^council/i.test(m.n)) return 'council';
  if (m.n === 'Add') return 'caster';
  if (m.boss) return 'boss';
  return 'grunt';
}

export const enemyArt = (m: { n: string; boss?: number }): string => ART[enemyKind(m)];
