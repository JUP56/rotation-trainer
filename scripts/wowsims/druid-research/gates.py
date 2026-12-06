"""Rotation experiments on the presets and the census builds: the sim's list vs the trainer page's fixed rule, each of the
sim's four talent gates ignored, the list believing a talent it lacks, and the list's own constants moved (Feral); Balance
priority lines removed (Starfire in Eclipse, Insect Swarm, Moonfire) and Starfire spam. One 180 s single-target fight each."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
from aplvariants import *
builds = {k: (sp, s, g) for k, (sp, s, g) in PRESETS.items()}
for k, (sp, d) in CENSUS.items(): builds[k] = (sp, fmt(d), 'hybrid' if False else 'cat')
KNOBS = {'Shifting Power energy ceiling': ['40', '65'], 'Rip target CP': ['3', '5'], 'Bite energy target': ['60', '90'],
         'Bite minimum CP without Blood Frenzy': ['4'], 'Bite minimum CP with Blood Frenzy': ['3', '5'],
         'Paid-builder energy threshold': ['45', '80'], 'Rake minimum fight left': ['6'], 'Rip minimum fight left': ['12']}
exps = []
page = feral_page_rule()
abl = {g: feral_ablate(g) for g in FERAL_GATES}
frc = {g: feral_force(g) for g in FERAL_GATES}
bal = {'nostarfire': bal_variant('nostarfire', drop=['cast starfire']),
       'noswarm': bal_variant('noswarm', drop=['multidot(insect_swarm']),
       'nomoonfire': bal_variant('nomoonfire', drop=['multidot(moonfire']),
       'nodots': bal_variant('nodots', drop=['multidot(insect_swarm', 'multidot(moonfire'])}
t = open(BAL_APL).read(); i = t.rindex('  cast wrath')
bal['starfirespam'] = open(bal_variant('starfirespam')).read().rsplit('  cast wrath', 1)
bal['starfirespam'] = _p = None
sf = open(f'{WORK}/bal_starfirespam.siml').read().rstrip(); sf = sf[:sf.rindex('cast wrath')] + 'cast starfire\n'
open(f'{WORK}/bal_starfirespam.siml', 'w').write(sf); bal['starfirespam'] = f'{WORK}/bal_starfirespam.siml'
for b, (spec, s, gear) in builds.items():
    exps.append(dict(label=f'{b}|base', spec=spec, talents=s, gear=gear))
    if spec == 'feral':
        exps.append(dict(label=f'{b}|page', spec=spec, talents=s, gear=gear, aplSiml=page))
        for g in FERAL_GATES:
            exps.append(dict(label=f'{b}|no_{g}', spec=spec, talents=s, gear=gear, aplSiml=abl[g]))
            exps.append(dict(label=f'{b}|force_{g}', spec=spec, talents=s, gear=gear, aplSiml=frc[g]))
        for k, vs in KNOBS.items():
            for v in vs: exps.append(dict(label=f'{b}|knob {k}={v}', spec=spec, talents=s, gear=gear, vars={k: v}))
    else:
        for n, p in bal.items(): exps.append(dict(label=f'{b}|{n}', spec=spec, talents=s, aplSiml=p))
print(len(exps))
res = run(exps, 'gates', 4000)
print({k: v['error'] for k, v in res.items() if v.get('error')})
