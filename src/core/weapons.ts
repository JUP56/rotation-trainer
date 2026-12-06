import { lsGet, lsSet } from './storage';

/**
 * The weapons a Forever player holds, kept apart from the talent build: some rotation choices follow the weapon
 * (Mutilate needs two daggers, Backstab and Ambush a main-hand dagger, a Paladin's seal flips around 2.8 to 3.0 s,
 * a Hunter weaves with a two-hander and a bow). Plain data and helpers, no DOM, saved per spec.
 */
export type WeaponType = 'dagger' | 'fist' | 'sword' | 'axe' | 'mace' | 'twohand' | 'shield' | 'none';
export interface Weapons { mh: WeaponType; oh: WeaponType; /** main-hand swing speed in seconds */ speed: number; /** a bow, gun or crossbow */ ranged?: boolean }

export const WEAPON_LABEL: Record<WeaponType, string> = {
  dagger: 'Dagger', fist: 'Fist weapon', sword: 'One-hand sword', axe: 'One-hand axe', mace: 'One-hand mace',
  twohand: 'Two-hander', shield: 'Shield', none: 'Nothing',
};
export const SPEED_MIN = 1.2, SPEED_MAX = 4;

const TYPES = Object.keys(WEAPON_LABEL);
const clampSpeed = (s: number) => Math.min(SPEED_MAX, Math.max(SPEED_MIN, Math.round(s * 10) / 10));

/** Cleans anything read from storage; a bad value falls back to the spec's default. */
export function sanitize(x: unknown, def: Weapons): Weapons {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, unknown>;
  const t = (v: unknown, d: WeaponType) => (typeof v === 'string' && TYPES.includes(v) ? (v as WeaponType) : d);
  const speed = typeof o.speed === 'number' && isFinite(o.speed) ? clampSpeed(o.speed) : def.speed;
  const w: Weapons = { mh: t(o.mh, def.mh), oh: t(o.oh, def.oh), speed };
  if (typeof o.ranged === 'boolean') w.ranged = o.ranged; else if (def.ranged !== undefined) w.ranged = def.ranged;
  return w;
}
export const readWeapons = (key: string, def: Weapons): Weapons => {
  try { return sanitize(JSON.parse(lsGet('weapons.' + key) || 'null'), def); } catch { return def; }
};
export const writeWeapons = (key: string, w: Weapons | null): void => { lsSet('weapons.' + key, w ? JSON.stringify(w) : ''); };

export const mainDagger = (w: Weapons): boolean => w.mh === 'dagger';
export const bothDaggers = (w: Weapons): boolean => w.mh === 'dagger' && w.oh === 'dagger';
export const twoHanded = (w: Weapons): boolean => w.mh === 'twohand';
export const dualWield = (w: Weapons): boolean => w.mh !== 'twohand' && w.mh !== 'none' && w.oh !== 'none' && w.oh !== 'shield';
