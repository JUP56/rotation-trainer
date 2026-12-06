"""Toggle every talent (zero it if the preset has it, else set to max) on the three WoWSims Retribution setups."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
exps = []
for b, (s, base, apl) in PRESETS.items():
    d = parse(s)
    var = [('base', d)]
    for n, *_ in T:
        e = dict(d); e[n] = 0 if d.get(n, 0) else MAX[n]; var.append((n, {k: v for k, v in e.items() if v}))
    for n, e in var:
        exps.append(dict(label=f'{b}|{n}', talents=fmt(e), base=base, apl=apl))
print(len(exps))
run(exps, 'screen', 4000)
