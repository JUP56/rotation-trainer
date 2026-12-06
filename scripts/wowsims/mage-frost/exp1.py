"""Frost pass, experiment 1: toggle the rotation-relevant talents on the two census Frost builds, with and without a Missile Barrage line."""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mage-pilot'))
from lib import *
from builds import B
W=os.environ.get('PILOT_WORK','/tmp/exp')
APL={'frost':'frost','am_top':'frost_am_top','am_last':'frost_am_last','il_any':'frost_il_any'}
def mut(d,**kw):
    e=dict(d); e.update(kw); return e
bases={'c1':B['cen_frost1_18/0/33'],'c2':B['cen_frost2_7/0/44']}
cands={}
for bn,b in bases.items():
    cands[bn+'|base']=b
    for n in ['ice_lance','fingers_of_frost','winters_chill','ice_barrier','cold_snap','shatter','frostbite']:
        e=mut(b,**{n:0})
        if n=='ice_lance': e=mut(e,fingers_of_frost=b.get('fingers_of_frost',0))
        if valid(e): cands[f'{bn}|no_{n}']=e
    for r in (1,2,3,4):
        e=mut(b,winters_chill=r)
        if valid(e): cands[f'{bn}|wc{r}']=e
    e=mut(b,fingers_of_frost=1)
    if valid(e): cands[f'{bn}|fof1']=e
    # add Missile Barrage 2 by dropping 2 filler points
    e=mut(b,missile_barrage=2,improved_blizzard=max(0,b.get('improved_blizzard',0)-2),frost_channeling=max(0,b.get('frost_channeling',0)-0))
    if sum(pts(e))>51: e=mut(e,frost_channeling=b.get('frost_channeling',0)-(sum(pts(e))-51))
    if valid(e): cands[f'{bn}|mb2']=e
    e=mut(e,missile_barrage=1); e['frost_channeling']=e.get('frost_channeling',0)+1
    if valid(e): cands[f'{bn}|mb1']=e
exps=[]
for k,d in cands.items():
    for an,af in APL.items():
        exps.append(dict(label=f'{k}|{an}',talents=fmt(d),aplJson=f'{W}/apl/{af}.json',gear='preraidFrost',iterations=3000))
R=run(exps,'frost_exp1')
json.dump({k:{'dps':v['dps'],'err':v.get('error'),'spells':v.get('spells')} for k,v in R.items()},open(W+'/frost_exp1.res.json','w'))
base={bn:R[f'{bn}|base|frost']['dps'] for bn in bases}
for k in cands:
    bn=k.split('|')[0]
    row=[R[f'{k}|{a}']['dps'] for a in APL]
    print(f'{k:22} '+' '.join(f'{a}={x:7.1f}({100*(x/base[bn]-1):+5.1f}%)' for a,x in zip(APL,row)), pts(cands[k]))
