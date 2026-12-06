"""Census and preset builds against every setting, on the slow and the fast two-hander."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
from spread import matrix
B = {k: v for k, v in CENSUS.items()}
B['preset_hs'] = parse(PRESETS['holyshock'][0])
B['test_uw'] = parse('050250002-501-05233011201301351')
json.dump(B, open(f'{WORK}/census.builds.json', 'w'))
exps = matrix(B, ('destiny', 'fast2h')) + [dict(e, label=e['label'] + '|shockbase', base='shock') for e in matrix(B, ('destiny',))]
print(len(exps)); run(exps, 'census', 4000)
