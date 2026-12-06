import os
import json,re,subprocess,os
# (field, tree, tier, maxrank) in proto order; tiers from the trainer's tree layout
T=[('wand_specialization',0,1,2),('improved_channeling',0,1,5),('arcane_resilience',0,1,3),
('arcane_subtlety',0,2,2),('magic_absorption',0,2,2),('arcane_concentration',0,2,5),('missile_barrage',0,2,2),
('arcane_geometry',0,3,2),('arcane_impact',0,3,3),('arcane_blast',0,3,1),
('arcane_shielding',0,4,2),('improved_counterspell',0,4,2),('arcane_meditation',0,4,3),('arcane_wrath',0,4,1),
('presence_of_mind',0,5,1),('arcane_mind',0,5,5),('arcane_instability',0,6,3),('arcane_power',0,7,1),
('incineration',1,1,5),('accelerant',1,1,5),('ignite',1,2,5),('flame_throwing',1,2,2),('impact',1,2,3),
('burning_soul',1,3,3),('improved_flamestrike',1,3,3),('pyroblast',1,3,1),('improved_fire_blast',1,3,2),
('improved_scorch',1,4,3),('improved_fire_ward',1,4,2),('heating_up',1,4,1),('master_of_elements',1,4,3),
('critical_mass',1,5,3),('blast_wave',1,5,1),('fire_power',1,6,3),('combustion',1,7,1),
('frost_warding',2,1,2),('improved_frostbolt',2,1,5),('precision',2,1,3),('ice_shards',2,2,5),('frostbite',2,2,3),
('improved_frost_nova',2,2,2),('permafrost',2,2,3),('frost_channeling',2,3,3),('improved_blizzard',2,3,3),('ice_lance',2,3,1),
('arctic_reach',2,4,2),('ice_block',2,4,1),('shatter',2,4,3),('improved_cone_of_cold',2,5,3),('cold_snap',2,5,1),
('fingers_of_frost',2,5,2),('winters_chill',2,6,5),('ice_barrier',2,7,1)]
NAMES=[t[0] for t in T]
SIZES=[18,17,18]
def parse(s):
    parts=s.split('-'); d={}
    off=0
    for i,p in enumerate(parts):
        for j,c in enumerate(p): d[NAMES[off+j]]=int(c)
        off+=SIZES[i]
    return d
def fmt(d):
    out=[];off=0
    for sz in SIZES:
        s=''.join(str(d.get(NAMES[off+j],0)) for j in range(sz)); off+=sz
        out.append(s.rstrip('0'))
    return '-'.join(out)
def pts(d): return [sum(d.get(n,0) for n,tr,_,_ in T if tr==k) for k in range(3)]
# dependencies the in-game tree enforces beyond tier points
DEP={'arcane_meditation':('arcane_concentration',5),'arcane_wrath':('arcane_blast',1),'arcane_power':('presence_of_mind',1),
 'heating_up':('pyroblast',1),'ice_lance':None}
def valid(d):
    p=pts(d)
    if sum(p)>51: return False
    for n,tr,tier,mx in T:
        v=d.get(n,0)
        if v>mx: return False
        if v and sum(d.get(m,0) for m,t2,ti2,_ in T if t2==tr and ti2<tier) < 5*(tier-1): return False
        dep=DEP.get(n)
        if v and dep and d.get(dep[0],0)<dep[1]: return False
    return True
WORK=os.environ.get('PILOT_WORK','/tmp/exp')
BIN=os.environ.get('WOWSIMS_DIR','/tmp/wsf')
def run(exps,name,iters=4000):
    for e in exps: e.setdefault('iterations',iters)
    json.dump(exps,open(f'{WORK}/{name}.in.json','w'))
    env=dict(os.environ,ZZ_EXP=f'{WORK}/{name}.in.json',ZZ_OUT=f'{WORK}/{name}.out.json',PATH=os.environ['PATH']+':/root/go/bin')
    r=subprocess.run(['go','test','-count=1','-tags','with_db','./sim/mage','-run','TestZZExp','-timeout','3h'],cwd=BIN,env=env,capture_output=True,text=True)
    if r.returncode: print(r.stdout[-2000:],r.stderr[-2000:])
    return {o['label']:o for o in json.load(open(f'{WORK}/{name}.out.json'))}
