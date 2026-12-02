/// <reference types="node" />
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import fs from 'node:fs';
import path from 'node:path';

const ICONS = path.resolve(import.meta.dirname, 'src/assets/icons');

/** `virtual:game-icons.css`: one `.gi-<file id>` rule per image in
 *  src/assets/icons, with the image inlined as a data URI. Built into the
 *  page's stylesheet so nothing has to be added to the page at runtime.
 *  `virtual:game-icons`: the list of icon file ids that have a rule. */
function gameIcons(): Plugin {
  const files = (): string[] => fs.existsSync(ICONS) ? fs.readdirSync(ICONS).filter((f: string) => /^[1-9]\d*\.jpg$/.test(f)).sort() : [];
  return {
    name: 'game-icons',
    resolveId(id) { return id === 'virtual:game-icons' || id === 'virtual:game-icons.css' ? '\0' + id : null; },
    load(id) {
      if (id === '\0virtual:game-icons') return `import 'virtual:game-icons.css';\nexport const ICON_FILES = new Set(${JSON.stringify(files().map((f: string) => +f.slice(0, -4)))});`;
      if (id === '\0virtual:game-icons.css') {
        for (const f of files() as string[]) this.addWatchFile(path.join(ICONS, f));
        return files().map((f: string) => `.gi-${f.slice(0, -4)}{background-image:url("data:image/jpeg;base64,${fs.readFileSync(path.join(ICONS, f)).toString('base64')}")}`).join('\n');
      }
      return null;
    },
  };
}

// `npm run build` makes one self-contained dist/index.html, which is what gets
// published to the trainer's artifact link.
export default defineConfig({
  base: './',
  plugins: [gameIcons(), viteSingleFile()],
  build: { target: 'es2022', assetsInlineLimit: 100_000_000 },
});
