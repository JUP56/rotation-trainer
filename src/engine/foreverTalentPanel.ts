import { $ } from '../core/util';
import { TIER_LABEL, TIER_NOTE, type Tier } from '../core/foreverGate';
import { ForeverError, loadForeverBuild, parseForeverBuild, readSavedForever, trainerForeverBuild, writeSavedForever, type FTree } from '../core/foreverTalents';

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));

/**
 * The "Your talents" card on a Forever Build tab: paste a talent string or a planner link, see how it differs
 * from the build the trainer teaches, keep it. The saved build is what `loadForeverBuild(key, trees)` returns
 * (the rotation rules read it there). Nothing reloads: the trainer does not change its priority from it yet.
 */
export function mountForeverTalentPanel(key: string, trees: FTree[], tier?: () => Tier) {
  const el = $('talImport');
  el.hidden = false;
  el.innerHTML = `<h3>Your talents</h3><p class="lbl" id="ftStatus"></p>
<textarea id="ftCode" rows="2" spellcheck="false" placeholder="Paste a Forever talent string or planner link, like 250205203100311531-35-03303"></textarea>
<div class="tbrow"><button type="button" id="ftApply">Use this build</button><button type="button" id="ftReset" hidden>Back to the trainer's build</button></div>
<p class="tbmsg" id="ftMsg" role="status"></p>${tier ? '<p class="lbl" id="ftTier"></p>' : ''}<div id="ftSum"></div>`;
  const showTier = () => { if (tier) { const t = tier(); $('ftTier').innerHTML = `<b>${TIER_LABEL[t]}.</b> ${TIER_NOTE[t]}`; $('ftTier').dataset.tier = t; } };
  const code = $<HTMLTextAreaElement>('ftCode'), msg = $('ftMsg'), base = trainerForeverBuild(trees);
  const show = (text: string, bad = false) => { msg.textContent = text; msg.classList.toggle('bad', bad); };
  function summary(raw: string) {
    try {
      const b = parseForeverBuild(raw, trees), cells = trees.flatMap((T, ti) => T.t.flat().map((c, i) => ({ n: c[0], max: c[2], r: b.ranks[ti][i], was: base.ranks[ti][i] })));
      const chips = (l: typeof cells, f: (c: (typeof cells)[0]) => string) => l.length ? `<div class="tbchips">${l.map(c => `<span class="on">${esc(c.n)} ${f(c)}</span>`).join('')}</div>` : '<p class="lbl">none</p>';
      $('ftSum').innerHTML = `<p><b>${trees.map(T => `${esc(T.n)} ${b.points(T.n)}`).join(' / ')} points</b></p>${b.warnings.map(w => `<p class="tbwarn">${esc(w)}</p>`).join('')}
<p class="lbl">You have, the trainer's build doesn't:</p>${chips(cells.filter(c => c.r > c.was), c => `${c.r}/${c.max}`)}
<p class="lbl">The trainer's build has, you don't:</p>${chips(cells.filter(c => c.r < c.was), c => `${c.r}/${c.max}`)}`;
      return b;
    } catch (e) { $('ftSum').innerHTML = ''; show(e instanceof ForeverError ? e.message : 'Couldn\'t read that string.', true); return null; }
  }
  const saved = readSavedForever(key), cur = loadForeverBuild(key, trees);
  showTier();
  $('ftStatus').textContent = cur.imported
    ? (tier ? 'Your imported build is saved. Practice follows it: spells you didn\'t take drop out and proc rates follow your ranks.' : 'Your imported build is saved. The trainer\'s rotation doesn\'t follow it yet, so practice still uses the trainer\'s own build.')
    : (tier ? 'Using the trainer\'s own build. Import yours to see where it differs; practice follows it.' : 'Using the trainer\'s own build. Import yours to see where it differs; practice will follow it in a later update.');
  if (cur.imported && saved) { code.value = saved.code; $('ftReset').hidden = false; summary(saved.code); }
  code.addEventListener('input', () => { show(''); code.value.trim() ? summary(code.value) : ($('ftSum').innerHTML = ''); });
  $('ftApply').addEventListener('click', () => {
    const b = summary(code.value);
    if (!b) return;
    writeSavedForever(key, { code: b.code }); showTier();
    $('ftReset').hidden = false; $('ftStatus').textContent = tier ? 'Saved on this device. Practice follows it from the next state.' : 'Saved on this device.'; show('');
  });
  $('ftReset').addEventListener('click', () => { writeSavedForever(key, null); showTier(); code.value = ''; $('ftSum').innerHTML = ''; $('ftReset').hidden = true; show(''); $('ftStatus').textContent = 'Back to the trainer\'s own build.'; });
}
