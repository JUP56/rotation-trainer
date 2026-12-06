"""Random valid builds (seeded) x 7 APLs x 3 gear sets. python3 spread.py <seed> [n]; then python3 rule.py <seed>."""
import os, sys, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
seed = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 30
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
exps = [dict(label=f'{k}|{a}|{g}', talents=fmt(d), apl=a, gear=g, dist=5 if a == 'melee' else 12) for k, d in H.items() for a in APLS for g in GEARS]
print(len(exps))
if __name__ == '__main__': run(exps, f'spread{seed}', 3000, jobs=4)
