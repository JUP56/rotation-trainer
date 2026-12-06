"""Scores the talent-gated trainer rules against the sim's own list on the random builds of the given seeds, the census and the presets.
`python3 rule.py 11 22`. Regret = how far below the sim's list the rule lands, per build."""
import os, sys, json, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; from census import CENSUS; from aplvariants import *
rules = {'page': feral_page_rule(), 'gated_sa': feral_gated_rule(False), 'gated_sa_pd': feral_gated_rule(True)}
exps = []
sets = {}
for seed in sys.argv[1:]:
    meta = json.load(open(f'{WORK}/spread{seed}.meta.json')); sets[seed] = {b: s for b, s in meta.items() if b.startswith('f')}
sets['named'] = {**{k: v[1] for k, v in PRESETS.items() if v[0] == 'feral'}, **{k: fmt(d) for k, (sp, d) in CENSUS.items() if sp == 'feral'}}
for sd, bs in sets.items():
    for b, s in bs.items():
        gear = 'hybrid' if b == 'hybrid' else 'cat'
        exps.append(dict(label=f'{sd}:{b}|base', spec='feral', talents=s, gear=gear))
        for rn, p in rules.items(): exps.append(dict(label=f'{sd}:{b}|{rn}', spec='feral', talents=s, gear=gear, aplSiml=p))
res = run(exps, 'rule', 4000)
for sd, bs in sets.items():
    print(sd, len(bs), 'builds')
    for rn in rules:
        xs = [(res[f'{sd}:{b}|{rn}']['dps'] / res[f'{sd}:{b}|base']['dps'] - 1) * 100 for b in bs]
        print(f'  {rn:12s} mean {st.mean(xs):+.2f}%  worst {min(xs):+.2f}%  builds below -1%: {sum(1 for x in xs if x < -1)}')
        if sd == 'named': print('    ', {b: round(x, 2) for b, x in zip(bs, xs)})
