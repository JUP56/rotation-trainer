import { lsGet, lsSet } from '../core/storage';

/** Keys the trainers use for their own controls; spells can't take them. */
export const RESERVED_KEYS = ['H', 'ENTER', ' ', 'ESCAPE', 'TAB'];

/**
 * Combos the browser keeps for itself (closing or switching tabs, full
 * screen), so a page never sees them. Binding one would leave a dead button.
 */
const BROWSER_KEYS = /^(CTRL\+(SHIFT\+)?[WTN1-9]|CTRL\+(SHIFT\+)?TAB|CTRL\+PAGE(UP|DOWN)|ALT\+F4|F11|ALT\+(ARROWLEFT|ARROWRIGHT))$/;

const MODS = ['CTRL', 'ALT', 'SHIFT'];
/** Punctuation by physical key, so Shift+' is SHIFT+' rather than SHIFT+". */
const PUNCT: Record<string, string> = { Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: "'", Backquote: '`', Comma: ',', Period: '.', Slash: '/' };
const esc = (t: string) => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const modsOf = (e: MouseEvent | KeyboardEvent) =>
  [e.ctrlKey && 'CTRL', e.altKey && 'ALT', e.shiftKey && 'SHIFT'].filter(Boolean) as string[];

/**
 * Turns a key event into the string bindings are stored as: "1", "Q",
 * "SHIFT+1", "CTRL+Q". Without modifiers it is the typed character,
 * upper-cased, so it follows the player's keyboard layout. With modifiers it
 * uses the physical key, since Shift+1 types "!" on most layouts.
 */
export function keyOfEvent(e: KeyboardEvent): string {
  const mods = modsOf(e);
  if (!mods.length || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt') return e.key.toUpperCase();
  const base = /^Digit\d$/.test(e.code) ? e.code.slice(5) : /^Key[A-Z]$/.test(e.code) ? e.code.slice(3) : PUNCT[e.code] ?? e.key.toUpperCase();
  return [...mods, base].join('+');
}

/** True for a press of Shift, Ctrl, Alt or Meta on its own. */
export const isModifierOnly = (e: KeyboardEvent) => ['Shift', 'Control', 'Alt', 'Meta', 'AltGraph', 'OS'].includes(e.key);

/** Middle and side mouse buttons, as the game names them: BUTTON3, BUTTON4, BUTTON5. Left and right clicks are ''. */
export function keyOfMouse(e: MouseEvent): string {
  const n = ({ 1: 3, 3: 4, 4: 5 } as Record<number, number>)[e.button];
  return n ? [...modsOf(e), 'BUTTON' + n].join('+') : '';
}

/** The mouse wheel: MWHEELUP or MWHEELDOWN, with any modifiers held. */
export function keyOfWheel(e: WheelEvent): string {
  if (!e.deltaY) return '';
  return [...modsOf(e), e.deltaY < 0 ? 'MWHEELUP' : 'MWHEELDOWN'].join('+');
}

const NAMES: Record<string, [string, string]> = {
  BUTTON3: ['Middle mouse', 'M3'], BUTTON4: ['Mouse 4', 'M4'], BUTTON5: ['Mouse 5', 'M5'],
  MWHEELUP: ['Wheel up', 'MwU'], MWHEELDOWN: ['Wheel down', 'MwD'],
  ARROWUP: ['Up arrow', 'Up'], ARROWDOWN: ['Down arrow', 'Dn'], ARROWLEFT: ['Left arrow', 'Lt'], ARROWRIGHT: ['Right arrow', 'Rt'],
  PAGEUP: ['Page Up', 'PU'], PAGEDOWN: ['Page Down', 'PD'], INSERT: ['Insert', 'Ins'], HOME: ['Home', 'Hm'], END: ['End', 'End'],
  CAPSLOCK: ['Caps Lock', 'Cap'],
};

/** A binding as the player reads it in a list: "Shift+1", "Mouse 4", "Ctrl+Wheel up". */
export function keyLabel(k: string): string {
  if (!k) return 'Unbound';
  return esc(k.split('+').map(p => MODS.includes(p) ? p[0] + p.slice(1).toLowerCase() : NAMES[p]?.[0] ?? p).join('+'));
}

/** A binding as the action bar shows it, game style: "s1", "cQ", "aE", "M4", "sMwU". */
export function keyShort(k: string): string {
  if (!k) return '';
  const parts = k.split('+'), base = parts.pop()!;
  return esc(parts.map(p => p[0].toLowerCase()).join('') + (NAMES[base]?.[1] ?? base));
}

/** Why a key can't be bound, or '' if it can. */
export function bindProblem(key: string): string {
  if (RESERVED_KEYS.includes(key)) return `${keyLabel(key === ' ' ? 'SPACE' : key)} is the trainer's own key (${({ H: 'hint', ENTER: 'continue', ' ': 'continue', ESCAPE: 'close', TAB: 'move focus' } as Record<string, string>)[key]}).`;
  if (BROWSER_KEYS.test(key)) return `${keyLabel(key)} belongs to the browser, so the page never sees it.`;
  return '';
}

export interface Keybinds {
  /** Key bound to an action (spell id), or '' if unbound. */
  keyOf(action: string): string;
  /** Action bound to a key, if any. */
  actionFor(key: string): string | undefined;
  /**
   * Bind a key (or '' to unbind). Another action that had this key loses it;
   * those actions are returned so the caller can say so.
   */
  set(action: string, key: string): string[];
  /** Back to the spec's default keys. */
  reset(): void;
  /** The player's saved changes, for undo. */
  snapshot(): Record<string, string>;
  /** Put back an earlier snapshot. */
  restore(s: Record<string, string>): void;
  /** True when nothing differs from the defaults. */
  isDefault(): boolean;
  /** Called after every change, e.g. to redraw the action bar. */
  onChange(cb: () => void): void;
  defaults: Readonly<Record<string, string>>;
}

/**
 * Per-spec key bindings, saved in localStorage under `<ns>keys`. Only the
 * player's changes are stored, so new spells added to a spec pick up their
 * default keys automatically.
 *
 * `slots` lists the actions that own a button on the bars. An action with no
 * button of its own that shares its default key with one that has (Arcane's
 * Prismatic Bolt, which replaces Arcane Blast on its button) follows that
 * button's key instead of having its own.
 */
export function createKeybinds(ns: string, defaults: Record<string, string>, slots: string[] = Object.keys(defaults)): Keybinds {
  const storeKey = ns + 'keys';
  const alias: Record<string, string> = {};
  for (const a of Object.keys(defaults)) {
    if (slots.includes(a)) continue;
    const owner = slots.find(s => defaults[s] && defaults[s] === defaults[a]);
    if (owner) alias[a] = owner;
  }
  const own = (a: string) => alias[a] ?? a;
  let overrides: Record<string, string> = {};
  try { overrides = JSON.parse(lsGet(storeKey) || '{}') || {}; } catch { overrides = {}; }
  if (typeof overrides !== 'object' || Array.isArray(overrides)) overrides = {};
  // Keep only what set() could have written: short printable key strings for known actions.
  for (const a of Object.keys(overrides)) if (!(a in defaults) || typeof overrides[a] !== 'string' || !/^[\x20-\x7e]{0,40}$/.test(overrides[a])) delete overrides[a];
  const listeners: (() => void)[] = [];
  const current = (): Record<string, string> => {
    const c: Record<string, string> = {};
    for (const a of Object.keys(defaults)) if (!alias[a]) c[a] = overrides[a] ?? defaults[a];
    return c;
  };
  const save = () => {
    // Drop entries that match the default, so the stored object stays small.
    for (const a of Object.keys(overrides)) if (!(a in defaults) || overrides[a] === defaults[a]) delete overrides[a];
    if (Object.keys(overrides).length || lsGet(storeKey) != null) lsSet(storeKey, JSON.stringify(overrides));
    listeners.forEach(cb => cb());
  };
  return {
    defaults,
    keyOf: a => current()[own(a)] ?? '',
    actionFor: k => k ? Object.entries(current()).find(([, v]) => v === k)?.[0] : undefined,
    set(action, key) {
      action = own(action);
      key = key.toUpperCase();
      const why = key && bindProblem(key);
      if (why) throw new Error(why);
      const lost: string[] = [];
      if (key) for (const [a, v] of Object.entries(current())) if (v === key && a !== action) { overrides[a] = ''; lost.push(a); }
      overrides[action] = key;
      save();
      return lost;
    },
    reset() { overrides = {}; save(); },
    snapshot: () => ({ ...overrides }),
    restore(s) { overrides = { ...s }; save(); },
    isDefault: () => Object.entries(current()).every(([a, v]) => v === defaults[a]),
    onChange(cb) { listeners.push(cb); },
  };
}

/** The action a key press means, trying the exact combo first, then the plain key. */
export function actionForKey(KB: Keybinds, e: KeyboardEvent): string | undefined {
  return KB.actionFor(keyOfEvent(e)) ?? (!e.ctrlKey && !e.altKey && !e.metaKey ? KB.actionFor(e.key.toUpperCase()) : undefined);
}
