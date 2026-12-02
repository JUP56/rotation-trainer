import { lsGet, lsSet } from '../core/storage';

/**
 * The practice decision timer ("GCD timer"). 0 is off. 1 s is game speed: the
 * global cooldown is 1.5 s before Haste and close to 1 s at the Haste players run.
 * The slower settings are for learning. The choice is shared by every spec.
 */
export const GCD_SPEEDS = [0, 1000, 2000, 4000];
const KEY = 'gcdMs';

export function loadGcd(): number {
  const v = Number(lsGet(KEY));
  return GCD_SPEEDS.includes(v) ? v : 0;
}

/** The next setting after `ms` (off → 1 s → 2 s → 4 s → off), saved. */
export function nextGcd(ms: number): number {
  const n = GCD_SPEEDS[(GCD_SPEEDS.indexOf(ms) + 1) % GCD_SPEEDS.length];
  lsSet(KEY, String(n));
  return n;
}

export function gcdLabel(ms: number): string {
  return 'GCD timer: ' + (ms === 0 ? 'off' : ms === 1000 ? '1 s (game speed)' : `${ms / 1000} s`);
}
