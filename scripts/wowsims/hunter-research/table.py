"""Per-talent table for the Hunter research from the screen (screen.py). Writes docs/forever-hunter-research/talent-table.md."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = json.load(open(f'{WORK}/screen.res.json')); K = json.load(open(f'{WORK}/knobs.res.json'))
# Effect type, read from the sim's own registration code (sim/hunter/talents_*.go, 2026-12-06): what the sim models.
EFF = {'deadlyAspects': 'passive (aspect stats)', 'enduranceTraining': 'pet health', 'focusedFire': 'pet damage + proc', 'improvedAspectOfTheMonkey': 'dodge (not modelled)',
 'improvedRevivePet': 'utility', 'pathfinding': 'aspect speed (not used)', 'bestialSwiftness': 'pet speed (utility)', 'unleashedFury': 'pet damage', 'improvedMendPet': 'utility',
 'ferocity': 'pet crit', 'summonHawk': 'adds a spell (hawk, used with Arcane Shot)', 'spiritBond': 'utility', 'intimidation': 'adds a pet spell (not pressed in sim)', 'bestialDiscipline': 'pet focus regen',
 'frenzy': 'pet proc', 'bestialWrath': 'adds a spell (pet cooldown, autocast)', 'hawkEye': 'range', 'improvedConcussiveShot': 'utility (not modelled)', 'lethalAttacks': 'crit damage',
 'improvedStings': 'damage (Serpent Sting)', 'efficiency': 'cost', 'carefulAim': 'damage + proc', 'rapidKilling': 'proc on kill (not triggered on one target)', 'improvedArcaneShot': 'cooldown (Arcane Shot)',
 'loneWolf': 'damage, only with no pet', 'trueshotAura': 'raid buff (party only)', 'mortalShots': 'crit damage', 'rapidRecuperation': 'proc (mana)', 'barrage': 'damage (Multi-Shot, Volley, Aimed Shot)',
 'scatterShot': 'utility (not modelled)', 'rangedWeaponSpecialization': 'damage', 'sniperShot': 'adds a spell (range buff, filler)', 'improvedTracking': 'damage vs one creature type',
 'deflection': 'defensive', 'entrapment': 'utility (not modelled)', 'savageStrikes': 'crit (melee)', 'survivalist': 'stamina', 'improvedWingClip': 'utility (not modelled)', 'cleverTraps': 'trap duration',
 'surefooted': 'hit', 'deterrence': 'defensive (not modelled)', 'survivalTactics': 'trap hit', 'predatorsEdge': 'Raptor Strike damage', 'counterattack': 'adds a spell (needs a parry, not modelled)',
 'resourcefulness': 'proc (cooldown)', 'exposePrey': 'adds a spell window (Mongoose Bite)', 'survivalistsDiscipline': 'trap cooldown', 'striderKick': 'adds a spell (melee, speed buff)',
 'lightningReflexes': 'agility', 'laceratingStrikes': 'bleed after Mongoose Bite'}
YES = {'summonHawk', 'sniperShot', 'striderKick', 'exposePrey'}
UNSIM = {'counterattack', 'scatterShot', 'deterrence', 'entrapment', 'improvedWingClip', 'improvedConcussiveShot', 'improvedAspectOfTheMonkey', 'intimidation'}
MAYBE = {'bestialWrath', 'laceratingStrikes', 'improvedArcaneShot', 'resourcefulness', 'survivalistsDiscipline'}
TREE = ['Beast Mastery', 'Marksmanship', 'Survival']
def mix(o): 
    m = {}
    for s in o.get('spells', []):
        if s['casts'] > 0.05 and not s['name'].startswith(('item', 'other')): m[s['name']] = m.get(s['name'], 0) + s['casts']
    return m
def f(v): return 'n/a' if not v else f'{min(v):+.1f} to {max(v):+.1f}' if abs(min(v) - max(v)) > 0.05 else f'{v[0]:+.1f}'
out = ['# Forever Hunter: per-talent table (all 50 talents)', '',
 "Source: `scripts/wowsims/hunter-research/screen.py` (255 sims, 4000 iterations, 180 s single target, seed 101, each preset's own APL, gear and pet, WoWSims Forever `777b7d9`). Effect types come from the sim's own registration code (`sim/hunter/talents_*.go`), so they say what the sim models.", '',
 '- **Removed** = talent set to 0 on every preset that holds it. **Added** = set to max rank on presets that lack it with no point taken from elsewhere, so an upper bound (a free point).',
 '- **Spells whose casts change** = a spell moves by at least 2 casts per fight and 20% when the talent is toggled.',
 '- **Relevant**: yes = adds or removes a spell the player presses; maybe = changes how often or when something is pressed but not the key order; no = flat damage, cost, pet or utility; not modelled = the sim does not simulate the effect, so no sim can verify it.', '',
 '| Talent | Tree, row, ranks | Effect | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |', '|---|---|---|---|---|---|---|']
rows = []
for n, tr, row, mx, pre in T:
    rem, add, ch = [], [], set()
    for b, (s, *_) in PRESETS.items():
        d = parse(s); base = R[f'{b}|base']; r = R[f'{b}|{n}']
        (rem if d.get(n, 0) else add).append(100 * (r['dps'] / base['dps'] - 1))
        mb, mr = mix(base), mix(r)
        for sp in set(mb) | set(mr):
            a, c = mb.get(sp, 0), mr.get(sp, 0)
            if abs(a - c) >= 2 and abs(a - c) >= 0.2 * max(a, c, 1): ch.add(sp)
    rel = 'yes' if n in YES else 'not modelled' if n in UNSIM else 'maybe' if n in MAYBE else 'no'
    rows.append(rel)
    out.append(f'| {n} | {TREE[tr]} {row+1}, {mx} | {EFF.get(n, "?")} | {f(rem)} | {f(add)} | {", ".join(sorted(ch)) or "-"} | {rel} |')
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-hunter-research')
os.makedirs(d, exist_ok=True); open(d + '/talent-table.md', 'w').write('\n'.join(out) + '\n')
from collections import Counter; print(Counter(rows))
