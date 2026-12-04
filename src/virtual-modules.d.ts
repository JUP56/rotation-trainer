declare module 'virtual:game-icons' {
  /** Icon file ids that the build turned into `.gi-<id>` CSS rules. */
  export const ICON_FILES: Set<number>;
}
declare module 'virtual:game-icons.css';
declare module 'virtual:spec-packs' {
  /** Modules the packs import from outside their own folder, by `rt:<path under src>`. */
  export const SHARED: Record<string, object>;
  /** Each spec folder's pack: deflated, base64 CommonJS in a build; the module itself on the dev server. */
  export const PACKS: Record<string, string | object>;
}
