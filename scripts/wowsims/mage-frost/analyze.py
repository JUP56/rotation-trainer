"""Summarise a finished exp2 run without re-simming: python3 analyze.py <seed>"""
import sys,os,json,statistics
W=os.environ.get('PILOT_WORK','/tmp/exp'); seed=sys.argv[1]
R=json.load(open(f'{W}/frost_exp2_{seed}.res.json')); builds=json.load(open(f'{W}/frost_builds_{seed}.json'))
rule=lambda k:R[f'{k}|am60']['dps'] if f'{k}|am60' in R else R[f'{k}|frost']['dps']
best=lambda k:max(R[f'{k}|{a}']['dps'] for a in ['frost','am','am60','wcgate'] if f'{k}|{a}' in R)
reg=[100*(1-rule(k)/best(k)) for k in builds]; fix=[100*(1-R[f'{k}|frost']['dps']/best(k)) for k in builds]
mb=[k for k in builds if f'{k}|am60' in R]
am60=[100*(R[f'{k}|am60']['dps']/R[f'{k}|frost']['dps']-1) for k in mb]
print(f'seed {seed}: builds {len(builds)}, with Missile Barrage {len(mb)}')
print('rule regret mean %.2f max %.2f n>1%%: %d'%(statistics.mean(reg),max(reg),sum(x>1 for x in reg)))
print('plain Frost list regret mean %.2f max %.2f n>1%%: %d'%(statistics.mean(fix),max(fix),sum(x>1 for x in fix)))
if am60: print('mana-gated AM vs plain on MB builds: mean %.2f min %.2f max %.2f'%(statistics.mean(am60),min(am60),max(am60)))
