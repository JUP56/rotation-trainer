"""Gate ablation: the build keeps Unsealed Wrath but the player ignores it (the APL is told the talent is unknown), i.e. plain Seal of Command or
Righteousness with Judgement and no twisting. Compared with the same build under the unmodified APL."""
import os, sys, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
A = open(f'{BIN}/ui/specs/paladin/retribution/apls/default.apl.siml').read()
p = f'{WORK}/default_no_uw.apl.siml'
open(p, 'w').write(A.replace('talent_is_known(unsealed_wrath)', 'false'))
B = json.load(open(f'{WORK}/census.builds.json'))
exps = []
for k in ('cen_ret1', 'test_uw'):
    for w, wid in (('destiny', 0), ('fast2h', 2801)):
        exps.append(dict(label=f'{k}|{w}|base', talents=fmt(B[k]), base='ret', apl='default', weapon=wid))
        exps.append(dict(label=f'{k}|{w}|ignoreUW', talents=fmt(B[k]), base='ret', aplFile=p, weapon=wid))
        exps.append(dict(label=f'{k}|{w}|ignoreUW-sor', talents=fmt(B[k]), base='ret', aplFile=p, weapon=wid, vars={'Use Seal of Command': 'false', 'Use Seal of Righteousness': 'true'}))
run(exps, 'ablate', 4000)
R = json.load(open(f'{WORK}/ablate.res.json'))
for k in ('cen_ret1', 'test_uw'):
    for w in ('destiny', 'fast2h'):
        b = R[f'{k}|{w}|base']['dps']
        print(k, w, 'base', round(b), 'ignore UW %.1f%%' % (100 * (R[f'{k}|{w}|ignoreUW']['dps'] / b - 1)), 'ignore UW + Righteousness %.1f%%' % (100 * (R[f'{k}|{w}|ignoreUW-sor']['dps'] / b - 1)))
