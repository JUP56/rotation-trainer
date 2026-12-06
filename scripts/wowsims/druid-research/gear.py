"""Feral census and preset builds on both WoWSims gear sets (cat, hybrid), sim list vs page rule."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; from census import CENSUS; from aplvariants import *
page = feral_page_rule(); exps = []
for b, (sp, s, g) in [(k, v) for k, v in PRESETS.items() if v[0] == 'feral'] + [(k, (sp, fmt(d), '')) for k, (sp, d) in CENSUS.items() if sp == 'feral']:
    for gear in ('cat', 'hybrid'):
        exps.append(dict(label=f'{b}|{gear}|base', spec='feral', talents=s, gear=gear))
        exps.append(dict(label=f'{b}|{gear}|page', spec='feral', talents=s, gear=gear, aplSiml=page))
res = run(exps, 'gear', 4000)
for b in sorted({k.split('|')[0] for k in res}):
    print(b, {k.split('|', 1)[1]: round(v['dps'], 1) for k, v in res.items() if k.startswith(b + '|')})
