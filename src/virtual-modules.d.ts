declare module 'virtual:spec-packs' {
  /** Modules the packs import from outside their own folder, by `rt:<path under src>`. */
  export const SHARED: Record<string, object>;
  /** Each class group's blob in a build: base64 of LZMA-compressed pack code and icon images. */
  export const GROUPS: Record<string, string>;
  /** Hosted build only (`--mode host`): where each group's LZMA file is, relative to the page. GROUPS is empty then. */
  export const GROUP_URLS: Record<string, string>;
  /** Which group each spec folder is in (empty on the dev server). */
  export const GROUP_OF: Record<string, string>;
  /** Dev server only: each spec folder as an ordinary module, its icon ids, and the icon image URLs. */
  export const PACKS: Record<string, object>;
  export const PACK_ICONS: Record<string, number[]>;
  export const ICON_URLS: Record<number, string>;
}
