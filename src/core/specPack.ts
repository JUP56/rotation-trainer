/* Per-spec code and data, unpacked on demand. The build (`specPacks` in
   vite.config.ts) stores each src/specs/<folder> (spec.ts, learn.ts,
   content.html and its JSON) as a deflated CommonJS module, so the page carries
   every spec compressed and runs only the one that is picked. A pack's imports
   from the engine, core and render come from the page's own modules (`SHARED`),
   so both share one copy of things like the talent store and the icon list.
   Unpacking is synchronous, so a spec starts exactly as it did when it was part
   of the main bundle. */
import { inflateSync } from 'fflate';
import { PACKS, SHARED } from 'virtual:spec-packs';

/** What a pack exports: its spec.ts exports (`defineX`), `learn`, and `content` for Forever. */
export type SpecPack = Record<string, any>;

const loaded = new Map<string, SpecPack>();

export function loadPack(folder: string): SpecPack {
  const done = loaded.get(folder);
  if (done) return done;
  const packed = PACKS[folder];
  if (packed === undefined) throw new Error(`No spec pack "${folder}"`);
  let mod: SpecPack;
  if (typeof packed !== 'string') mod = packed as SpecPack; // dev server: already a module
  else {
    const bin = atob(packed), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const code = new TextDecoder().decode(inflateSync(bytes));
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
