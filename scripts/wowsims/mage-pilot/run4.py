import os
import sys,json,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
random.seed(int(sys.argv[1]))
def rnd(arch):
    d={}
    for _ in range(600):
        if sum(pts(d))>=51: break
        n,tr,ti,mx=random.choices(T,weights=[(6 if arch[0]==t[1] else 3 if (len(arch)>1 and arch[1]==t[1]) else 0.2) for t in T])[0]
        if d.get(n,0)>=mx: continue
        e=dict(d); e[n]=d.get(n,0)+1
        if valid(e): d=e
    return d
H={}
archs=[(0,1),(0,1),(1,0),(1,0),(1,2),(2,1),(2,0),(0,2),(1,),(0,),(2,)]
i=0
while len(H)<44:
    a=archs[i%len(archs)]; i+=1
    d=rnd(a)
    if sum(pts(d))==51: H[f'h{i:02d}_'+'/'.join(map(str,pts(d)))]=d
json.dump({k:d for k,d in H.items()},open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'holdout')+sys.argv[1]+'.builds.json','w'))
apls=['arcane','arcaneFireFill','deepFire','ffb','frost']
exps=[dict(label=f'{k}|{a}',talents=fmt(d),apl=a,gear='preraid') for k,d in H.items() for a in apls]
out=run(exps,'hold'+sys.argv[1],4000); json.dump(out,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'hold')+sys.argv[1]+'.res.json','w'))
