/// <reference types="node" />
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import subsetFont from 'subset-font';
import fs from 'node:fs';
import path from 'node:path';

const ICONS = path.resolve(import.meta.dirname, 'src/assets/icons');

/** `virtual:game-icons.css`: one `.gi-<file id>` rule per image in
 *  src/assets/icons, with the image inlined as a data URI. Built into the
 *  page's stylesheet so nothing has to be added to the page at runtime.
 *  `virtual:game-icons`: the list of icon file ids that have a rule. */
function gameIcons(): Plugin {
  const files = (): string[] => fs.existsSync(ICONS) ? fs.readdirSync(ICONS).filter((f: string) => /^[1-9]\d*\.webp$/.test(f)).sort() : [];
  return {
    name: 'game-icons',
    resolveId(id) { return id === 'virtual:game-icons' || id === 'virtual:game-icons.css' ? '\0' + id : null; },
    load(id) {
      if (id === '\0virtual:game-icons') return `import 'virtual:game-icons.css';\nexport const ICON_FILES = new Set(${JSON.stringify(files().map((f: string) => +f.slice(0, -5)))});`;
      if (id === '\0virtual:game-icons.css') {
        for (const f of files() as string[]) this.addWatchFile(path.join(ICONS, f));
        return files().map((f: string) => `.gi-${f.slice(0, -5)}{background-image:url("data:image/webp;base64,${fs.readFileSync(path.join(ICONS, f)).toString('base64')}")}`).join('\n');
      }
      return null;
    },
  };
}

/** Every character the page can show: printable ASCII plus anything written in
 *  src (page text, spec data, styles). Text the page builds at runtime is made
 *  from these same sources, so nothing it shows is left out. */
function pageChars(): string {
  const chars = new Set<string>();
  for (let c = 0x20; c < 0x7f; c++) chars.add(String.fromCharCode(c));
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.(ts|html|css|json)$/.test(e.name)) for (const ch of fs.readFileSync(p, 'utf8')) if (ch >= ' ') chars.add(ch);
    }
  };
  walk(path.resolve(import.meta.dirname, 'src'));
  return [...chars].join('');
}

/** Embeds the fonts in src/styles/fonts.css cut down to the characters the page
 *  uses (see pageChars), so the page carries only the glyphs it can show. */
function subsetFonts(): Plugin {
  return {
    name: 'subset-fonts',
    enforce: 'pre',
    async transform(code, id) {
      if (!id.endsWith('/src/styles/fonts.css')) return null;
      const text = pageChars(), dir = path.dirname(id);
      const urls = [...code.matchAll(/url\("([^"]+\.woff2)"\)/g)];
      for (const [whole, rel] of urls) {
        const file = path.resolve(dir, rel);
        this.addWatchFile(file);
        const cut = await subsetFont(fs.readFileSync(file), text, { targetFormat: 'woff2' });
        code = code.replace(whole, `url("data:font/woff2;base64,${cut.toString('base64')}")`);
      }
      return code;
    },
  };
}

// `npm run build` makes one self-contained dist/index.html, which is what gets
// published to the trainer's artifact link.
export default defineConfig({
  base: './',
  plugins: [subsetFonts(), gameIcons(), viteSingleFile()],
  build: { target: 'es2022', assetsInlineLimit: 100_000_000 },
});
