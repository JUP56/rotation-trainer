"""Playstyle matrix: every census and preset build x every APL x every gear set (the weapon input)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
B = {k: v[0] for k, v in PRESETS.items()}
B.update({k: fmt(d) for k, d in CENSUS.items()})
exps = []
for b, s in B.items():
    for apl in APLS:
        for g in GEARS:
            exps.append(dict(label=f'{b}|{apl}|{g}', talents=s, apl=apl, gear=g, dist=5 if apl == 'melee' else 12))
print(len(exps))
if __name__ == '__main__': run(exps, 'matrix', 4000, jobs=4)
