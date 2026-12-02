import { lsGet, lsSet } from '../core/storage';

/** Keys the trainers use for their own controls; spells can't take them. */
export const RESERVED_KEYS = ['H', 'ENTER', ' ', 'ESCAPE', 'TAB'];

/**
 * Turns a key event into the string bindings are stored as: "1", "Q",
 * "SHIFT+1", "CTRL+Q". Without modifiers it is the typed character,
 * upper-cased, so it follows the player's keyboard layout. With modifiers it
 * uses the physical key, since Shift+1 types "!" on most layouts.
 */
export function keyOfEvent(e: KeyboardEvent): string {
  const mods = [e.ctrlKey && 'CTRL', e.altKey && 'ALT', e.shiftKey && 'SHIFT'].filter(Boolean);
  if (!mods.length || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt') return e.key.toUpperCase();
  const base = /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : e.key.toUpperCase();
  return [...mods, base].join('+');
}

export interface Keybinds {
  /** Key bound to an action (spell id), or '' if unbound. */
  keyOf(action: string): string;
  /** Action bound to a key, if any. */
  actionFor(key: string): string | undefined;
  /** Bind a key; an action that had this key before is left unbound. */
  set(action: string, key: string): void;
  /** Back to the spec's default keys. */
  reset(): void;
  /** Called after every change, e.g. to redraw the action bar. */
  onChange(cb: () => void): void;
  defaults: Readonly<Record<string, string>>;
}

/**
 * Per-spec key bindings, saved in localStorage under `<ns>keys`. Only the
 * player's changes are stored, so new spells added to a spec pick up their
 * default keys automatically.
 */
export function createKeybinds(ns: string, defaults: Record<string, string>): Keybinds {
  const storeKey = ns + 'keys';
  let overrides: Record<string, string> = {};
  try { overrides = JSON.parse(lsGet(storeKey) || '{}') || {}; } catch { overrides = {}; }
  const listeners: (() => void)[] = [];
  const current = (): Record<string, string> => ({ ...defaults, ...overrides });
  const save = () => {
    lsSet(storeKey, JSON.stringify(overrides));
    listeners.forEach(cb => cb());
  };
  return {
    defaults,
    keyOf: a => current()[a] ?? '',
    actionFor: k => Object.entries(current()).find(([, v]) => v && v === k)?.[0],
    set(action, key) {
      key = key.toUpperCase();
      if (RESERVED_KEYS.includes(key)) throw new Error(`${key} is reserved by the trainer`);
      for (const [a, v] of Object.entries(current())) if (v === key && a !== action) overrides[a] = '';
      overrides[action] = key;
      save();
    },
    reset() { overrides = {}; save(); },
    onChange(cb) { listeners.push(cb); },
  };
}
