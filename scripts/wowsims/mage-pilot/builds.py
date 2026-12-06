import os
import sys,random; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from lib import *
def mk(**kw): return kw
common_arc=dict(improved_channeling=5,arcane_subtlety=2,arcane_concentration=5,missile_barrage=2,arcane_blast=1,arcane_meditation=3,arcane_wrath=1,presence_of_mind=1,arcane_mind=5,arcane_instability=3,arcane_power=1,incineration=5,precision=3)
B={}
B['cen_arc1_32/16/3']=parse('050205203100311531-525000012001-003')
B['cen_arc2_35/13/3']=parse('050205223101311531-5500003-003')
d=dict(common_arc,wand_specialization=2,accelerant=5,ignite=3,pyroblast=1,improved_fire_blast=2,heating_up=1); B['cen_arc3_31/17/3']=d
fire_core=dict(accelerant=5,ignite=5,pyroblast=1,improved_fire_blast=2,improved_scorch=3,heating_up=1,master_of_elements=3,critical_mass=3,fire_power=3,precision=3)
B['cen_fire1_16/32/3']=dict(fire_core,improved_channeling=5,arcane_subtlety=2,arcane_concentration=5,missile_barrage=2,arcane_blast=1,arcane_meditation=1,incineration=5,combustion=1)
B['cen_fire2_0/29/22']=dict(accelerant=5,ignite=5,pyroblast=1,improved_fire_blast=2,improved_scorch=3,heating_up=1,master_of_elements=3,critical_mass=3,fire_power=3,incineration=3,frost_warding=2,ice_shards=5,frost_channeling=3,improved_blizzard=2,ice_lance=1,ice_block=1,shatter=3,fingers_of_frost=2,precision=3)
B['cen_fire3_12/36/3']=dict(fire_core,wand_specialization=2,arcane_resilience=3,arcane_subtlety=2,arcane_concentration=5,incineration=5,burning_soul=3,blast_wave=1,combustion=1)
fr=dict(improved_frostbolt=5,precision=3,ice_shards=5,ice_lance=1,shatter=3,improved_cone_of_cold=3,cold_snap=1,fingers_of_frost=2,winters_chill=5,ice_barrier=1)
B['cen_frost1_18/0/33']=dict(fr,arcane_concentration=5,arcane_impact=3,arcane_meditation=3,arcane_subtlety=2,arcane_resilience=3,wand_specialization=2,frost_channeling=3,improved_blizzard=1)
B['cen_frost2_7/0/44']=dict(fr,wand_specialization=2,arcane_resilience=3,arcane_subtlety=2,frostbite=3,permafrost=3,frost_channeling=3,improved_blizzard=3,arctic_reach=2,ice_block=1)
for n,s in [('pre_fire','0502052001001-55500001230133031-003'),('pre_ffb','-5550000123011303-2035010311013002'),('pre_frostincin','203205-5-053500011121331251'),('pre_frostmed','2032250100003--053500001121331251'),('pre_skyLT','0502052011001-54500001230133031-003')]:
    B[n]=parse(s)
for k,v in B.items(): assert valid(v),(k,pts(v))
random.seed(7)
def rnd(arch):
    d={}
    w={n:1.0 for n,_,_,_ in T}
    pref={'arc':0,'fire':1,'frost':2}
    for _ in range(400):
        if sum(pts(d))>=51: break
        n,tr,ti,mx=random.choices(T,weights=[ (6 if (arch[0]==t[1]) else 3 if (len(arch)>1 and arch[1]==t[1]) else 0.2)*(1) for t in T])[0]
        if d.get(n,0)>=mx: continue
        e=dict(d); e[n]=d.get(n,0)+1
        if valid(e): d=e
    return d
i=0
archs=[(0,1),(0,1),(0,1),(1,0),(1,0),(1,2),(2,1),(2,0),(0,2),(1,),(0,),(2,)]
while len([k for k in B if k.startswith('rnd')])<30:
    a=archs[i%len(archs)]; i+=1
    d=rnd(a)
    if sum(pts(d))==51 and fmt(d) not in [fmt(v) for v in B.values()]: B[f'rnd{i:02d}_'+'/'.join(map(str,pts(d)))]=d
