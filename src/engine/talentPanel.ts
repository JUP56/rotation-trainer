import { $ } from '../core/util';
import { decodeLoadout, knownTalents, trimToLevel, TalentError, type Build } from '../core/talents';
import { writeSaved, type SpecTalents } from '../core/talentBuild';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/**
 * The "Your talents" card on the Build tab: paste a talent string or pick a popular
 * build, choose a level, and the trainer only uses the spells that build has.
 * Applying saves the choice and reloads the page, as switching spec does (each trainer owns a lot of state).
 */
export function mountTalentPanel(T: SpecTalents, spellName: (k: string) => string) {
  const el = $('talImport');
  const lvl0 = T.saved?.level ?? 90;
  el.innerHTML = `<h3>Your talents</h3>
<p class="lbl" id="tbStatus"></p>
<div class="tbrow"><label>Popular builds <select id="tbPop"><option value="">Choose…</option>${T.list.builds.map((b, i) => `<option value="${i}">${esc(b.label)}</option>`).join('')}</select></label>
<label>Level <input type="range" id="tbLvl" min="10" max="90" value="${lvl0}" aria-describedby="tbLvlV"><output id="tbLvlV">${lvl0}</output></label></div>
<textarea id="tbCode" rows="2" spellcheck="false" placeholder="Paste a talent string (in game: Talents → Export)">${esc(T.saved?.code ?? '')}</textarea>
<div class="tbrow"><button type="button" id="tbApply">Use this build</button><button type="button" id="tbReset"${T.saved ? '' : ' hidden'}>Back to the trainer's build</button></div>
<p class="tbmsg" id="tbMsg" role="status"></p>
<div id="tbSum"></div>
<p class="lbl">Popular builds are a snapshot of what players ran: ${esc(T.list.source)}. The page never contacts those sites.</p>`;
  const code = $<HTMLTextAreaElement>('tbCode'), lvl = $<HTMLInputElement>('tbLvl'), msg = $('tbMsg');
  const kinds: Record<string, string> = { class: 'Class', spec: 'Spec', hero: 'Hero' };

  const decode = (): Build | null => {
    try { const b = decodeLoadout(code.value, T.data); msg.textContent = ''; msg.classList.remove('bad'); return +lvl.value < 90 ? trimToLevel(b, T.data, +lvl.value) : b; }
    catch (e) { msg.textContent = e instanceof TalentError ? e.message : 'Couldn\'t read that string.'; msg.classList.add('bad'); return null; }
  };
  function summary(b: Build | null) {
    if (!b) { $('tbSum').innerHTML = ''; return; }
    const held = knownTalents(b, T.data), by = (t: string) => held.filter(k => k.tree === t);
    const pts = (t: string) => by(t).reduce((a, k) => a + (k.free ? 0 : k.rank), 0);
    const have = new Set(held.map(k => k.name));
    const spells = Object.keys(T.gates).map(k => ({ n: T.names[k] ?? spellName(k), ok: T.gates[k].every(x => have.has(x)) }));
    const warn: string[] = [];
    if (b.hero && b.hero !== T.modelledHero) warn.push(`This build uses <b>${esc(b.hero)}</b>. The trainer's rotation is written for <b>${esc(T.modelledHero)}</b>, so ${esc(b.hero)}'s procs aren't practiced yet (the spells below still follow your talents).`);
    if (!b.hero && b.level) warn.push('No hero talents yet at this level.');
    $('tbSum').innerHTML = `<p><b>${b.hero ? esc(b.hero) + ' · ' : ''}Class ${pts('class')} · Spec ${pts('spec')}${b.hero ? ' · Hero ' + pts('hero') : ''} points</b>${b.level ? ` at level ${b.level}` : ''}</p>
${warn.map(w => `<p class="tbwarn">${w}</p>`).join('')}
<p class="lbl">Spells the trainer will use from this build:</p><div class="tbchips">${spells.map(s => `<span class="${s.ok ? 'on' : 'off'}">${esc(s.n)}</span>`).join('')}</div>
<details><summary>All ${held.length} talents in this build</summary>${['class', 'spec', 'hero'].map(t => by(t).length ? `<p class="lbl">${kinds[t]}</p><div class="tbchips">${by(t).map(k => `<span class="on"${k.other ? ` title="Instead of ${esc(k.other)}"` : ''}>${esc(k.name)}${k.max > 1 ? ' ' + k.rank + '/' + k.max : ''}</span>`).join('')}</div>` : '').join('')}</details>`;
  }
  const preview = () => { $('tbLvlV').textContent = lvl.value; summary(code.value.trim() ? decode() : null); };
  $('tbStatus').textContent = T.saved
    ? `Using ${T.saved.label ?? 'your imported build'}${T.build?.hero ? ' (' + T.build.hero + ')' : ''}${T.saved.level && T.saved.level < 90 ? ', level ' + T.saved.level : ''}. Spells your build lacks are left out of practice.`
    : 'Using the trainer\'s original build, which has every spell the rotation covers. Import yours to practice only what you have.';
  if (T.saved) summary(T.build);
  $<HTMLSelectElement>('tbPop').addEventListener('change', e => {
    const b = T.list.builds[+(e.target as HTMLSelectElement).value];
    if (b) { code.value = b.code; code.dataset.label = b.label; msg.textContent = b.note ?? ''; msg.classList.remove('bad'); summary(decode()); if (b.note) msg.textContent = b.note; }
  });
  code.addEventListener('input', () => { delete code.dataset.label; preview(); });
  lvl.addEventListener('input', preview);
  $('tbApply').addEventListener('click', () => {
    if (!decode()) return;
    writeSaved(T.key, { code: code.value.replace(/\s+/g, ''), level: +lvl.value < 90 ? +lvl.value : undefined, label: code.dataset.label ?? 'your imported build' });
    location.reload();
  });
  $('tbReset').addEventListener('click', () => { writeSaved(T.key, null); location.reload(); });
}
