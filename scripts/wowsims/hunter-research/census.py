"""Hunter census builds rebuilt from thott.bot's builds:hunter:<spec> pages (counted 2026-12-05, 30-day window): the points all
three top builds share, plus each build's own column. Only the top three builds per spec are published."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def mk(shared, cols):
    return [{FANCY[k]: v for s in (shared, c) for k, v in s.items() if v} for c in cols]
BM_SH = {'Deadly Aspects':5,'Focused Fire':2,'Bestial Swiftness':1,'Ferocity':5,'Summon Hawk':1,'Intimidation':1,'Bestial Discipline':2,'Bestial Wrath':1,'Lethal Attacks':5,'Careful Aim':5,'Rapid Killing':2,'Trueshot Aura':1,'Mortal Shots':4}
BM = mk(BM_SH, [{'Endurance Training':3,'Unleashed Fury':5,'Frenzy':5,'Improved Stings':3},
                {'Endurance Training':1,'Improved Revive Pet':2,'Pathfinding':2,'Unleashed Fury':4,'Frenzy':4,'Hawk Eye':3},
                {'Endurance Training':1,'Improved Revive Pet':2,'Unleashed Fury':5,'Frenzy':5,'Efficiency':3}])
MM_SH = {'Deadly Aspects':5,'Lethal Attacks':5,'Improved Stings':3,'Efficiency':5,'Careful Aim':5,'Rapid Killing':2,'Lone Wolf':1,'Trueshot Aura':1,'Mortal Shots':5,'Rapid Recuperation':2,'Ranged Weapon Specialization':5,'Sniper Shot':1}
MM = mk(MM_SH, [{'Improved Arcane Shot':5,'Barrage':1,'Improved Tracking':5},
                {'Hawk Eye':3,'Barrage':3,'Improved Tracking':5},
                {'Hawk Eye':3,'Improved Arcane Shot':5,'Barrage':3,'Improved Tracking':0}])
# build 3 of MM is 5/46/0: it drops Improved Tracking and the shared Improved Stings stays
SV_SH = {'Lethal Attacks':5,'Careful Aim':5,'Improved Tracking':5,'Savage Strikes':2,'Survivalist':3,'Clever Traps':2,'Surefooted':3,"Predator's Edge":5,'Resourcefulness':2,'Expose Prey':2,'Strider Kick':1}
SV = mk(SV_SH, [{'Improved Stings':3,'Improved Arcane Shot':1,'Lone Wolf':1,'Trueshot Aura':1,'Mortal Shots':4,'Lightning Reflexes':5,'Lacerating Strikes':1},
                {'Deadly Aspects':5,'Endurance Training':1,'Focused Fire':2,'Improved Revive Pet':2,'Unleashed Fury':5,'Summon Hawk':1},
                {'Deadly Aspects':5,'Rapid Killing':2,'Lone Wolf':1,'Survivalist\'s Discipline':2,'Lightning Reflexes':5,'Lacerating Strikes':1}])
CENSUS = {}
for tag, L in (('bm', BM), ('mm', MM), ('sv', SV)):
    for i, d in enumerate(L, 1): CENSUS[f'cen_{tag}{i}'] = d
if __name__ == '__main__':
    for k, d in CENSUS.items(): print(k, pts(d), sum(pts(d)), valid(d), fmt(d))
