/**
 * Tutor notes and hints as in-HUD callouts: small game-tooltip panels placed next to the
 * highlighted part of the HUD (`.focus`), with a pointer toward it. Placement re-runs
 * whenever the HUD's classes or contents change. Our own writes (style, data-side) are
 * not watched, so it can't loop.
 */
export function mountCallouts(hud: HTMLElement, callouts: HTMLElement[]): void {
  if ((hud as HTMLElement & { _co?: boolean })._co) return;
  (hud as HTMLElement & { _co?: boolean })._co = true;
  let raf = 0;
  const place = (): void => {
    raf = 0;
    const hr = hud.getBoundingClientRect();
    const target = hud.querySelector<HTMLElement>('.focus');
    for (const c of callouts) {
      if (c.hidden) continue;
      const w = c.offsetWidth, h = c.offsetHeight;
      let left: number, top: number, side = 'none', ax = 0;
      if (target) {
        const r = target.getBoundingClientRect();
        const cx = r.left + r.width / 2 - hr.left;
        left = Math.max(8, Math.min(cx - w / 2, hr.width - w - 8));
        ax = Math.max(14, Math.min(cx - left, w - 14));
        if (r.top - hr.top > h + 24) { top = r.top - hr.top - h - 16; side = 'above'; }
        else { top = r.bottom - hr.top + 16; side = 'below'; }
        top = Math.max(4, Math.min(top, hr.height - h - 4));
      } else {
        left = (hr.width - w) / 2;
        top = Math.min(110, Math.max(4, hr.height - h - 4));
      }
      c.style.left = left + 'px';
      c.style.top = top + 'px';
      c.style.setProperty('--ax', ax + 'px');
      c.dataset.side = side;
    }
  };
  const queue = (): void => { if (!raf) raf = requestAnimationFrame(place); };
  new MutationObserver(queue).observe(hud, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', queue);
}
