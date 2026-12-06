"""Frost pass, experiment 2: 60 Frost builds sampled from the thott.bot pick rates (2026-12-05) against the Frost list,
the Winter's Chill rank-gated Frost list, the Frost list plus an Arcane Missiles line, and the four other preset lists."""
import sys,os,json,random
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','mage-pilot'))
from lib import *
W=os.environ.get('PILOT_WORK','/tmp/exp')
seed=int(sys.argv[1]) if len(sys.argv)>1 else 11
random.seed(seed)
CORE=dict(wand_specialization=2,arcane_resilience=3,arcane_subtlety=2,improved_frostbolt=5,precision=3,ice_shards=5,ice_lance=1,shatter=3,
  improved_cone_of_cold=3,cold_snap=1,fingers_of_frost=2,ice_barrier=1)
# (talent, rank, picked-by share) - from builds:mage:frost:60
VAR=[('winters_chill',5,.78),('arcane_concentration',5,.84),('arcane_meditation',3,.45),('frostbite',3,.58),('permafrost',3,.56),('frost_channeling',3,.75),
 ('improved_blizzard',3,.67),('arctic_reach',2,.72),('ice_block',1,.89),('missile_barrage',2,.46),('improved_channeling',5,.32),('improved_frost_nova',2,.31),
 ('frost_warding',2,.24),('magic_absorption',2,.28),('arcane_geometry',2,.27),('arcane_impact',3,.23),('improved_counterspell',2,.14),('arcane_blast',1,.12),('incineration',5,.10)]
def sample():
    d=dict(CORE)
    mx=dict((t[0],t[3]) for t in T)
    for _ in range(40):
        if valid(d): break
        n=random.choice(['frost_channeling','improved_blizzard','frostbite','permafrost','frost_warding','improved_frost_nova','winters_chill_x'])
        if n in mx and d.get(n,0)<mx[n]: d[n]=d.get(n,0)+1
    if random.random()<.78:  # Winter's Chill 5/5 needs 25 points below it: top up with cheap Frost points first
        fill=['frost_channeling','improved_blizzard','frostbite','permafrost','arctic_reach','ice_block','improved_frost_nova','frost_warding']
        for _ in range(60):
            e=dict(d); e['winters_chill']=5
            if valid(e): d=e; break
            n=random.choice(fill)
            if d.get(n,0)<mx[n]: d[n]=d.get(n,0)+1
    order=[v for v in VAR if v[0]!='winters_chill']; random.shuffle(order); order=order+[v for v in VAR if v[0]=='winters_chill']
    for n,r,p in order:
        if random.random()<p:
            e=dict(d); e[n]=r
            if valid(e): d=e
            else:
                for rr in range(r-1,0,-1):
                    e[n]=rr
                    if valid(e): d=e; break
    # fill leftover points in Frost with the picks that cost nothing rotation-wise
    for n in ['frost_channeling','improved_blizzard','arctic_reach','frostbite','permafrost','ice_block','improved_frost_nova','frost_warding','improved_channeling','arcane_meditation','arcane_impact','arcane_geometry']:
        while sum(pts(d))<51:
            e=dict(d); e[n]=d.get(n,0)+1
            if e[n]<=dict((t[0],t[3]) for t in T)[n] and valid(e) : d=e
            else: break
    return d
builds={}
tries=0
while len(builds)<60 and tries<2000:
    tries+=1; d=sample()
    if sum(pts(d))==51 and fmt(d) not in builds.values() and pts(d)[2]>=30: builds[f'f{len(builds):02d}_'+'/'.join(map(str,pts(d)))]=fmt(d)
json.dump(builds,open(f'{W}/frost_builds_{seed}.json','w'))
LISTS={'frost':f'{W}/apl/frost.json','wcgate':None,'am':f'{W}/apl/frost_am_last.json'}
exps=[]
for k,s in builds.items():
    d=parse(s); wc=d.get('winters_chill',0)
    wcl=f'{W}/apl/frost_wc{wc}.json' if 1<=wc<=4 else f'{W}/apl/frost.json'
    exps+= [dict(label=f'{k}|frost',talents=s,aplJson=f'{W}/apl/frost.json',gear='preraidFrost',iterations=2000),
            dict(label=f'{k}|wcgate',talents=s,aplJson=wcl,gear='preraidFrost',iterations=2000)]
    if d.get('missile_barrage'): exps.append(dict(label=f'{k}|am',talents=s,aplJson=f'{W}/apl/frost_am_last.json',gear='preraidFrost',iterations=2000))
    if d.get('missile_barrage'): exps.append(dict(label=f'{k}|am60',talents=s,aplJson=f'{W}/apl/frost_am_mana60.json',gear='preraidFrost',iterations=2000))
    for a in ([] if os.environ.get('FROST_ONLY') else ['arcane','arcaneFireFill','deepFire','ffb']):
        exps.append(dict(label=f'{k}|{a}',talents=s,apl=a,gear='preraidFrost',iterations=2000))
R=run(exps,f'frost_exp2_{seed}')
json.dump({k:{'dps':v['dps'],'err':v.get('error')} for k,v in R.items()},open(f'{W}/frost_exp2_{seed}.res.json','w'))
import statistics
rows=[]
for k,s in builds.items():
    r={a:R[f'{k}|{a}']['dps'] for a in ['frost','wcgate','am','am60','arcane','arcaneFireFill','deepFire','ffb'] if f'{k}|{a}' in R}
    best=max(r,key=r.get); rows.append((k,best,100*(r[best]/r['frost']-1),100*(r['wcgate']/r['frost']-1),(100*(r['am']/r['frost']-1)) if 'am' in r else None, parse(s).get('winters_chill',0),parse(s).get('missile_barrage',0)))
print('n',len(rows),'builds where something beats plain Frost list by >1%:',sum(x[2]>1 for x in rows))
for x in rows:
    if x[2]>1 or (x[5] in (1,2,3,4)): print(x)
print('wcgate gain on WC<5 builds (mean %):',statistics.mean([x[3] for x in rows if 0<x[5]<5] or [0]),'n',len([x for x in rows if 0<x[5]<5]))
print('AM line vs frost on MB builds (mean %):',statistics.mean([x[4] for x in rows if x[4] is not None] or [0]),'n',len([x for x in rows if x[4] is not None]))
def rule_dps(k):
    return R[f'{k}|am60']['dps'] if f'{k}|am60' in R else R[f'{k}|frost']['dps']
best=lambda k:max(R[f'{k}|{a}']['dps'] for a in ['frost','am','am60','wcgate'] if f'{k}|{a}' in R)
reg=[100*(1-rule_dps(k)/best(k)) for k in builds]; fix=[100*(1-R[f'{k}|frost']['dps']/best(k)) for k in builds]
print('regret vs best Frost-list variant, rule (Frost list + Arcane Missiles at <=60 pct mana when Missile Barrage is known): mean %.2f max %.2f n>1pct %d'%(statistics.mean(reg),max(reg),sum(x>1 for x in reg)))
print('regret, plain Frost list for every build: mean %.2f max %.2f n>1pct %d'%(statistics.mean(fix),max(fix),sum(x>1 for x in fix)))
print('no WC builds:',len([x for x in rows if x[5]==0]))
