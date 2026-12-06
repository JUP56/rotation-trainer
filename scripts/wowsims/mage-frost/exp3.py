"""Frost pass, experiment 3: the three Method (2026-12-02) Frost builds as I read them, plus Missile Barrage x Winter's Chill x Arcane Missiles placement."""
import sys,os,json
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mage-pilot'))
from lib import *
W=os.environ.get('PILOT_WORK','/tmp/exp')
core=dict(wand_specialization=2,arcane_resilience=3,arcane_subtlety=2,improved_frostbolt=5,precision=3,ice_shards=5,ice_lance=1,shatter=3,fingers_of_frost=2,ice_barrier=1,cold_snap=1,winters_chill=5,arcane_concentration=5)
def fill(d,order):
    order=list(order)+['improved_frost_nova','frost_warding','improved_channeling','magic_absorption','arcane_geometry','arcane_impact']
    for n in order:
        mx=dict((t[0],t[3]) for t in T)[n]
        while sum(pts(d))<51 and d.get(n,0)<mx:
            d=dict(d); d[n]=d.get(n,0)+1
    return d
M={}
M['m_coc_med']=fill(dict(core,improved_channeling=3,arcane_meditation=3,improved_cone_of_cold=3),['frostbite','frost_channeling','improved_blizzard','ice_block','arctic_reach','frostbite','permafrost'])
M['m_pure_st']=fill(dict(core,missile_barrage=2,incineration=5),['improved_cone_of_cold','frost_channeling','ice_block','frostbite','improved_blizzard','arctic_reach'])
M['m_dungeon']=fill(dict(core,missile_barrage=2,incineration=5,improved_cone_of_cold=3),['arctic_reach','improved_blizzard','frost_channeling','ice_block','frostbite'])
# Same Pure ST build, Winter's Chill dropped (its 5 points to Frostbite, Permafrost etc.)
d=dict(M['m_pure_st']); d['winters_chill']=0; M['m_pure_st_noWC']=fill(d,['frostbite','permafrost','frost_channeling','improved_blizzard','arctic_reach','ice_block','improved_frost_nova','frost_warding'])
d=dict(M['m_pure_st']); d['incineration']=0; M['m_pure_st_noIncin']=fill(d,['improved_cone_of_cold','frost_channeling','ice_block','frostbite','improved_blizzard','arctic_reach','improved_frost_nova'])
d=dict(M['m_pure_st']); d['missile_barrage']=0; M['m_pure_st_noMB']=fill(d,['improved_cone_of_cold','frost_channeling','ice_block','frostbite','improved_blizzard','arctic_reach','improved_frost_nova'])
for k,v in M.items(): assert valid(v),(k,pts(v),sum(pts(v)))
APLS=['frost','frost_am_afterIL','frost_am_top','frost_am_last']
exps=[dict(label=f'{k}|{a}',talents=fmt(v),aplJson=f'{W}/apl/{a}.json',gear='preraidFrost',iterations=4000) for k,v in M.items() for a in APLS]
R=run(exps,'frost_exp3')
json.dump({k:{'dps':v['dps'],'spells':v.get('spells')} for k,v in R.items()},open(W+'/frost_exp3.res.json','w'))
for k,v in M.items():
    b=R[f'{k}|frost']['dps']
    print(f'{k:20}',pts(v),fmt(v),' '.join(f'{a}={R[f"{k}|{a}"]["dps"]:.1f}({100*(R[f"{k}|{a}"]["dps"]/b-1):+.1f}%)' for a in APLS))
