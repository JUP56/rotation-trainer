"""Writes census.md and knobs.md (and the talent-table.md wrapper) under docs/forever-paladin-research/ from the experiment results."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import spread
spread.WEAPONS.update({'2.0': 2801, '2.5': 12469, '2.8': 3417, '3.0': 13052, '3.4': 7960, '3.6': 647, '3.8': 13348})
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-paladin-research')
os.makedirs(OUT, exist_ok=True)
S = list(spread.SETTINGS)
HEAD = '| ' + ' | '.join(['Build', 'Weapon'] + S + ['Best']) + ' |\n|' + '---|' * (len(S) + 3) + '\n'
def row(R, k, w, label=None):
    r = {s: R[f'{k}|{w}|{s}']['dps'] for s in S}; b = max(r.values())
    return '| ' + ' | '.join([label or k, w] + [('**0**' if v == b else f'{100*(v/b-1):.1f}') for v in r.values()] + [str(round(b))]) + ' |\n'
# census
Rc = json.load(open(f'{WORK}/census.res.json')); Bc = json.load(open(f'{WORK}/census.builds.json'))
from census import SHARE
c = ['# Forever Retribution census (what players run)\n\n',
 'Source: thott.bot `builds:paladin:retribution:60`, Blizzard character data counted 2026-12-05 over 30 days (31,321 level 60 Retribution Paladins, 46% of level 60 Paladins). Only the top three builds are published; together they are 87% of Ret Paladins. Rebuilt in `census.py` from the shared and per-build columns.\n\n',
 '| Build | Share | Points (Holy/Prot/Ret) | Matches a WoWSims preset | Talent string |\n|---|---|---|---|---|\n']
for i, (k, sh) in enumerate(zip(('cen_ret1', 'cen_ret2', 'cen_ret3'), SHARE)):
    d = Bc[k]; m = {'cen_ret1': 'yes, the Unsealed Wrath preset (exact)', 'cen_ret2': 'no (no Unsealed Wrath; Deflection instead of Benediction)', 'cen_ret3': 'same 21/0/30 split and Holy Shock as the sim\'s Holy Shock preset, not the same string'}[k]
    c.append(f'| {k} | {sh}% | {"/".join(map(str, pts(d)))} | {m} | `{fmt(d)}` |\n')
c.append('\nThe published columns for build #2 show 50 of its 51 points (12/8/30 where the page says 12/8/31); the missing point is not named, so it is left out.\n\n'
 'Nobody in the census plays the slow-weapon question: the census says nothing about which weapon the build holds. Almost everyone (95%) takes Divine Strength and Improved Seals, 91% take Unsealed Wrath, 100% Seal of Command, 8% Holy Shock.\n\n'
 '## DPS of every census build under every setting (4000 fights, Destiny 3.6 s with Crusader, then Blade of Hanna 2.0 s; % behind the best setting, 0 = best)\n\n' + HEAD)
for k in ('cen_ret1', 'cen_ret2', 'cen_ret3', 'preset_hs', 'test_uw'):
    for w in ('destiny', 'fast2h'): c.append(row(Rc, k, w))
c.append('\n`default` = the sim\'s default APL (Seal of Command with the Unsealed Wrath twist), `-sor` = Seal of Righteousness instead, `sof` = Unsealed Wrath twisting Seal of Righteousness with Seal of Fury, `holyshock` = the Holy Shock APL. `preset_hs` is the sim\'s Holy Shock talent string, `test_uw` the Unsealed Wrath string the sim\'s unit tests use.\n')
open(f'{OUT}/census.md', 'w').write(''.join(c))
# knobs
Rw = json.load(open(f'{WORK}/weapon.res.json')); Ra = json.load(open(f'{WORK}/ablate.res.json'))
k = ['# Forever Paladin: rotation settings, weapon speed and gate ablation\n\n',
 '## What the sim exposes\n\nThree Retribution APLs (`default`, `uw_sor_sof`, `holy_shock`) and a handful of constant variables (`Use Seal of Command`, `Use Seal of Righteousness`, `Max Seal of Command Stacks`, `Max Seal of Righteousness Stacks`, `Delay Major CDs`, `Has assigned judgement`). The sim\'s own Simple rotation picks `holy_shock` when Holy Shock is talented, `uw_sor_sof` when Unsealed Wrath twists Seal of Fury (a player setting), and `default` otherwise; it never looks at weapon speed.\n\n',
 '## Weapon speed decides the seal and the twist\n\nCensus builds on two-handed swords from 2.0 to 3.8 s (each without the Crusader enchant, so only compare inside a row group). 4000 fights each, % behind the best setting, 0 = best.\n\n' + HEAD]
for b in ('cen_ret1', 'cen_ret2', 'cen_ret3'):
    for w in ('2.0', '2.5', '2.8', '3.0', '3.4', '3.6', '3.8'): k.append(row(Rw, b, w))
k.append('\nRead: the seal choice flips between 2.8 and 3.0 s (Seal of Righteousness at 2.8 s and below, Seal of Command from 3.0 s); for Unsealed Wrath the Seal of Command twist beats the Seal of Fury twist from about 2.5 s up and loses at 2.0 s. The sim\'s own comment in `retribution/inputs.ts` ("Seal of Command sims highest with a slow two-hander") is the slow end of this.\n\n'
 '## Ignoring the Unsealed Wrath gate\n\nThe build keeps Unsealed Wrath but the player ignores it (the APL is told the talent is unknown: no twisting, plain seal):\n\n| Build | Weapon | Ignore UW (DPS %) | Ignore UW and use Righteousness (DPS %) |\n|---|---|---|---|\n')
for b in ('cen_ret1', 'test_uw'):
    for w in ('destiny', 'fast2h'):
        base = Ra[f'{b}|{w}|base']['dps']; k.append(f'| {b} | {w} | {100*(Ra[f"{b}|{w}|ignoreUW"]["dps"]/base-1):.1f} | {100*(Ra[f"{b}|{w}|ignoreUW-sor"]["dps"]/base-1):.1f} |\n')
open(f'{OUT}/knobs.md', 'w').write(''.join(k))
