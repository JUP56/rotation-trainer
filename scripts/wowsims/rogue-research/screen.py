"""Toggle every talent (zero it if the preset has it, else set to max) on each of the six WoWSims Rogue presets."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
exps = []
for b, (s, gear, bs) in PRESETS.items():
    d = parse(s)
    var = [('base', d)]
    for n, *_ in T:
        e = dict(d); e[n] = 0 if d.get(n, 0) else MAX[n]; var.append((n, {k: v for k, v in e.items() if v}))
    for n, e in var:
        exps.append(dict(label=f'{b}|{n}', talents=fmt(e), gear=gear, vars={'Use Backstab': str(bs).lower()}))
print(len(exps))
run(exps, 'screen', 4000)
