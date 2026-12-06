import os
import sys; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
bases={'A':('050205223101311531-5500003-003','arcane','preraid'),
 'AF':('050205203100311531-525000012001-003','arcaneFireFill','preraid'),
 'F':('0502052001001-55500001230133031-003','deepFire','preraidFire')}
apls=['arcane','arcaneFireFill','deepFire','ffb']
exps=[]
for b,(s,a,g) in bases.items():
    d=parse(s)
    var=[('base',d)]
    for n,tr,ti,mx in T:
        e=dict(d); e[n]=0 if d.get(n,0)>0 else mx; var.append((n,e))
    for n,e in var:
        for ap in apls:
            exps.append(dict(label=f'{b}|{n}|{ap}',talents=fmt(e),apl=ap,gear=g))
print(len(exps))
out=run(exps,'screen',4000)
json.dump(out,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'screen.res.json'),'w'))
