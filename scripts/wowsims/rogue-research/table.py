"""Per-talent table for the Rogue research from the screen (screen.py) and the APL's own gates. Writes talent-table.md."""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from knobs import GATES
R = json.load(open(f'{WORK}/screen.res.json'))
K = json.load(open(f'{WORK}/knobs.res.json'))
def gate_off_cost(n):
    v = [100 * (o['dps'] / K[k.replace(':'+n, '|base').replace('|off|base','|base')]['dps'] - 1) if False else None for k, o in []]
    out = []
    for k, o in K.items():
        if k.endswith('|off:' + n): out.append(100 * (o['dps'] / K[k.split('|')[0] + '|base']['dps'] - 1))
    return out
NAME = {'11300': 'Eviscerate', '11294': 'Sinister Strike', '11281': 'Backstab', '1241584': 'Mutilate', '16511': 'Hemorrhage', '11290': 'Garrote',
        '11275': 'Rupture', '6774': 'Slice and Dice', '1325758': 'Death Mark', '1329549': 'Shank', '1857': 'Vanish', '14278': 'Ghostly Strike',
        '14183': 'Premeditation', '11198': 'Expose Armor', '13877': 'Blade Flurry', '13750': 'Adrenaline Rush', '14177': 'Cold Blood'}
def mix(o):
    m = {}
    for s in o.get('spells', []):
        if s['id'].startswith('spell_id:'):
            k = re.match(r'spell_id:(\d+)', s['id']).group(1)
            if k in NAME: m[NAME[k]] = m.get(NAME[k], 0) + s['casts']
    return m
# effect type, by the tooltips fetched from thott.bot 2026-12-06 (spell = adds or enables a spell; num = changes numbers of existing spells; passive = flat stat/utility)
EFF = {'improvedGouge': 'utility', 'remorselessAttacks': 'proc (on kill)', 'malice': 'passive crit', 'ruthlessness': 'proc (combo point)', 'improvedExposeArmor': 'cost',
 'improvedSliceAndDice': 'duration', 'vigor': 'max energy', 'bloodSplatter': 'duration (Rupture, Garrote)', 'lethality': 'crit damage', 'vilePoisons': 'damage',
 'coldBlood': 'adds a spell (cooldown press)', 'improvedPoisons': 'proc (poison chance)', 'relentlessStrikes': 'proc (energy)', 'venom': 'buff on Shank', 'improvedKidneyShot': 'utility',
 'sealFate': 'proc (combo point)', 'mutilate': 'adds a spell (builder)', 'coupDeGrace': 'damage', 'efficientStrikes': 'cost', 'lightningReflexes': 'defensive',
 'puncturingWounds': 'crit + proc (Backstab, Mutilate)', 'deflection': 'defensive', 'precision': 'hit', 'improvedSprint': 'utility', 'endurance': 'cooldown (utility)',
 'riposte': 'adds a spell (reactive)', 'composure': 'cost (Poised)', 'improvedKick': 'utility', 'flawlessExecution': 'cost (Eviscerate)', 'weaponExpertise': 'hit',
 'aggression': 'damage', 'dualWieldSpecialization': 'damage (off-hand)', 'bladeFlurry': 'adds a spell (cooldown press)', 'hackAndSlash': 'weapon-type bonus',
 'flashOfSteel': 'Shank energy + cooldown', 'adrenalineRush': 'adds a spell (cooldown press)', 'setup': 'proc', 'masterOfDeception': 'utility', 'opportunity': 'damage',
 'dirtyDeeds': 'cost (Garrote, opener)', 'camouflage': 'utility', 'improvedAmbush': 'crit (Ambush)', 'dirtyTricks': 'utility', 'initiative': 'proc (opener)',
 'premeditation': 'adds a spell (opener)', 'serratedBlades': 'armor + Rupture damage', 'elusiveness': 'cooldown (Vanish)', 'ghostlyStrike': 'adds a spell (builder)',
 'quickGetaway': 'utility', 'heightenedSenses': 'utility', 'preparation': 'adds a spell (resets cooldowns)', 'hemorrhage': 'adds a spell (builder)',
 'bootKnife': 'Shank combo points + finisher cost', 'deathMark': 'adds a spell (finisher)'}
TREE = ['Assassination', 'Combat', 'Subtlety']
gate = set(GATES.values())
rows = []
for n, tr, row, mx, pre in T:
    rem, add, mixch = [], [], set()
    for b, (s, g, bs) in PRESETS.items():
        d = parse(s); base = R[f'{b}|base']; r = R[f'{b}|{n}']
        pct = 100 * (r['dps'] / base['dps'] - 1); has = d.get(n, 0) > 0
        (rem if has else add).append(pct)
        mb, mr = mix(base), mix(r)
        for sp in set(mb) | set(mr):
            a, c = mb.get(sp, 0), mr.get(sp, 0)
            if abs(a - c) >= 3 and abs(a - c) >= 0.25 * max(a, c, 1): mixch.add(sp)
    go = gate_off_cost(n)
    big = (min(rem) if rem else 0) <= -1.5 or (max(add) if add else 0) >= 1.5
    if n == 'mutilate' or (go and min(go) <= -1.5): rel = 'yes'
    elif n in gate: rel = 'maybe'
    elif mixch and big: rel = 'cadence'
    else: rel = 'no'
    rows.append((n, tr, row, mx, EFF.get(n, '?'), n in gate, sorted(mixch), rem, add, rel, go))
def fmtr(v): return 'n/a' if not v else f'{min(v):+.1f} to {max(v):+.1f}' if abs(min(v)-max(v)) > 0.05 else f'{v[0]:+.1f}'
out = ['# Forever Rogue: per-talent table (all 54 talents)', '',
 'Source: `scripts/wowsims/rogue-research/screen.py` (330 sims, 4000 iterations, 180 s single target, seed 101, each preset\'s own gear, WoWSims Forever `010d84c`), talent text from thott.bot (2026-12-06, build 1.60.1.71309).', '',
 '- **Removed** = the talent set to 0 on every preset that has it (a real cost, points are refunded to nothing). **Added** = set to max rank on presets that lack it **with no point taken from elsewhere**, so it is an upper bound (a free point), not a swap.',
 '- **APL gate** = the sim\'s one Rogue rotation tests this talent or its spell (`talentIsKnown` / `spellIsKnown`).',
 '- **Mix changes** = casts of a rotation spell move by at least 3 per fight and 25% when the talent is toggled.',
 '- **Ignore the gate** = same build and gear, the APL told the talent is unknown (the player skips that spell or line): the decision value of the gate (`knobs.py`, only builds that hold it).',
 '- **Relevant**: yes = changes what you press (Mutilate, or ignoring its gate costs 1.5% or more); maybe = the APL has a gate but ignoring it costs under 1.5%; cadence = only how often a spell is cast moves (more combo points, longer buffs), the priority is unchanged; no = flat damage, cost or utility.', '',
 '| Talent | Tree, row, ranks | Effect | APL gate | Ignore the gate (DPS %) | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |', '|---|---|---|---|---|---|---|---|---|']
for n, tr, row, mx, eff, g, mc, rem, add, rel, go in rows:
    out.append(f'| {n} | {TREE[tr]} {row+1}, {mx} | {eff} | {"yes" if g else "-"} | {fmtr(go) if go else "-"} | {fmtr(rem)} | {fmtr(add)} | {", ".join(mc) or "-"} | {rel} |')
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-rogue-research/talent-table.md'), 'w').write('\n'.join(out) + '\n') if os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-rogue-research')) else print('\n'.join(out))
from collections import Counter
print(Counter(r[-2] for r in rows)); [print(k,[r[0] for r in rows if r[-2]==k]) for k in ('yes','maybe','cadence')]
