"""Druid census builds rebuilt from thott.bot's builds:druid:feral / builds:druid:balance pages (2026-12-05, 30-day window):
the points all three top builds share, plus each build's own column. Only the top three per spec are published."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def camel(s):
    w = s.replace("'", '').split(); return w[0].lower() + ''.join(x.capitalize() for x in w[1:])
def mk(shared, cols):
    out = []
    for col in cols:
        d = {}
        for s in (shared, col):
            for k, v in s.items(): d[camel(k)] = v
        out.append(d)
    return out
FERAL_SH = {'Genesis':5,"Nature's Majesty":2,"Nature's Reach":2,'Ferocity':5,'Feral Swiftness':2,'Savage Fury':2,'Feral Charge':1,'Sharpened Claws':2,'Predatory Strikes':3,'Leader of the Pack':1,'Natural Instinct':2,'Heart of the Wild':5}
FERAL = mk(FERAL_SH, [
 {'Feral Instinct':3,'Thick Hide':3,'Lacerate':1,'Blood Frenzy':1,'Rend and Tear':5,'Primal Bite':1,'Naturalist':5},                 # 34%
 {'Furor':3,'Shredding Attacks':3,'Predatory Discipline':1,'Blood Frenzy':2,'Rend and Tear':4,'Shifting Power':1,'Naturalist':5},   # 24%
 {'Feral Instinct':3,'Thick Hide':3,'Lacerate':1,'Blood Frenzy':2,'Natural Reaction':5,'Primal Bite':1,'Naturalist':4}])            # 7%
BAL_SH = {'Starlight Wrath':5,'Genesis':5,'Moonglow':3,'Moon and Stars':2,"Nature's Majesty":2,"Nature's Reach":2,"Nature's Splendor":1,'Insect Swarm':1,'Vengeance':5,"Nature's Grace":1,'Eclipse':3,'Moonkin Form':1,'Naturalist':5,'Reflection':3}
BAL = mk(BAL_SH, [
 {'Improved Starfire':2,'Dreamstate':5,"Nature's Focus":5},                      # 36%, 38/0/13
 {'Dreamstate':5,'Heart of the Wild':5,'Subtlety':2},                            # 21%, 36/0/15
 {'Improved Starfire':2,"Nature's Focus":5,'Heart of the Wild':5}])              # 10%, 33/0/18
CENSUS = {}
for tag, spec, L in (('feral', 'feral', FERAL), ('bal', 'balance', BAL)):
    for i, d in enumerate(L, 1):
        CENSUS[f'cen_{tag}{i}'] = (spec, {k: v for k, v in d.items() if v})
if __name__ == '__main__':
    for k, (sp, d) in CENSUS.items(): print(k, pts(d), sum(pts(d)), valid(d), fmt(d))
