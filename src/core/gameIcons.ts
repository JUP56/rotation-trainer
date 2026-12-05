/* Real in-game spell icons, looked up from Blizzard's Game Data API by
   scripts/fetch-icons.ts. Each spec's icons.json maps a name the page shows
   (action, buff, debuff) to an icon file; the images live in src/assets/icons.
   They are not in the page's stylesheet: the build stores them inside the
   compressed pack of the spec's class (vite.config.ts), and when a spec is
   picked, core/specPack.ts hands them to registerIcons(), which adds one
   `.gi-<file id>` rule per image through the CSS object model (no <style> text,
   so a strict Content-Security-Policy is fine). The rule uses a data: URI made
   on the spot, which the published page may already load; the published file
   itself carries no data: URIs for icons.

   gameIcon() returns an <i class="gi"> that sits on top of the drawn SVG icon.
   It is transparent until its image paints, so if the image can't show, the
   drawn icon does. A name with no icon gets '' and keeps the drawn icon. */

export interface IconEntry { file?: number; [k: string]: unknown }
export type IconMap = Record<string, IconEntry>;

/** Icon file ids that have a `.gi-<id>` rule: the images of the spec that was picked. */
const ICON_FILES = new Set<number>();
let sheet: CSSStyleSheet | undefined;

/** Adds the picked spec's icons. `src` is an image URL, or the image's bytes (WebP). */
export function registerIcons(icons: Record<number, string | Uint8Array>): void {
  for (const [k, src] of Object.entries(icons)) {
    const id = +k;
    if (ICON_FILES.has(id)) continue;
    let url: string;
    if (typeof src === 'string') url = src;
    else {
      let bin = '';
      for (let i = 0; i < src.length; i += 8192) bin += String.fromCharCode(...src.subarray(i, i + 8192));
      url = 'data:image/webp;base64,' + btoa(bin);
    }
    if (!sheet) {
      try {
        sheet = new CSSStyleSheet();
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
      } catch {
        const el = document.createElement('style');
        document.head.appendChild(el);
        sheet = el.sheet!;
      }
    }
    sheet.insertRule(`.gi-${id}{background-image:url("${url}")}`, sheet.cssRules.length);
    ICON_FILES.add(id);
  }
}

export function gameIcon(map: IconMap | undefined, name: string): string {
  const file = map?.[name.replace(/\u00ad/g, '')]?.file;
  return file && ICON_FILES.has(file) ? `<i class="gi gi-${file}" aria-hidden="true"></i>` : '';
}
