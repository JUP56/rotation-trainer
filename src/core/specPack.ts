/* Per-spec code, data and icons, unpacked on demand. The build (`specPacks` in
   vite.config.ts) builds each src/specs/<folder> (spec.ts, learn.ts,
   content.html and its JSON) as a CommonJS module and stores the modules of one
   group, together with the icon images they use, as a single LZMA-compressed
   blob (src/specs/groups.json says which specs share one). Picking a spec
   unpacks its group's blob and runs only that spec. A pack's imports from the
   engine, core and render come from the page's own modules (`SHARED`), so both
   share one copy of things like the talent store and the icon list.
   Unpacking is synchronous, so a spec starts exactly as it did when it was part
   of the main bundle. */
import { decompress } from 'lzma1';
import { registerIcons } from './gameIcons';
import { PACKS, SHARED, GROUPS, GROUP_URLS, GROUP_OF, ICON_URLS, PACK_ICONS } from 'virtual:spec-packs';

/** What a pack exports: its spec.ts exports (`defineX`), `learn`, and `content` for Forever. */
export type SpecPack = Record<string, any>;

/** A group once unpacked: the bytes, and where each pack's code and each icon sit in them. */
interface Group { bytes: Uint8Array; head: { p: Record<string, [number, number, number[]]>; i: Record<number, [number, number]> }; at: number }

const groups = new Map<string, Group>();
const fetched = new Map<string, Uint8Array>(); // hosted build: group files already downloaded, still LZMA-packed
const loaded = new Map<string, SpecPack>();

/** Hosted build: downloads the picked spec's group file (once) so that `loadPack` can stay synchronous. Does nothing in the single-file build and on the dev server. */
export function preloadPack(folder: string): Promise<void> | undefined {
  const name = GROUP_OF[folder], url = name && GROUP_URLS[name];
  if (!url || fetched.has(name)) return undefined; // nothing to download: the caller can go on synchronously
  return fetch(url).then(res => {
    if (!res.ok) throw new Error(`Could not load ${url} (${res.status})`);
    return res.arrayBuffer();
  }).then(buf => { fetched.set(name, new Uint8Array(buf)); });
}

/** Unpacks a group (LZMA; base64 inside the page, or the downloaded file) once; its specs share the result. */
function openGroup(name: string): Group {
  let g = groups.get(name);
  if (g) return g;
  let packed = fetched.get(name);
  if (!packed) {
    if (!(name in GROUPS)) throw new Error(`Spec group "${name}" was not downloaded`);
    const bin = atob(GROUPS[name]);
    packed = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) packed[i] = bin.charCodeAt(i);
  }
  const bytes = decompress(packed);
  const n = new DataView(bytes.buffer, bytes.byteOffset).getUint32(0, true);
  g = { bytes, head: JSON.parse(new TextDecoder().decode(bytes.subarray(4, 4 + n))), at: 4 + n };
  groups.set(name, g);
  return g;
}

export function loadPack(folder: string): SpecPack {
  const done = loaded.get(folder);
  if (done) return done;
  let mod: SpecPack;
  if (!(folder in GROUP_OF)) { // dev server: ordinary modules and image URLs
    const p = (PACKS as Record<string, SpecPack>)[folder];
    if (p === undefined) throw new Error(`No spec pack "${folder}"`);
    registerIcons(Object.fromEntries((PACK_ICONS[folder] ?? []).map(id => [id, ICON_URLS[id]])));
    mod = p;
  } else {
    const g = openGroup(GROUP_OF[folder]), [off, len, icons] = g.head.p[folder];
    // Icons first: a spec may ask for them as soon as its code runs.
    registerIcons(Object.fromEntries(icons.map(id => { const [o, l] = g.head.i[id]; return [id, g.bytes.subarray(g.at + o, g.at + o + l)]; })));
    const code = new TextDecoder().decode(g.bytes.subarray(g.at + off, g.at + off + len));
    const module = { exports: {} as SpecPack };
    const require = (id: string): object => {
      const m = SHARED[id];
      if (!m) throw new Error(`Spec pack "${folder}" needs "${id}", which the page doesn't share`);
      return m;
    };
    run(`${code}\n//# sourceURL=spec-pack/${folder}.js`, require, module);
    mod = module.exports;
  }
  loaded.set(folder, mod);
  return mod;
}

type Run = (require: (id: string) => object, module: { exports: SpecPack }, exports: SpecPack) => void;

/** Runs a pack's CommonJS code. The artifact viewer allows `new Function`; if a
 *  host's Content-Security-Policy ever forbids eval, an inline <script> (which
 *  runs synchronously when added) is tried instead, so the page doesn't go blank. */
function run(code: string, require: (id: string) => object, module: { exports: SpecPack }): void {
  let fn: Run;
  try { fn = new Function('require', 'module', 'exports', code) as Run; }
  catch (err) {
    if (!(err instanceof EvalError)) throw err;
    const w = window as unknown as { __specPack?: (f: Run) => void };
    let ran = false;
    w.__specPack = f => { ran = true; f(require, module, module.exports); };
    const s = document.createElement('script');
    s.textContent = `__specPack(function(require,module,exports){${code}\n});`;
    document.head.appendChild(s);
    s.remove();
    delete w.__specPack;
    if (!ran) throw err;
    return;
  }
  fn(require, module, module.exports);
}
