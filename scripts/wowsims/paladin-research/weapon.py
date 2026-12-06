"""Weapon-speed sweep: census builds on 2H swords from 2.0 to 3.8 s against every setting (each weapon without the Crusader enchant)."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
import spread
spread.WEAPONS.update({'2.0': 2801, '2.5': 12469, '2.8': 3417, '3.0': 13052, '3.4': 7960, '3.6': 647, '3.8': 13348})
B = json.load(open(f'{WORK}/census.builds.json'))
B = {k: B[k] for k in ('cen_ret1', 'cen_ret2', 'cen_ret3')}
exps = spread.matrix(B, tuple(w for w in spread.WEAPONS if w[0].isdigit())); print(len(exps)); run(exps, 'weapon', 4000)
R = json.load(open(f'{WORK}/weapon.res.json'))
for k in B:
    print(k)
    for w in [x for x in spread.WEAPONS if x[0].isdigit()]:
        r = {s: R[f'{k}|{w}|{s}']['dps'] for s in spread.SETTINGS}; b = max(r.values())
        print(' ', w.ljust(4), ' '.join(f'{s}:{100*(v/b-1):5.1f}' for s, v in r.items()), '  best', max(r, key=r.get), round(b))
