"""Rogue census builds rebuilt from thott.bot's builds:rogue:<spec> pages (2026-12-05, 30-day window): the points all
three top builds share, plus each build's own column. Only the top three builds per spec are published, so these are the
three most-played builds per spec, not every build."""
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
ASN_SH = {'Malice':5,'Ruthlessness':3,'Improved Slice and Dice':3,'Lethality':2,'Cold Blood':1,'Relentless Strikes':5,'Venom':1,'Seal Fate':3,'Mutilate':1,'Coup de Grace':3,'Puncturing Wounds':3,'Precision':3,'Endurance':2,'Composure':2,'Flawless Execution':1}
ASN = mk(ASN_SH, [
 {'Vigor':1,'Blood Splatter':1,'Vile Poisons':3,'Improved Poisons':2,'Efficient Strikes':2,'Aggression':3,'Opportunity':1},
 {'Vigor':1,'Blood Splatter':1,'Vile Poisons':5,'Lightning Reflexes':2,'Weapon Expertise':1,'Aggression':3},
 {'Vigor':2,'Improved Poisons':5,'Lightning Reflexes':2,'Weapon Expertise':2,'Opportunity':2}])
CMB_SH = {'Malice':5,'Improved Slice and Dice':3,'Vigor':2,'Lethality':2,'Cold Blood':1,'Coup de Grace':3,'Efficient Strikes':2,'Precision':3,'Endurance':2,'Flawless Execution':1,'Weapon Expertise':2,'Aggression':3,'Dual Wield Specialization':2,'Blade Flurry':1,'Flash of Steel':5}
CMB = mk(CMB_SH, [
 {'Ruthlessness':3,'Deflection':1,'Improved Sprint':2,'Composure':2,'Hack and Slash':5,'Adrenaline Rush':1},
 {'Ruthlessness':3,'Vile Poisons':4,'Venom':1,'Deflection':1,'Improved Sprint':2,'Composure':2,'Hack and Slash':1},
 {'Remorseless Attacks':2,'Blood Splatter':1,'Lightning Reflexes':1,'Deflection':3,'Riposte':1,'Hack and Slash':5,'Adrenaline Rush':1}])
SUB_SH = {'Malice':5,'Blood Splatter':1,'Coup de Grace':3,'Efficient Strikes':2,'Dirty Deeds':2,'Improved Ambush':3,'Initiative':3,'Premeditation':1,'Serrated Blades':3,'Elusiveness':2,'Ghostly Strike':1,'Preparation':1,'Hemorrhage':1}
SUB = mk(SUB_SH, [
 {'Improved Gouge':3,'Improved Expose Armor':2,'Vigor':2,'Lethality':2,'Cold Blood':1,'Improved Sprint':2,'Master of Deception':2,'Opportunity':3,'Camouflage':1,'Dirty Tricks':2,'Quick Getaway':1,'Heightened Senses':2},
 {'Improved Gouge':3,'Ruthlessness':3,'Vigor':2,'Lethality':2,'Cold Blood':1,'Improved Sprint':2,'Master of Deception':3,'Opportunity':2,'Camouflage':2,'Dirty Tricks':2,'Quick Getaway':1},
 {'Ruthlessness':3,'Improved Slice and Dice':3,'Precision':3,'Master of Deception':0,'Opportunity':5,'Camouflage':3,'Boot Knife':5,'Death Mark':1}])
CENSUS = {}
for tag, L in (('asn', ASN), ('combat', CMB), ('sub', SUB)):
    for i, d in enumerate(L, 1):
        CENSUS[f'cen_{tag}{i}'] = {k: v for k, v in d.items() if v}
if __name__ == '__main__':
    for k, d in CENSUS.items(): print(k, pts(d), sum(pts(d)), valid(d), fmt(d))
