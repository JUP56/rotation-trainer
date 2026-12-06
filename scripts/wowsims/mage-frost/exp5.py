"""Frost pass, experiment 4: what decides whether an Arcane Missiles line on Missile Barrage pays in Frost? Mana (Frost Channeling, Arcane Meditation) x Winter's Chill x fight length."""
import sys,os,json,itertools
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mage-pilot'))
from lib import *
W=os.environ.get('PILOT_WORK','/tmp/exp')
# Method "Pure ST" shape: MB 2, Incineration 5; the variable points are swapped against Frostbite/Permafrost/Improved Blizzard so every build is 51 and valid
base=parse('2032052-5-053500030100331251')
def mk(fc,med,wc):
    d=dict(base); d['frost_channeling']=fc; d['arcane_meditation']=med; d['winters_chill']=wc
    d['incineration']=5; d['arcane_concentration']=5
    if med: d['improved_channeling']=3
    # rebalance to 51 with Improved Blizzard / Frostbite / Permafrost
    for n in ['improved_blizzard','frostbite','permafrost','arctic_reach','ice_block','improved_frost_nova']:
        d[n]=0
    for n in ['frostbite','permafrost','improved_blizzard','arctic_reach','ice_block','improved_frost_nova','frost_warding']:
        mx=dict((t[0],t[3]) for t in T)[n]
        while sum(pts(d))<51 and d.get(n,0)<mx: d[n]=d.get(n,0)+1
    return d
APL=['frost','frost_am_afterIL','frost_am_mana40','frost_am_mana60','frost_am_mana80']
exps=[];ds={}
for fc,med,wc,dur in itertools.product([0,3],[0],[5,0],[180,360]):
    d=mk(fc,med,wc); k=f'fc{fc}_med{med}_wc{wc}_{dur}s'; ds[k]=d
    for a in APL:
        exps.append(dict(label=f'{k}|{a}',talents=fmt(d),aplJson=f'{W}/apl/{a}.json',gear='preraidFrost',iterations=2500,duration=dur))
R=run(exps,'frost_exp5')
json.dump({k:{'dps':v['dps'],'err':v.get('error')} for k,v in R.items()},open(W+'/frost_exp5.res.json','w'))
for k,d in ds.items():
    a=R[f'{k}|frost']['dps']
    print(f'{k:22} frost={a:.1f} '+' '.join(f'{x[9:]}={100*(R[f"{k}|{x}"]["dps"]/a-1):+.1f}%' for x in APL[1:]))
