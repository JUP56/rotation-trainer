import os
import sys,json,itertools; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
base=parse('050205203100311531-525000012001-003')
apls=['arcane','arcaneFireFill','deepFire','ffb']
exps=[];meta={}
for ab,mb,py,ifb,med,wr in itertools.product([1,0],[2,0],[1,0],[2,0],[3,0],[1,0]):
    d=dict(base)
    d['arcane_blast']=ab; d['missile_barrage']=mb; d['pyroblast']=py; d['heating_up']=py; d['improved_fire_blast']=ifb; d['arcane_meditation']=med; d['arcane_wrath']=wr
    if not ab: d['arcane_wrath']=0; wr_eff=0
    if not ab and wr: continue
    if not ab: d['arcane_power']=0; d['presence_of_mind']=base['presence_of_mind']  # AP needs PoM only
    key=f'ab{ab}_mb{mb}_py{py}_ifb{ifb}_med{med}_wr{wr}'
    for a in apls: exps.append(dict(label=f'{key}|{a}',talents=fmt(d),apl=a,gear='preraid'))
print(len(exps))
out=run(exps,'fact',4000); json.dump(out,open(os.path.join(os.environ.get('PILOT_WORK','/tmp/exp'),'fact.res.json'),'w'))
