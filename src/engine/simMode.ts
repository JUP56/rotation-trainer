import { lsGet, lsSet } from '../core/storage';

/**
 * The two ways to play the trainer, shared by every spec and saved in localStorage.
 * "practice" is the training dummy: no interrupts, movement or defensive prompts, so
 * it is pure rotation (the default). "combat" is the fight simulation, where enemies
 * cast, you have to move and you take damage.
 */
export type SimMode = 'practice' | 'combat';
export const SIM_MODES: Record<SimMode, { name: string; blurb: string }> = {
  practice: { name: 'Practice', blurb: 'Training dummy: nothing to interrupt, no movement, no damage taken. Pure rotation.' },
  combat: { name: 'Combat sim', blurb: 'A live fight: enemies cast, you have to move, you take damage and need defensives.' },
};
const KEY = 'simMode';

export function loadSimMode(): SimMode {
  return lsGet(KEY) === 'combat' ? 'combat' : 'practice';
}

export function saveSimMode(m: SimMode): boolean {
  return lsSet(KEY, m);
}

/** Storage-key prefix that keeps each mode's session, best streak and saved fight apart. Combat sim keeps the original keys, so earlier history stays there. */
export const modeKeyPrefix = (m: SimMode): string => (m === 'practice' ? 'p.' : '');

/** Event rates (movement, damage, casts, positioning) with every rate zeroed, for the training dummy. */
export function quiet<T extends Record<string, number>>(rates: T): T {
  return Object.fromEntries(Object.keys(rates).map(k => [k, 0])) as T;
}
