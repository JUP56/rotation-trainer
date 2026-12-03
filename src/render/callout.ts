/**
 * Tutor notes and hints as in-HUD callouts: small game-tooltip panels placed next to the
 * highlighted part of the HUD (`.focus`), with a pointer toward it when it sits above or
 * below. Each placement tries a few sizes and spots and keeps the one that covers the
 * least of the HUD (spell buttons, nameplates, bars, buffs, frames). Placement re-runs
 * whenever the HUD's classes or contents change. Our own writes (style, data-side) are
 * not watched, so it can't loop.
 */
const OBSTACLES = '.slot,.np,.rbar,.buff,.unitf,.cprow,.salvo,.ecount,.ttdb,.sao';
const WIDTHS = [320, 260, 210];

interface Box { l: number; t: number; r: number; b: number }
const overlap = (a: Box, b: Box): number => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t));

export function mountCallouts(hud: HTMLElement, callouts: HTMLElement[]): void {
  const h0 = hud as HTMLElement & { _co?: boolean };
  if (h0._co) return;
  h0._co = true;
  let raf = 0;
  const place = (): void => {
    raf = 0;
    const hr = hud.getBoundingClientRect();
    const target = hud.querySelector<HTMLElement>('.focus');
    const tb: Box | null = target ? (() => { const r = target.getBoundingClientRect(); return { l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top }; })() : null;
    const obstacles: Box[] = [...hud.querySelectorAll<HTMLElement>(OBSTACLES)]
      .filter(e => !callouts.some(c => c.contains(e)) && !(target && (target === e || target.contains(e) || e.contains(target))))
      .map(e => { const r = e.getBoundingClientRect(); return { l: r.left - hr.left, t: r.top - hr.top, r: r.right - hr.left, b: r.bottom - hr.top }; })
      .filter(b => b.r > b.l && b.b > b.t);
    for (const c of callouts) {
      if (c.hidden) continue;
      let best: { score: number; w: number; left: number; top: number; side: string; ax: number } | null = null;
      for (const w of WIDTHS) {
        const ww = Math.min(w, hr.width - 16);
        c.style.width = ww + 'px';
        const h = c.offsetHeight;
        const spots: { left: number; top: number; side: string }[] = [];
        if (tb) {
          const cx = (tb.l + tb.r) / 2, cy = (tb.t + tb.b) / 2;
          spots.push(
            { left: cx - ww / 2, top: tb.t - h - 16, side: 'above' },
            { left: cx - ww / 2, top: tb.b + 16, side: 'below' },
            { left: tb.l - ww - 12, top: cy - h / 2, side: 'none' },
            { left: tb.r + 12, top: cy - h / 2, side: 'none' },
          );
        }
        for (const fx of [0, .5, 1]) for (const fy of [0, .5, 1]) spots.push({ left: fx * (hr.width - ww), top: fy * (hr.height - h), side: 'none' });
        for (const s of spots) {
          const left = Math.max(8, Math.min(s.left, hr.width - ww - 8));
          const top = Math.max(4, Math.min(s.top, hr.height - h - 4));
          const box: Box = { l: left, t: top, r: left + ww, b: top + h };
          let score = obstacles.reduce((n, o) => n + overlap(box, o), 0);
          if (tb) {
            const cx = (tb.l + tb.r) / 2, cy = (tb.t + tb.b) / 2;
            score += overlap(box, tb) * 4 + Math.hypot((left + ww / 2) - cx, (top + h / 2) - cy) * 8;
            if (s.side === 'none' && Math.abs(top - s.top) + Math.abs(left - s.left) < 1) score -= 0;
          }
          score += (WIDTHS[0] - ww) * 40; // prefer the roomier width when it costs nothing
          const side = tb && s.side !== 'none' && Math.abs(top - s.top) < 1 ? s.side : 'none';
          if (!best || score < best.score) best = { score, w: ww, left, top, side, ax: tb ? Math.max(14, Math.min((tb.l + tb.r) / 2 - left, ww - 14)) : 0 };
        }
      }
      if (!best) continue;
      c.style.width = best.w + 'px';
      c.style.left = best.left + 'px';
      c.style.top = best.top + 'px';
      c.style.setProperty('--ax', best.ax + 'px');
      c.dataset.side = best.side;
    }
  };
  const queue = (): void => { if (!raf) raf = requestAnimationFrame(place); };
  new MutationObserver(queue).observe(hud, { attributes: true, attributeFilter: ['class', 'hidden'], childList: true, subtree: true, characterData: true });
  window.addEventListener('resize', queue);
}
