/// <reference types="node" />
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import subsetFont from 'subset-font';
import { build as viteBuild, type Rollup } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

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

const SPECS = path.resolve(import.meta.dirname, 'src/specs');
const SRC = path.resolve(import.meta.dirname, 'src');

/** The spec folders that make a pack: every src/specs/<folder> with a spec.ts. */
const packFolders = (): string[] => fs.readdirSync(SPECS, { withFileTypes: true })
  .filter(e => e.isDirectory() && fs.existsSync(path.join(SPECS, e.name, 'spec.ts'))).map(e => e.name).sort();

/** What one pack exports: everything spec.ts exports, plus `learn` and, for Forever, `content` (content.html). */
function packEntry(folder: string): string {
  const dir = path.join(SPECS, folder);
  const lines = [`export * from ${JSON.stringify(path.join(dir, 'spec.ts'))};`];
  if (fs.existsSync(path.join(dir, 'learn.ts'))) lines.push(`export { learn } from ${JSON.stringify(path.join(dir, 'learn.ts'))};`);
  if (fs.existsSync(path.join(dir, 'content.html'))) lines.push(`export { default as content } from ${JSON.stringify(path.join(dir, 'content.html') + '?raw')};`);
  return lines.join('\n');
}

/** Compressed size of each pack, written to dist/spec-packs.json for tests/size.mjs. */
export interface PackSize { code: number; packed: number }

/** `virtual:spec-packs`: each spec's code and data (spec.ts, learn.ts, content.html
 *  and the JSON they import) as a separate pack, so the page carries it compressed
 *  and unpacks only the spec that is picked (core/specPack.ts). In a build, each pack
 *  is built on its own as CommonJS, deflated and stored as base64; anything it imports
 *  from outside its folder (engine, core, render) is left out and handed over at run
 *  time from the page's own copy (`SHARED`), so both use the same module instances.
 *  The dev server skips packing and imports the packs as ordinary modules. */
function specPacks(): Plugin {
  const ENTRY = '\0spec-entry:';
  let serve = false;
  const sizes: Record<string, PackSize> = {};
  return {
    name: 'spec-packs',
    configResolved(c) { serve = c.command === 'serve'; },
    resolveId(id) {
      if (id === 'virtual:spec-packs') return '\0' + id;
      if (id.startsWith(ENTRY)) return id;
      return null;
    },
    async load(id) {
      if (id.startsWith(ENTRY)) return packEntry(id.slice(ENTRY.length));
      if (id !== '\0virtual:spec-packs') return null;
      const folders = packFolders();
      if (serve) {
        return folders.map((f, i) => `import * as p${i} from ${JSON.stringify(ENTRY + f)};`).join('\n')
          + `\nexport const SHARED = {};\nexport const PACKS = {${folders.map((f, i) => `${JSON.stringify(f)}: p${i}`).join(', ')}};`;
      }
      const shared = new Set<string>(), packs: Record<string, string> = {};
      for (const f of folders) {
        const dir = path.join(SPECS, f) + path.sep;
        const out = await viteBuild({
          configFile: false, logLevel: 'warn', root: import.meta.dirname,
          plugins: [{
            name: 'spec-pack-entry',
            resolveId(src, importer) {
              if (src.endsWith('__pack__')) return ENTRY + f;
              if (src.startsWith(ENTRY)) return src;
              if (!importer || !src.startsWith('.')) return null;
              const abs = path.resolve(path.dirname(importer.replace(/\?.*$/, '')), src);
              if (abs.startsWith(dir)) return null;
              // Outside the spec's folder: shared code the page already has.
              const key = path.relative(SRC, abs).replace(/\\/g, '/').replace(/\.ts$/, '');
              shared.add(key);
              return { id: 'rt:' + key, external: true };
            },
            load(id2) { return id2.startsWith(ENTRY) ? packEntry(id2.slice(ENTRY.length)) : null; },
          }],
          build: {
            write: false, target: 'es2022', minify: true, emptyOutDir: false, copyPublicDir: false, reportCompressedSize: false,
            lib: { entry: path.join(dir, '__pack__'), formats: ['cjs'], fileName: 'pack' },
          },
        }) as Rollup.RollupOutput[] | Rollup.RollupOutput;
        const chunks = (Array.isArray(out) ? out : [out]).flatMap(o => o.output).filter((o): o is Rollup.OutputChunk => o.type === 'chunk');
        if (chunks.length !== 1) throw new Error(`spec pack ${f}: expected one chunk, got ${chunks.length}`);
        const code = chunks[0].code;
        const packed = zlib.deflateRawSync(Buffer.from(code), { level: 9 }).toString('base64');
        packs[f] = packed;
        sizes[f] = { code: Buffer.byteLength(code), packed: packed.length };
      }
      const keys = [...shared].sort();
      const missing = keys.filter(k => !fs.existsSync(path.join(SRC, k + '.ts')));
      if (missing.length) throw new Error(`spec packs import shared modules that aren't .ts files: ${missing.join(', ')}`);
      return keys.map((k, i) => `import * as s${i} from ${JSON.stringify(path.join(SRC, k + '.ts'))};`).join('\n')
        + `\nexport const SHARED = {${keys.map((k, i) => `${JSON.stringify('rt:' + k)}: s${i}`).join(', ')}};`
        + `\nexport const PACKS = ${JSON.stringify(packs)};`;
    },
    writeBundle(opts) {
      if (opts.dir) fs.writeFileSync(path.join(opts.dir, 'spec-packs.json'), JSON.stringify(sizes, null, 1) + '\n');
    },
  };
}

// `npm run build` makes one self-contained dist/index.html, which is what gets
// published to the trainer's artifact link.
export default defineConfig({
  base: './',
  plugins: [subsetFonts(), gameIcons(), specPacks(), viteSingleFile()],
  build: { target: 'es2022', assetsInlineLimit: 100_000_000 },
});
