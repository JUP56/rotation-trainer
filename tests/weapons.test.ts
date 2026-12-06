// Run by `npm test`. src modules import each other without extensions (the bundler resolves them); teach node the same.
const mem = new Map<string, string>();
const store = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
const { register } = await import('node:module');
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if (s.startsWith('.')) return n(s + '.ts', c); throw e; } }`));
const { sanitize, bothDaggers, mainDagger, twoHanded, dualWield, readWeapons, writeWeapons } = await import('../src/core/weapons.ts');
type Weapons = import('../src/core/weapons.ts').Weapons;

let fails = 0;
const ok = (c: unknown, m: string) => { if (!c) { fails++; console.error('FAIL', m); } };
const def: Weapons = { mh: 'dagger', oh: 'dagger', speed: 1.8 };

ok(JSON.stringify(sanitize(null, def)) === JSON.stringify(def), 'null falls back to the default');
ok(sanitize({ mh: 'banana', oh: 7, speed: 'x' }, def).mh === 'dagger', 'unknown types fall back');
ok(sanitize({ speed: 99 }, def).speed === 4 && sanitize({ speed: 0 }, def).speed === 1.2, 'speed is clamped');
ok(sanitize({ speed: 2.84 }, def).speed === 2.8, 'speed rounds to a tenth');
ok(bothDaggers(def) && mainDagger(def) && !twoHanded(def) && dualWield(def), 'two daggers');
const sw: Weapons = { mh: 'sword', oh: 'dagger', speed: 2.6 };
ok(!bothDaggers(sw) && !mainDagger(sw) && dualWield(sw), 'sword and dagger');
const th: Weapons = { mh: 'twohand', oh: 'none', speed: 3.6 };
ok(twoHanded(th) && !dualWield(th) && !bothDaggers(th), 'two-hander');
ok(!dualWield({ mh: 'mace', oh: 'shield', speed: 2.4 }), 'a shield is not dual wield');
// storage never throws and round-trips when it works
ok(JSON.stringify(readWeapons('t', def)) === JSON.stringify(def), 'no storage: default');
(globalThis as any).localStorage = store;
writeWeapons('t', th);
ok(JSON.stringify(readWeapons('t', def)) === JSON.stringify(th), 'round trip');
writeWeapons('t', null);
ok(JSON.stringify(readWeapons('t', def)) === JSON.stringify(def), 'reset returns the default');
if (fails) { console.error(fails + ' failed'); process.exit(1); }
console.log('weapons ok');
