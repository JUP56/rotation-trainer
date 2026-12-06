import os
import sys,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from builds import *
bases={'FR':('cen_frost1_18/0/33','frost'),'FF':('cen_fire2_0/29/22','ffb')}
apls=['frost','ffb','deepFire']
exps=[]
for b,(bk,own) in bases.items():
    d=B[bk]; var=[('base',d)]
    for n,tr,ti,mx in T:
        e=dict(d); e[n]=0 if d.get(n,0)>0 else mx; var.append((n,e))
    for n,e in var:
        for ap in apls: exps.append(dict(label=f'{b}|{n}|{ap}',talents=fmt(e),apl=ap,gear='preraid'))
print(len(exps))
out=run(exps,'screen2',4000); json.dump(out,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'screen2.res.json'),'w'))
