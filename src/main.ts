import './styles/fonts.css';
import './styles/base.css';
import './styles/practice-hud.css';
import './styles/tabs.css';
import './styles/forever.css';
import './styles/retail.css';
import './styles/keybinds.css';
import './styles/gamehud.css';
import './styles/learn.css';
import './styles/polish.css';
import { labelStackTables } from './core/stackTables';
import { lsGet, lsSet } from './core/storage';
import { GAMES, SPECS, specTemplate } from './specs/registry';
import { loadPack, preloadPack } from './core/specPack';

labelStackTables();

let memSpec: string | null = null; // used when localStorage is unavailable
let startToken = 0; // the newest begin() call; an older, slower download must not mount over it

function getSpec(): string {
  const v = memSpec || lsGet('spec');
  return SPECS.some(s => s.id === v) ? v! : 'mage';
}

function goSpec(v: string): void {
  const sp = SPECS.find(s => s.id === v)!;
  lsSet('spec.' + sp.game, v);
  // Each trainer owns lots of page-level state, so switching reloads cleanly.
  if (lsSet('spec', v)) {
    document.body.classList.add('swapping');
    setTimeout(() => location.reload(), 120);
  } else {
    memSpec = v;
    begin(v);
  }
}

function startSpec(id: string): void {
  const sp = SPECS.find(s => s.id === id)!;
  const pack = loadPack(sp.pack); // only the picked spec's code and data are unpacked
  document.body.querySelectorAll(':scope>header,:scope>nav,:scope>main').forEach(e => e.remove());
  const t = document.createElement('template');
  t.innerHTML = specTemplate(sp, pack);
  document.body.prepend(t.content);
  const root = document.documentElement;
  root.dataset.spec = id;
  root.dataset.game = sp.game;
  document.title = sp.title;
  const gs = document.getElementById('gameSel') as HTMLSelectElement;
  const ss = document.getElementById('specSel') as HTMLSelectElement;
  gs.innerHTML = GAMES.map(([k, n]) => `<option value="${k}"${k === sp.game ? ' selected' : ''}>${n}</option>`).join('');
  ss.innerHTML = SPECS.filter(s => s.game === sp.game)
    .map(s => `<option value="${s.id}"${s.id === id ? ' selected' : ''}>${s.name}</option>`).join('');
  gs.addEventListener('change', () => {
    const g = gs.value, last = lsGet('spec.' + g);
    goSpec(SPECS.some(s => s.id === last && s.game === g) ? last! : SPECS.find(s => s.game === g)!.id);
  });
  ss.addEventListener('change', () => goSpec(ss.value));
  sp.mount(pack);
}

/** Starts a spec. The hosted build downloads its pack first; the single-file build has it already and starts at once. */
function begin(id: string): void {
  const mine = ++startToken;
  const wait = preloadPack(SPECS.find(s => s.id === id)!.pack);
  if (!wait) return startSpec(id);
  wait.then(() => { if (mine === startToken) startSpec(id); }, err => {
    if (mine !== startToken) return;
    const m = document.createElement('p');
    m.style.cssText = 'padding:2em;color:#e8d9a8;font:16px sans-serif';
    m.textContent = `Could not load this spec's data (${err instanceof Error ? err.message : err}). Check your connection and reload.`;
    document.body.prepend(m);
  });
}

begin(getSpec());
