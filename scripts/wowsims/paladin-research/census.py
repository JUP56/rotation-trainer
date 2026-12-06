"""Retribution census builds rebuilt from thott.bot's builds:paladin:retribution page (level 60, counted 2026-12-05, 30-day window):
the points all three top builds share, plus each build's own column. Only the top three are published (87% of Ret Paladins).
Build #2 lists 50 of its 51 points (12/8/31 needs 31 Retribution, the column shows 30); the missing point is not published, so
it is left out and the build is used as 12/8/30."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def camel(s):
    w = s.replace("'", '').replace('-', ' ').split(); return w[0].lower() + ''.join(x.capitalize() for x in w[1:])
SH = {'Divine Strength':5,'Improved Seals':5,'Holy Conduit':2,'Improved Judgement':2,'Conviction':3,'Sanctified Judgement':3,'Unyielding Faith':1,'Seal of Command':1,
      'Pursuit of Justice':2,'Sacred Arbiter':1,'Two-Handed Weapon Specialization':3,'Repentance':1,'Vengeance':3,'Champion of the Light':5}
COLS = [{'Divine Intellect':5,'Precision':3,'Benediction':5,'Unsealed Wrath':1},
        {'Divine Intellect':5,'Precision':3,'Deflection':5},
        {'Reverence':2,'Purifying Power':2,'Divine Favor':1,'Divine Precision':2,'Oath of Light':1,'Holy Shock':1,'Benediction':5}]
SHARE = [72, 9, 6]
CENSUS = {}
for i, c in enumerate(COLS, 1):
    d = {}
    for s in (SH, c):
        for k, v in s.items(): d[camel(k).replace('twoHandedWeaponSpecialization', 'twohandedWeaponSpecialization')] = v
    CENSUS[f'cen_ret{i}'] = d
if __name__ == '__main__':
    for k, d in CENSUS.items(): print(k, pts(d), sum(pts(d)), valid(d), fmt(d), [n for n in d if n not in MAX])
