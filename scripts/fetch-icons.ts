// Looks up the real in-game icon for every spell a spec shows, using Blizzard's
// official Game Data API, and saves the icon images next to the source.
//
//   (behind an HTTPS proxy, run with NODE_USE_ENV_PROXY=1)
//   node scripts/fetch-icons.ts            fill in entries that have no icon yet
//   node scripts/fetch-icons.ts --refresh  look every entry up again
//
// Each src/specs/<spec>/icons.json maps a name the page shows (an action bar
// button, a buff, a debuff) to the spell whose icon it should use:
//   "PoM → Pyroblast": { "spell": "Presence of Mind" }   look up by spell name
//   "Arcane Blast": {}                                    same name as shown
//   "Kick": { "id": 1766 }                                pin an exact spell id
//   "Spell Lock": { "id": 19647, "alt": [119910] }        ids to try, in order, when the first has no icon
//                                                         (hidden passives and pet spells often have none)
//   "Shank": { "file": 132323, "url": "https://render.worldofwarcraft.com/us/icons/56/132323.jpg", "pinned": true }
//                                                         pin an exact icon file id, for spells Blizzard's media API has no icon for
//                                                         (they share an icon with another spell or item; find the id on Wowhead's
//                                                         Quick Facts icon name, then the file id in wago.tools ManifestInterfaceData).
//                                                         Pinned entries need no credentials and survive --refresh.
// (Blizzard's spell search misses many spells, so pin ids where it fails.)
// The script writes back the spell id, the icon's file id and its public
// render.worldofwarcraft.com URL, and downloads the 56 px image, saved as WebP at
// the size the page draws it (ICON_PX, quality ICON_Q) to
// src/assets/icons/<file id>.webp, which the build inlines (the published page
// can't load images from other sites).
//
// Credentials come from the environment or an untracked .env.local:
//   BLIZZARD_CLIENT_ID=...  BLIZZARD_CLIENT_SECRET=...
// They are only used here, never written to any file the repo or page keeps.
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = path.resolve(import.meta.dirname, '..');
const SPECS = path.join(ROOT, 'src/specs');
const ASSETS = path.join(ROOT, 'src/assets/icons');
const API = 'https://us.api.blizzard.com';
const refresh = process.argv.includes('--refresh');

interface Entry { spell?: string; id?: number; alt?: number[]; namespace?: string; file?: number; url?: string; pinned?: boolean }
/** `fallback`: namespaces to try when `namespace` lacks the spell. The Forever
 *  (and Classic) game data only lists talents, so baseline spells such as Kick
 *  come from the retail namespace, which uses the same icon art. */
interface IconFile { namespace: string; fallback?: string[]; icons: Record<string, Entry> }

function loadEnv() {
  const f = path.join(ROOT, '.env.local');
  if (!fs.existsSync(f)) return;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

async function token(): Promise<string> {
  // Trim: a pasted GitHub secret often carries a trailing newline, which makes Blizzard answer 401.
  const id = process.env.BLIZZARD_CLIENT_ID?.trim(), secret = process.env.BLIZZARD_CLIENT_SECRET?.trim();
  if (!id || !secret) throw new Error('Set BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET (in .env.local or the environment).');
  const r = await fetch('https://oauth.battle.net/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + Buffer.from(id + ':' + secret).toString('base64'), 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!r.ok) throw new Error('Blizzard token request failed: ' + r.status + (r.status === 401 ? ' (client id or secret rejected: check both values, with no spaces or quotes, and that the secret belongs to this client id)' : ''));
  return (await r.json()).access_token;
}

let TOKEN = '';
async function api(p: string, ns: string, q: Record<string, string> = {}) {
  const u = new URL(API + p);
  u.searchParams.set('namespace', ns);
  for (const [k, v] of Object.entries(q)) u.searchParams.set(k, v);
  const r = await fetch(u, { headers: { Authorization: 'Bearer ' + TOKEN } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`${p}: ${r.status}`);
  return r.json();
}

async function iconOf(id: number, ns: string): Promise<{ file: number; url: string } | null> {
  const m = await api(`/data/wow/media/spell/${id}`, ns);
  const a = m?.assets?.find((x: any) => x.key === 'icon');
  return a ? { file: a.file_data_id, url: a.value } : null;
}

/** Every spell with exactly this English name; the icon most of them share wins. */
async function lookup(name: string, ns: string) {
  const ids: number[] = [];
  for (let page = 1; page <= 5; page++) {
    const r = await api('/data/wow/search/spell', ns, { 'name.en_US': name, orderby: 'id', _pageSize: '100', _page: String(page) });
    if (!r) break;
    for (const x of r.results) if (x.data.name?.en_US?.toLowerCase() === name.toLowerCase()) ids.push(x.data.id);
    if (page >= r.pageCount) break;
  }
  if (!ids.length) return null;
  const votes = new Map<number, { n: number; id: number; url: string }>();
  for (const id of ids.slice(0, 12)) {
    const ic = await iconOf(id, ns);
    if (!ic) continue;
    const v = votes.get(ic.file) ?? { n: 0, id, url: ic.url };
    v.n++; votes.set(ic.file, v);
  }
  let best: [number, { n: number; id: number; url: string }] | null = null;
  for (const e of votes) if (!best || e[1].n > best[1].n) best = e;
  return best && { id: best[1].id, file: best[0], url: best[1].url };
}

/** Icons are drawn at up to 48 CSS px with background-size 116%, so 56 px covers them. */
const ICON_PX = 56, ICON_Q = 85;

async function download(file: number, url: string) {
  const out = path.join(ASSETS, file + '.webp');
  if (fs.existsSync(out)) return;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${url}: ${r.status}`);
  await sharp(Buffer.from(await r.arrayBuffer())).resize(ICON_PX, ICON_PX).webp({ quality: ICON_Q, effort: 6 }).toFile(out);
}

loadEnv();
fs.mkdirSync(ASSETS, { recursive: true });
let missing = 0;
for (const dir of fs.readdirSync(SPECS)) {
  const f = path.join(SPECS, dir, 'icons.json');
  if (!fs.existsSync(f)) continue;
  const data: IconFile = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const [shown, e] of Object.entries(data.icons)) {
    if (e.file && e.url && (!refresh || e.pinned)) { await download(e.file, e.url); continue; }
    if (!TOKEN) TOKEN = await token();
    let hit: { id: number; file: number; url: string } | null = null, used = '';
    for (const ns of [data.namespace, ...(data.fallback ?? [])]) {
      if (e.id) for (const id of [e.id, ...(e.alt ?? [])]) { const ic = await iconOf(id, ns); if (ic) { hit = { id, ...ic }; break; } }
      else hit = await lookup(e.spell ?? shown, ns);
      if (hit) { used = ns; break; }
    }
    if (!hit) { console.warn(`${dir}: no icon found for "${shown}"`); missing++; continue; }
    Object.assign(e, hit);
    if (used !== data.namespace) e.namespace = used; else delete e.namespace;
    await download(hit.file, hit.url);
    console.log(`${dir}: ${shown} → spell ${hit.id}, icon ${hit.file}`);
  }
  fs.writeFileSync(f, JSON.stringify(data, null, 1) + '\n');
}
// Drop images no spec uses any more.
const used = new Set<string>();
for (const dir of fs.readdirSync(SPECS)) {
  const f = path.join(SPECS, dir, 'icons.json');
  if (fs.existsSync(f)) for (const e of Object.values((JSON.parse(fs.readFileSync(f, 'utf8')) as IconFile).icons)) if (e.file) used.add(e.file + '.webp');
}
for (const f of fs.readdirSync(ASSETS)) if (!used.has(f)) fs.rmSync(path.join(ASSETS, f));
if (missing) console.warn(`${missing} names have no icon; the page keeps its drawn icon for those.`);
