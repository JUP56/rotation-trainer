"""Random valid Feral builds WITHOUT Shredding Attacks (the plain random sampler in spread.py nearly always takes it), seed 33:
the sim's list vs the page rule vs the gated rules vs the list ignoring each gate."""
import os, sys, json, random, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import spread
from lib import *; from aplvariants import *
rng = random.Random(33); builds = {}
while len(builds) < 40:
    d = spread.random_build(rng, [0.1, 0.75, 0.15])
    if pts(d)[1] >= 25 and not d.get('shreddingAttacks'): builds[f'n{len(builds)}'] = fmt(d)
rules = {'page': feral_page_rule(), 'gated_sa': feral_gated_rule(False), 'gated_sa_pd': feral_gated_rule(True), **{f'no_{g}': feral_ablate(g) for g in FERAL_GATES}}
exps = []
for b, s in builds.items():
    exps.append(dict(label=f'{b}|base', spec='feral', talents=s, gear='cat'))
    for rn, p in rules.items(): exps.append(dict(label=f'{b}|{rn}', spec='feral', talents=s, gear='cat', aplSiml=p))
res = run(exps, 'nosa', 4000)
json.dump(builds, open(f'{WORK}/nosa.meta.json', 'w'))
for rn in rules:
    xs = [(res[f'{b}|{rn}']['dps'] / res[f'{b}|base']['dps'] - 1) * 100 for b in builds]
    print(f'{rn:24s} mean {st.mean(xs):+.2f}%  worst {min(xs):+.2f}%  below -1%: {sum(1 for x in xs if x < -1)}  below -0.4%: {sum(1 for x in xs if x < -0.4)}')
