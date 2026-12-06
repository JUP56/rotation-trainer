"""Toggle every talent (zero it if the preset has it, else set to max) on each of the three WoWSims Druid presets (Cat, Hybrid, Balance)."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
exps = []
for b, (spec, s, gear) in PRESETS.items():
    d = parse(s)
    var = [('base', d)] + [(n, {**d, n: 0 if d.get(n, 0) else MAX[n]}) for n, *_ in T]
    for n, e in var:
        exps.append(dict(label=f'{b}|{n}', spec=spec, talents=fmt({k: v for k, v in e.items() if v}), gear=gear))
print(len(exps))
run(exps, 'screen', 4000)
