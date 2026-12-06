/// <reference types="node" />
import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import subsetFont from 'subset-font';
import { build as viteBuild, type Rollup } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { compress } from 'lzma1';
import { createHash } from 'node:crypto';

const ICONS = path.resolve(import.meta.dirname, 'src/assets/icons');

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

/** Size of each pack (own code only) and of each class group as stored in the page, written to dist/spec-packs.json for tests/size.mjs. */
export interface PackSize { code: number; icons: number; group: string }
export interface GroupSize { packed: number; packs: string[] }

/** Which class group each spec folder belongs to (src/specs/groups.json). Specs of one class compress together. */
function groupOf(folders: string[]): Record<string, string> {
  const map = JSON.parse(fs.readFileSync(path.join(SPECS, 'groups.json'), 'utf8')) as Record<string, string>;
  const missing = folders.filter(f => !map[f]);
  if (missing.length) throw new Error(`src/specs/groups.json has no class group for: ${missing.join(', ')}`);
  return map;
}

/** Icon file ids a spec uses: every `file` in its icons.json that has an image in src/assets/icons. */
function iconIds(folder: string): number[] {
  const f = path.join(SPECS, folder, 'icons.json');
  if (!fs.existsSync(f)) return [];
  const ids = new Set<number>();
  const walk = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') {
      const file = (v as { file?: unknown }).file;
      if (typeof file === 'number' && fs.existsSync(path.join(ICONS, file + '.webp'))) ids.add(file);
      Object.values(v).forEach(walk);
    }
  };
  walk(JSON.parse(fs.readFileSync(f, 'utf8')));
  return [...ids].sort((a, b) => a - b);
}

/** `virtual:spec-packs`: the specs' code, data and icons, stored one compressed
 *  blob per class group (src/specs/groups.json) and unpacked only for the spec
 *  that is picked (core/specPack.ts). Specs of one class share most of their code
 *  and text, so compressing them together (solid LZMA) beats compressing each alone.
 *  In a build, each spec folder (spec.ts, learn.ts, content.html and the JSON they
 *  import) is built on its own as CommonJS; anything it imports from outside its
 *  folder (engine, core, render) is left out and handed over at run time from the
 *  page's own copy (`SHARED`), so both use the same module instances. A group blob
 *  is a header (where each pack's code and each icon image sit) followed by the
 *  bytes; an icon used by several specs of a group is stored once. The dev server
 *  skips packing: it imports the packs as ordinary modules and the icons as URLs. */
function specPacks(): Plugin {
  const ENTRY = '\0spec-entry:';
  let serve = false;
  /** `--mode host` (the hosted build, `npm run build`'s second pass): group blobs are written as files next to the page and fetched when needed, instead of being stored in it. */
  let split = false;
  const files: Record<string, Buffer> = {}; // split build: packs/<group>.<hash>.bin -> LZMA bytes
  const sizes: { packs: Record<string, PackSize>; groups: Record<string, GroupSize> } = { packs: {}, groups: {} };
  return {
    name: 'spec-packs',
    configResolved(c) { serve = c.command === 'serve'; split = c.mode === 'host'; },
    resolveId(id) {
      if (id === 'virtual:spec-packs') return '\0' + id;
      if (id.startsWith(ENTRY)) return id;
      return null;
    },
    async load(id) {
      if (id.startsWith(ENTRY)) return packEntry(id.slice(ENTRY.length));
      if (id !== '\0virtual:spec-packs') return null;
      const folders = packFolders();
      const group = groupOf(folders);
      if (serve) {
        const all = [...new Set(folders.flatMap(iconIds))];
        return folders.map((f, i) => `import * as p${i} from ${JSON.stringify(ENTRY + f)};`).join('\n')
          + all.map(n => `\nimport u${n} from ${JSON.stringify(path.join(ICONS, n + '.webp') + '?url')};`).join('')
          + `\nexport const SHARED = {};\nexport const GROUPS = {};\nexport const GROUP_URLS = {};\nexport const GROUP_OF = {};`
          + `\nexport const ICON_URLS = {${all.map(n => `${n}: u${n}`).join(', ')}};`
          + `\nexport const PACKS = {${folders.map((f, i) => `${JSON.stringify(f)}: p${i}`).join(', ')}};`
          + `\nexport const PACK_ICONS = ${JSON.stringify(Object.fromEntries(folders.map(f => [f, iconIds(f)])))};`;
      }
      const shared = new Set<string>(), codes: Record<string, string> = {};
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
        codes[f] = chunks[0].code;
      }
      // One blob per class group: [header length u32 LE][header JSON][pack code and icon bytes...], LZMA-compressed.
      const groups: Record<string, string> = {}, urls: Record<string, string> = {};
      for (const g of [...new Set(Object.values(group))].sort()) {
        const members = folders.filter(f => group[f] === g);
        const parts: Buffer[] = [];
        let at = 0;
        const put = (b: Buffer): [number, number] => { parts.push(b); const r: [number, number] = [at, b.length]; at += b.length; return r; };
        const header: { p: Record<string, [number, number, number[]]>; i: Record<number, [number, number]> } = { p: {}, i: {} };
        for (const f of members) {
          const ids = iconIds(f);
          header.p[f] = [...put(Buffer.from(codes[f])), ids] as [number, number, number[]];
          for (const n of ids) if (!header.i[n]) header.i[n] = put(fs.readFileSync(path.join(ICONS, n + '.webp')));
          sizes.packs[f] = { code: Buffer.byteLength(codes[f]), icons: ids.length, group: g };
        }
        const head = Buffer.from(JSON.stringify(header)), len = Buffer.alloc(4);
        len.writeUInt32LE(head.length);
        const raw = Buffer.concat([len, head, ...parts]);
        const bytes = Buffer.from(compress(raw, { level: 9, dictSize: Math.max(1 << 12, 2 ** Math.ceil(Math.log2(raw.length))) }));
        if (split) {
          // The file name carries a hash of the bytes, so a changed pack is never served from an old cache.
          const url = `packs/${g}.${createHash('sha256').update(bytes).digest('hex').slice(0, 10)}.bin`;
          files[url] = bytes;
          urls[g] = url;
          sizes.groups[g] = { packed: bytes.length, packs: members };
        } else {
          const packed = bytes.toString('base64');
          groups[g] = packed;
          sizes.groups[g] = { packed: packed.length, packs: members };
        }
      }
      const keys = [...shared].sort();
      const missing = keys.filter(k => !fs.existsSync(path.join(SRC, k + '.ts')));
      if (missing.length) throw new Error(`spec packs import shared modules that aren't .ts files: ${missing.join(', ')}`);
      return keys.map((k, i) => `import * as s${i} from ${JSON.stringify(path.join(SRC, k + '.ts'))};`).join('\n')
        + `\nexport const SHARED = {${keys.map((k, i) => `${JSON.stringify('rt:' + k)}: s${i}`).join(', ')}};`
        + `\nexport const GROUPS = ${JSON.stringify(groups)};`
        + `\nexport const GROUP_URLS = ${JSON.stringify(urls)};`
        + `\nexport const GROUP_OF = ${JSON.stringify(group)};`
        + `\nexport const PACKS = {};\nexport const ICON_URLS = {};\nexport const PACK_ICONS = {};`;
    },
    writeBundle(opts) {
      if (!opts.dir) return;
      fs.writeFileSync(path.join(opts.dir, split ? 'host-packs.json' : 'spec-packs.json'), JSON.stringify(sizes, null, 1) + '\n');
      for (const [url, bytes] of Object.entries(files)) {
        fs.mkdirSync(path.dirname(path.join(opts.dir, url)), { recursive: true });
        fs.writeFileSync(path.join(opts.dir, url), bytes);
      }
    },
  };
}

// `npm run build` makes one self-contained dist/index.html, which is what gets
// published to the trainer's artifact link.
export default defineConfig({
  base: './',
  plugins: [subsetFonts(), specPacks(), viteSingleFile()],
  build: { target: 'es2022', assetsInlineLimit: 100_000_000 },
});
