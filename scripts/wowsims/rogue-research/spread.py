"""Random valid builds (seeded) against the APL's knob settings. python3 spread.py <seed> [n]; then python3 rule.py."""
import os, sys, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
seed = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
random.seed(seed)
def rnd(arch):
    d = {}
    for _ in range(800):
        if sum(pts(d)) >= 51: break
        t = random.choices(T, weights=[(6 if arch[0] == x[1] else 3 if len(arch) > 1 and arch[1] == x[1] else 0.2) for x in T])[0]
        name, tr, row, mx, pre = t
        if d.get(name, 0) >= mx: continue
        e = dict(d); e[name] = d.get(name, 0) + 1
        if valid(e): d = e
    return d
archs = [(0, 1), (0, 1), (1, 0), (1, 0), (1, 2), (2, 0), (2, 1), (2, 0), (0, 2), (1,), (0,), (2,)]
H = {}; i = 0
while len(H) < n:
    d = rnd(archs[i % len(archs)]); i += 1
    if sum(pts(d)) == 51 and fmt(d) not in [fmt(v) for v in H.values()]: H[f's{seed}_{i:02d}_' + '/'.join(map(str, pts(d)))] = d
json.dump(H, open(f'{WORK}/spread{seed}.builds.json', 'w'))
# gear x knob matrix: muti = daggers (Mutilate, Backstab and Hemorrhage need them), sinister = slow main hand (Sinister Strike)
VAR = {'base': {}, 'backstab': {'Use Backstab': 'true'}, 'prio': {'Prio Slice and Dice': 'true'}, 'novanish': {'Use Vanish for Damage': 'false'}}
exps = []
for k, d in H.items():
    for g in ('muti', 'sinister'):
        for vn, v in VAR.items(): exps.append(dict(label=f'{k}|{g}|{vn}', talents=fmt(d), gear=g, vars=v))
print(len(exps)); run(exps, f'spread{seed}', 3000)
