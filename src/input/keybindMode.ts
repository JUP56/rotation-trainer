import { Keybinds, keyOfEvent, keyOfMouse, keyOfWheel, keyLabel, bindProblem, isModifierOnly } from './keybinds';

export interface KeybindModeOptions {
  KB: Keybinds;
  /** Spell name for an action id. */
  nameOf(action: string): string;
  /** The button the "Key bindings" toggle goes after. */
  anchor: HTMLElement;
  /** The panel goes just before this element (the game screen), so it never covers the bars. */
  panelBefore: HTMLElement;
  /** Redraws everything that shows keys (bars, key list). Called after each change. */
  redraw(): void;
  /** Called when the mode opens, e.g. to stop a running GCD timer. */
  onOpen?(): void;
}

export interface KeybindMode {
  isOpen(): boolean;
  open(): void;
  close(): void;
}

const SLOT = '.slot[data-a]';

/**
 * Quick keybind mode, as in the game: hover an action button and press a key,
 * a mouse button or the wheel to bind it. Right-click or Delete unbinds it.
 * While open it takes every key and click on the bars, so nothing gets cast.
 */
export function mountKeybindMode(o: KeybindModeOptions): KeybindMode {
  const { KB, nameOf } = o;
  const btn = document.createElement('button');
  btn.className = 'btn sm';
  btn.id = 'kbBtn';
  btn.type = 'button';
  btn.textContent = 'Key bindings';
  btn.title = 'Rebind the action bar: hover a button and press a key';
  btn.setAttribute('aria-pressed', 'false');
  o.anchor.after(btn);

  const panel = document.createElement('div');
  panel.id = 'kbPanel';
  panel.className = 'kbpanel';
  panel.hidden = true;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Quick keybind mode');
  panel.innerHTML = `<div class="kbhd"><b>Quick Keybind Mode</b><button type="button" class="kbx" data-kb="done" aria-label="Close">✕</button></div>
<p class="kbtip">Hover a button and press a key to bind it. Shift, Ctrl and Alt combos, mouse buttons 3 to 5 and the wheel work too. Right-click or Delete unbinds.</p>
<p class="kbmsg" aria-live="polite"></p>
<div class="kbrow"><button type="button" class="btn sm" data-kb="undo" disabled>Undo</button><button type="button" class="btn sm" data-kb="reset">Reset to defaults</button><button type="button" class="btn sm pri" data-kb="done">Done</button></div>`;
  o.panelBefore.before(panel);
  const msg = panel.querySelector('.kbmsg') as HTMLElement;
  const undoBtn = panel.querySelector('[data-kb=undo]') as HTMLButtonElement;
  const resetBtn = panel.querySelector('[data-kb=reset]') as HTMLButtonElement;

  let open = false, sel = '', undo: Record<string, string> | null = null;
  const say = (t: string, bad = false) => { msg.innerHTML = t; msg.classList.toggle('bad', bad); };
  const syncButtons = () => { undoBtn.disabled = !undo; resetBtn.disabled = KB.isDefault(); };
  const mark = () => document.querySelectorAll(SLOT).forEach(b => b.classList.toggle('kbsel', open && (b as HTMLElement).dataset.a === sel));
  const select = (a: string) => { if (sel === a) return; sel = a; mark(); say(`<b>${nameOf(a)}</b>: ${keyLabel(KB.keyOf(a))}. Press a new key.`); };
  const change = (f: () => string) => {
    const before = KB.snapshot();
    const text = f();
    undo = before;
    o.redraw(); mark(); syncButtons(); say(text);
  };
  const bind = (key: string) => {
    if (!sel) { say('Hover over a button first, then press the key.', true); return; }
    const why = bindProblem(key);
    if (why) { say(why, true); return; }
    if (KB.keyOf(sel) === key) { say(`<b>${nameOf(sel)}</b> is already on ${keyLabel(key)}.`); return; }
    const a = sel;
    change(() => {
      const lost = KB.set(a, key);
      return `<b>${nameOf(a)}</b> → ${keyLabel(key)}.` + (lost.length ? ` ${lost.map(nameOf).join(' and ')} lost ${keyLabel(key)} and ${lost.length > 1 ? 'are' : 'is'} now unbound.` : '');
    });
  };
  const unbind = (a: string) => {
    if (!KB.keyOf(a)) { say(`<b>${nameOf(a)}</b> is already unbound.`); return; }
    change(() => { const k = KB.keyOf(a); KB.set(a, ''); return `<b>${nameOf(a)}</b> unbound (was ${keyLabel(k)}).`; });
  };

  function setOpen(v: boolean) {
    if (open === v) return;
    open = v;
    panel.hidden = !v;
    btn.setAttribute('aria-pressed', String(v));
    document.body.classList.toggle('kbmode', v);
    sel = ''; undo = null;
    if (v) { o.onOpen?.(); say('Hover over a button on your bars.'); syncButtons(); panel.scrollIntoView({ block: 'nearest' }); }
    mark();
  }
  btn.addEventListener('click', () => setOpen(!open));
  panel.addEventListener('click', e => {
    const k = (e.target as HTMLElement).closest('[data-kb]')?.getAttribute('data-kb');
    if (k === 'done') setOpen(false);
    else if (k === 'undo' && undo) { const u = undo; KB.restore(u); undo = null; o.redraw(); mark(); syncButtons(); say('Undone.'); }
    else if (k === 'reset') change(() => { KB.reset(); return 'Every button is back on its default key.'; });
  });
  addEventListener('hashchange', () => { if (location.hash !== '#practice') setOpen(false); });

  const slotOf = (e: Event) => (e.target as HTMLElement | null)?.closest?.(SLOT) as HTMLElement | null;
  // Capture phase on window: runs before the trainers' own handlers, so a key
  // or click meant for binding never casts anything.
  addEventListener('keydown', e => {
    if (!open) return;
    if ((e.target as HTMLElement).closest?.('#kbPanel') && (e.key === 'Enter' || e.key === ' ')) { e.stopImmediatePropagation(); return; }
    if (e.key === 'Tab') return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.key === 'Escape') { setOpen(false); return; }
    if (isModifierOnly(e) || e.metaKey) return;
    if (e.key === 'Delete' || e.key === 'Backspace') { if (sel) unbind(sel); else say('Hover over a button first.', true); return; }
    bind(keyOfEvent(e));
  }, true);
  addEventListener('pointerover', e => { if (open && e.pointerType === 'mouse') { const s = slotOf(e); if (s) select(s.dataset.a!); } }, true);
  addEventListener('focusin', e => { if (open) { const s = slotOf(e); if (s) select(s.dataset.a!); } }, true);
  addEventListener('click', e => { if (!open) return; const s = slotOf(e); if (s) { e.preventDefault(); e.stopImmediatePropagation(); select(s.dataset.a!); } }, true);
  addEventListener('contextmenu', e => { if (!open) return; const s = slotOf(e); if (s) { e.preventDefault(); e.stopImmediatePropagation(); select(s.dataset.a!); unbind(s.dataset.a!); } }, true);
  addEventListener('mousedown', e => { if (!open) return; const k = keyOfMouse(e), s = slotOf(e); if (k && s) { e.preventDefault(); e.stopImmediatePropagation(); select(s.dataset.a!); bind(k); } }, true);
  for (const t of ['mouseup', 'auxclick'] as const) addEventListener(t, e => { if (open && keyOfMouse(e) && slotOf(e)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  let lastWheel = 0;
  addEventListener('wheel', e => {
    if (!open) return; const s = slotOf(e); if (!s) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const now = performance.now(); if (now - lastWheel < 400) return; lastWheel = now;
    const k = keyOfWheel(e); if (k) { select(s.dataset.a!); bind(k); }
  }, { capture: true, passive: false });

  return { isOpen: () => open, open: () => setOpen(true), close: () => setOpen(false) };
}

/**
 * Lets mouse-button and wheel bindings cast spells. `area` is where the
 * pointer has to be (the practice screen); `press` gets the bound action and
 * returns true if it used it, so the browser's own action (back, autoscroll,
 * scrolling) is blocked only then.
 */
export function listenPointerBinds(KB: Keybinds, area: () => HTMLElement | null, press: (action: string) => boolean, mode?: KeybindMode): void {
  const within = (e: Event) => { if (mode?.isOpen()) return false; const a = area(), t = e.target as HTMLElement | null; return !!(a && t && a.contains(t) && !t.closest('a,input,select,textarea,#kbPanel')); };
  let used = false;
  addEventListener('mousedown', e => {
    used = false;
    const k = keyOfMouse(e); if (!k || !within(e)) return;
    const a = KB.actionFor(k); if (a && press(a)) { used = true; e.preventDefault(); }
  });
  for (const t of ['mouseup', 'auxclick'] as const) addEventListener(t, e => { if (used && keyOfMouse(e)) e.preventDefault(); });
  let last = 0;
  addEventListener('wheel', e => {
    const k = keyOfWheel(e); if (!k || !within(e)) return;
    const a = KB.actionFor(k); if (!a) return;
    e.preventDefault();
    // One notch of a wheel (or a trackpad swipe) fires many events: count one press per gesture.
    const now = performance.now(), fresh = now - last > 350; last = now;
    if (fresh) press(a);
  }, { passive: false });
}
