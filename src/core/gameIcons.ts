/* Real in-game spell icons, looked up from Blizzard's Game Data API by
   scripts/fetch-icons.ts. Each spec's icons.json maps a name the page shows
   (action, buff, debuff) to an icon file; the images live in src/assets/icons
   and are inlined by the build, because the published page can't load images
   from other sites.

   gameIcon() returns an <i class="gi"> that sits on top of the drawn SVG icon.
   When a name has no icon (or its image is missing), it returns '' and the
   drawn icon shows as before. */
export interface IconEntry { file?: number; [k: string]: unknown }
export type IconMap = Record<string, IconEntry>;

const FILES = import.meta.glob('../assets/icons/*.jpg', { eager: true, query: '?inline', import: 'default' }) as Record<string, string>;
const urlOf = (file: number) => FILES[`../assets/icons/${file}.jpg`];
const styled = new Set<number>();
let sheet: HTMLStyleElement | null = null;

/** Adds the CSS rule for one icon the first time it's drawn, in <head>. */
function ensureRule(file: number, url: string) {
  if (styled.has(file)) return;
  styled.add(file);
  if (!sheet) { sheet = document.createElement('style'); sheet.id = 'gameIcons'; document.head.appendChild(sheet); }
  sheet.append(`.gi-${file}{background-image:url("${url}")}\n`);
}

export function gameIcon(map: IconMap | undefined, name: string): string {
  const file = map?.[name.replace(/­/g, '')]?.file;
  const url = file && urlOf(file);
  if (!file || !url) return '';
  ensureRule(file, url);
  return `<i class="gi gi-${file}" aria-hidden="true"></i>`;
}
