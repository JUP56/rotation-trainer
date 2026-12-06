"""Per-talent table for the Paladin research from the screen (screen.py). Prints the markdown (or writes it to the path in argv[1])."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
R = json.load(open(f'{WORK}/screen.res.json'))
# effect type, from the thott.bot talent text (2026-12-06, build 1.60.1.71309)
EFF = {
 'spiritualFocus': 'healing only', 'divineStrength': 'stat (+10% Strength)', 'healingLight': 'healing only', 'reverence': 'mana regen while casting', 'improvedSeals': 'damage (+15% Seals and Judgements)',
 'purifyingPower': 'cooldown (Exorcism, Holy Wrath) + utility', 'divineFavor': 'adds a spell (cooldown press, heal crit)', 'illumination': 'healing only', 'holyConduit': 'cost (Consecration, Exorcism, Hammer of Wrath)',
 'divinePrecision': 'hit (Holy spells)', 'infusionOfLight': 'healing only', 'oathOfLight': 'healing only', 'consecratedGround': 'damage (+10% Holy on first 4 enemies in Consecration)',
 'holyShock': 'adds a spell (damage button, 10 s cooldown)', 'boundlessLight': 'healing only', 'holyPower': 'healing only', 'lightsVigil': 'healing only',
 'divineIntellect': 'stat (+10% Intellect)', 'redoubt': 'defensive', 'precision': 'hit (+3% melee)', 'guardiansFavor': 'utility', 'sacredDuty': 'defensive', 'templarsBulwark': 'defensive spell',
 'improvedHammerOfJustice': 'utility', 'shieldSpecialization': 'defensive (needs a shield)', 'toughness': 'defensive', 'swiftJudgement': 'adds a spell (second Judgement, own cooldown)',
 'improvedRighteousFury': 'defensive', 'anticipation': 'defensive', 'stoicism': 'defensive', 'holyShield': 'defensive spell (needs a shield)', 'reckoning': 'proc (extra attack when blocking or crit against you)',
 'ironCreed': 'threat + defensive', 'shieldsworn': 'cooldown (Holy Strike -4 s) + shield effects',
 'deflection': 'defensive (parry)', 'benediction': 'cost (-10% instants)', 'improvedJudgement': 'cooldown (Judgement -2 s)', 'conviction': 'crit (+6%)', 'sanctifiedJudgement': 'mana return (Judgement)',
 'vindication': 'debuff (target Attack Power)', 'unyieldingFaith': 'utility', 'sealOfCommand': 'adds a spell (seal and its Judgement)', 'pursuitOfJustice': 'movement speed',
 'eyeForAnEye': 'defensive', 'sacredArbiter': 'damage (+20% Holy Strike) + Holy Strike refreshes Judgements', 'twohandedWeaponSpecialization': 'damage (+6% with a two-hander)',
 'turnEvil': 'utility', 'repentance': 'utility spell (incapacitate)', 'vengeance': 'proc buff (damage stacks on crit)', 'championOfTheLight': 'damage (spell power from Intellect) + Hammer of Wrath cast time',
 'unsealedWrath': 'adds a mechanic (stored seal procs, the twist)'}
# talents the sim's own APLs test (talent_is_known): drives the APL gate column
GATES = {'unsealedWrath', 'sealOfCommand'}
PRE = {'uw': 'UW (default APL)', 'uw-sof': 'UW Fury twist APL', 'holyshock': 'Holy Shock APL'}
def pct(b, n): return 100 * (R[f'{b}|{n}']['dps'] / R[f'{b}|base']['dps'] - 1)
def mix(b, n):
    mb, mr = casts(R[f'{b}|base']), casts(R[f'{b}|{n}']); out = set()
    for s in set(mb) | set(mr):
        a, c = mb.get(s, 0), mr.get(s, 0)
        if abs(a - c) >= 3 and abs(a - c) >= 0.25 * max(a, c, 1): out.add(s.replace('_', ' '))
    return out
# judged by hand after reading the table: yes = changes what you press; cadence = only how often; maybe = small or conditional; no = flat
OVR = {'divineFavor': 'maybe', 'shieldsworn': 'cadence', 'sacredArbiter': 'no'}
rows = []
for n, tr, row, mx, pre in T:
    rem, add, mixch = [], [], set()
    for b, (s, base, apl) in PRESETS.items():
        d = parse(s); has = d.get(n, 0) > 0
        (rem if has else add).append(pct(b, n)); mixch |= mix(b, n)
    big = (min(rem) if rem else 0) <= -1.5 or (max(add) if add else 0) >= 1.5
    rel = 'yes' if mixch and big and ('judgement' in ' '.join(mixch) or 'holy shock' in mixch or 'seal' in ' '.join(mixch) or n in ('sealOfCommand', 'unsealedWrath', 'holyShock')) else 'cadence' if mixch and big else 'no'
    rows.append((n, tr, row, mx, EFF.get(n, '?'), n in GATES, sorted(mixch), rem, add, OVR.get(n, rel)))
def fmtr(v): return 'n/a' if not v else f'{min(v):+.1f} to {max(v):+.1f}' if abs(min(v) - max(v)) > 0.05 else f'{v[0]:+.1f}'
out = ['| Talent | Tree, row, ranks | Effect | APL gate | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |', '|---|---|---|---|---|---|---|---|']
for n, tr, row, mx, eff, g, mc, rem, add, rel in rows:
    out.append(f'| {n} | {TREES[tr]} {row+1}, {mx} | {eff} | {"yes" if g else "-"} | {fmtr(rem)} | {fmtr(add)} | {", ".join(mc) or "-"} | {rel} |')
txt = '\n'.join(out) + '\n'
if len(sys.argv) > 1: open(sys.argv[1], 'w').write(txt)
else: print(txt)
from collections import Counter
print(Counter(r[-1] for r in rows), file=sys.stderr)
for k in ('yes', 'cadence'): print(k, [r[0] for r in rows if r[-1] == k], file=sys.stderr)
