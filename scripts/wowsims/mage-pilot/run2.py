import os
import sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from builds import *
apls=['arcane','arcaneFireFill','deepFire','ffb','frost']
exps=[]
for k,d in B.items():
    for a in apls:
        g='preraidFire' if a in('deepFire','ffb') else ('preraidFrost' if a=='frost' else 'preraid')
        exps.append(dict(label=f'{k}|{a}',talents=fmt(d),apl=a,gear='preraid'))
print(len(B),len(exps))
out=run(exps,'builds',4000)
json.dump(out,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'builds.res.json'),'w'))
