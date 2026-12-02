/* Real in-game spell icons, looked up from Blizzard's Game Data API by
   scripts/fetch-icons.ts. Each spec's icons.json maps a name the page shows
   (action, buff, debuff) to an icon file; the images live in src/assets/icons
   and the build turns each into a `.gi-<file id>` CSS rule with the image
   inlined (vite.config.ts), because the published page can't load images from
   other sites and may not accept styles added at runtime.

   gameIcon() returns an <i class="gi"> that sits on top of the drawn SVG icon.
   It is transparent until its image paints, so if the image can't show, the
   drawn icon does. A name with no icon gets '' and keeps the drawn icon. */
import { ICON_FILES } from 'virtual:game-icons';

export interface IconEntry { file?: number; [k: string]: unknown }
export type IconMap = Record<string, IconEntry>;

export function gameIcon(map: IconMap | undefined, name: string): string {
  const file = map?.[name.replace(/­/g, '')]?.file;
  return file && ICON_FILES.has(file) ? `<i class="gi gi-${file}" aria-hidden="true"></i>` : '';
}
