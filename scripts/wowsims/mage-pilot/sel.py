import os
import json,sys,statistics
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def sel(d):
    g=lambda n:d.get(n,0); p=pts(d)
    ab=g('arcane_blast'); mb=g('missile_barrage'); py=g('pyroblast') and g('heating_up')
    if p[2]>=25 and p[2]>=p[0] and p[2]>=p[1] and g('ice_lance') and g('fingers_of_frost'): return 'frost'
    if py:
        if ab and mb and g('improved_scorch')<2: return 'arcaneFireFill'
        if mb: return 'deepFire'
        return 'ffb'
    if ab and mb and g('arcane_wrath'): return 'arcane'
    if ab and mb: return 'arcaneFireFill'
    if g('fingers_of_frost') or p[2]>=15: return 'frost'
    return 'deepFire' if not ab else 'arcaneFireFill'
apls=['arcane','arcaneFireFill','deepFire','ffb','frost']
def evaluate(R,builds,label):
    rows=[]
    for b,d in builds.items():
        r={a:R[f'{b}|{a}']['dps'] for a in apls}; best=max(r,key=r.get); s=sel(d)
        rows.append((b,s,best,100*(r[best]/r[s]-1), 100*(r[best]/r['arcaneFireFill']-1)))
    print(label,'n',len(rows),'median regret',round(statistics.median(x[3] for x in rows),2),'mean',round(statistics.mean(x[3] for x in rows),2),
      'n>1%',sum(x[3]>1 for x in rows),'n>5%',sum(x[3]>5 for x in rows),'max',round(max(x[3] for x in rows),1),
      '| fixed-base(AF) mean loss',round(statistics.mean(x[4] for x in rows),1),'median',round(statistics.median(x[4] for x in rows),1))
    for x in rows:
        if x[3]>1: print('   ',x[0],'sel',x[1],'best',x[2],f'{x[3]:.1f}%')
    return rows
def no_trap(builds):
    # Pyroblast without Heating Up: the preset lists misfire (they cast Pyroblast far too often), so these need a gated list
    return {k:d for k,d in builds.items() if not (d.get('pyroblast') and not d.get('heating_up'))}
if __name__=='__main__':
    from builds import B
    W=os.environ.get('PILOT_WORK','/tmp/exp')
    sets=[(B,'builds.res.json','TRAIN'),(json.load(open(os.path.join(W,'holdout99.builds.json'))),'hold99.res.json','HOLDOUT seed 99'),(json.load(open(os.path.join(W,'holdout123.builds.json'))),'hold123.res.json','HOLDOUT seed 123')]
    for b,f,l in sets:
        R=json.load(open(os.path.join(W,f)))
        evaluate(R,no_trap(b),l+' without the Pyroblast/Heating Up trap')
        evaluate(R,b,l+' all')
