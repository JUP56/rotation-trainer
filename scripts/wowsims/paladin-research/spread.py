"""Random valid builds (seeded) and the census builds against every rotation setting.
python3 spread.py <seed> [n]   (each build on both weapons: Destiny 3.6 s and Blade of Hanna 2.0 s)   then   python3 rule.py [seed ...]
Settings = which of the sim's three Retribution APLs (default, uw_sor_sof, holy_shock) and the seal knob (Use Seal of Command true/false)."""
import os, sys, json, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
SETTINGS = {  # name: (apl, vars)
    'default':       ('default', {}),
    'default-sor':   ('default', {'Use Seal of Command': 'false', 'Use Seal of Righteousness': 'true'}),
    'sof':           ('uw_sor_sof', {}),
    'holyshock':     ('holy_shock', {}),
    'holyshock-sor': ('holy_shock', {'Use Seal of Command': 'false', 'Use Seal of Righteousness': 'true'}),
}
WEAPONS = {'destiny': 0, 'fast2h': 2801}   # 0 = the gear set's own Destiny 3.6 s with Crusader; 2801 = Blade of Hanna 2.0 s
def matrix(builds, weapons=('destiny',), base='ret'):
    exps = []
    for k, d in builds.items():
        for w in weapons:
            for sn, (apl, v) in SETTINGS.items():
                exps.append(dict(label=f'{k}|{w}|{sn}', talents=fmt(d), base=base, apl=apl, vars=v, weapon=WEAPONS[w]))
    return exps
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
if __name__ == '__main__':
    seed = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    random.seed(seed)
    archs = [(2, 0), (2, 0), (2, 1), (2, 1), (2, 0), (2,), (2,), (0, 2), (1, 2), (2, 0), (0,), (1,)]
    H = {}; i = 0
    while len(H) < n:
        d = rnd(archs[i % len(archs)]); i += 1
        if sum(pts(d)) == 51 and fmt(d) not in [fmt(v) for v in H.values()]: H[f's{seed}_{i:02d}_' + '/'.join(map(str, pts(d)))] = d
    json.dump(H, open(f'{WORK}/spread{seed}.builds.json', 'w'))
    exps = matrix(H, ('destiny', 'fast2h')); print(len(exps)); run(exps, f'spread{seed}', 3000)
