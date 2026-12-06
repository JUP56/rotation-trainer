"""Dirty Deeds re-check: the first pass ran with the sim's default facing (behind the target). Here we also run
InFrontOfTarget (the 'front' option of the experiment harness) with Dirty Deeds 0 and 2 on the Subtlety preset."""
import json
from lib import *
s, g, bs = PRESETS['sub-deathmark']
base = parse(s)
exps = []
for front in (False, True):
    for dd in (0, 2):
        d = dict(base)
        if dd: d['dirtyDeeds'] = dd
        else: d.pop('dirtyDeeds', None)
        exps.append(dict(label=f"front={front} dd={dd}", talents=fmt(d), gear=g, front=front, vars={'Use Backstab': 'false'}))
res = run(exps, 'dd', iters=4000, jobs=2)
for k in sorted(res):
    print(k, round(res[k]['dps'], 1), res[k].get('error', ''))
for f in (False, True):
    a, b = res[f"front={f} dd=0"]['dps'], res[f"front={f} dd=2"]['dps']
    print(f"front={f}: Dirty Deeds 2 gives {100*(b-a)/a:+.2f}%")
