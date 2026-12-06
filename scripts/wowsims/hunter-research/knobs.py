"""Flip each rotation variable (the in-game Simple rotation's switches) on every preset and census build, on the APL and gear
set that suit its main tree (the rule's pick): shows which switches the build should set. python3 knobs.py"""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
from rule import pick, tree_of
KNOBS = {'default': ['Melee weave', 'Use Aimed Shot', 'Use Multi-Shot', 'Use Arcane Shot', 'Use Summon Hawk', 'Rapid Fire at the pull'],
         'turret': ['Use Aimed Shot', 'Use Multi-Shot', 'Use Arcane Shot', 'Use Sniper Shot', 'Use Summon Hawk'],
         'turret_hawk': ['Use Aimed Shot', 'Use Multi-Shot', 'Use Arcane Shot', 'Use Summon Hawk'],
         'melee': ['Use Summon Hawk'], 'normal_weave': [], 'clean_weave': []}
DEFAULT = {'Melee weave': True, 'Use Aimed Shot': False, 'Use Multi-Shot': True, 'Use Arcane Shot': True, 'Use Summon Hawk': False, 'Rapid Fire at the pull': False, 'Use Sniper Shot': True}
TURRET = {'Use Aimed Shot': True, 'Use Multi-Shot': False, 'Use Arcane Shot': True, 'Use Sniper Shot': True, 'Use Summon Hawk': False}
THAWK = {'Use Aimed Shot': True, 'Use Multi-Shot': False, 'Use Arcane Shot': True, 'Use Summon Hawk': True}
MELEE = {'Use Summon Hawk': True}
BASE = {'default': DEFAULT, 'turret': TURRET, 'turret_hawk': THAWK, 'melee': MELEE}
GEAR = {'default': 'prebis_weave', 'turret': 'prebis_turret', 'turret_hawk': 'prebis_turret', 'melee': 'prebis_melee'}
if __name__ == '__main__':
    B = {k: v[0] for k, v in PRESETS.items()}; B.update({k: fmt(d) for k, d in CENSUS.items()})
    exps = []
    for b, s in B.items():
        d = parse(s); t = tree_of(d)
        for apl in (['default', 'turret_hawk'] if t == 'bm' else ['turret', 'default'] if t == 'mm' else ['default', 'melee']):
            base = BASE[apl]; g = GEAR[apl]
            exps.append(dict(label=f'{b}|{apl}|base', talents=s, apl=apl, gear=g, dist=5 if apl == 'melee' else 12))
            for k in KNOBS[apl]:
                v = base.get(k, DEFAULT.get(k))
                exps.append(dict(label=f'{b}|{apl}|{k}={str(not v).lower()}', talents=s, apl=apl, gear=g, dist=5 if apl == 'melee' else 12, vars={k: str(not v).lower()}))
    print(len(exps)); run(exps, 'knobs', 4000, jobs=4)
