/**
 * On phones, tables with class "stack" turn each row into a card. Each cell
 * needs a data-l attribute holding its column heading; this fills it in for
 * every table that gets rendered, whenever it appears.
 */
export function labelStackTables(): void {
  new MutationObserver(() => {
    for (const c of document.querySelectorAll<HTMLTableCellElement>('.stack td:not([data-l])')) {
      let i = 0;
      let p: Element | null = c;
      while ((p = p.previousElementSibling)) i += (p as HTMLTableCellElement).colSpan;
      c.dataset.l = c.closest('table')!.rows[0].cells[i]?.textContent || '';
    }
  }).observe(document, { childList: true, subtree: true });
}
