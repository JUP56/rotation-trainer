"""Writes census.md and knobs.md under docs/forever-hunter-research from the matrix and knobs results."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
from rule import pick, tree_of
M = json.load(open(f'{WORK}/matrix.res.json')); K = json.load(open(f'{WORK}/knobs.res.json'))
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-hunter-research'); os.makedirs(D, exist_ok=True)
share = {'bm': ('BM', '53% / 12% / 8% of BM'), 'mm': ('MM', '37% / 14% / 5% of MM'), 'sv': ('SV', '23% / 22% / 10% of SV')}
SH = {'cen_bm1': '53% of BM', 'cen_bm2': '12%', 'cen_bm3': '8%', 'cen_mm1': '37% of MM', 'cen_mm2': '14%', 'cen_mm3': '5%', 'cen_sv1': '23% of SV', 'cen_sv2': '22%', 'cen_sv3': '10%'}
PM = {'cen_bm1': 'bm (within 2 points)', 'cen_sv1': 'sv-weave (within 2 points)', 'cen_mm1': 'mm (within 3 points)'}
out = ['# Forever Hunter census (what players run)', '',
 'Source: thott.bot `builds:hunter:<spec>` (3 of the free lookups), Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared + per-build columns. Level 60 Hunters: Beast Mastery 52% (27,674 characters), Marksmanship 35%, Survival 13%.', '',
 'Best APL = the best of the seven WoWSims Hunter lists, on the gear set the build\'s own playstyle uses. DPS = 4000 fights, one target, 180 s.', '',
 '| Build | Spec share | Points | Preset it resembles | Talent string | Best APL on weave / turret / melee gear (DPS) |', '|---|---|---|---|---|---|']
for k, d in CENSUS.items():
    cells = []
    for g in GEARS:
        a = max(APLS, key=lambda x: M[f'{k}|{x}|{g}']['dps']); cells.append(f'{a} {M[f"{k}|{a}|{g}"]["dps"]:.0f}')
    out.append(f'| {k} | {SH[k]} | {"/".join(map(str, pts(d)))} | {PM.get(k, "no")} | `{fmt(d)}` | {" / ".join(cells)} |')
out += ['', 'The three sims\' presets are the most-played builds in their spec: the BM preset is within two points of cen_bm1, the SV Weave preset within two of cen_sv1, and the MM preset within three of cen_mm1. Method (updated 2026-11-29 for 1.60.1) names a Beast Mastery build and two Survival playstyles (Ranged/Melee Weaving and Full Melee, which adds Summon Hawk and Counterattack) but gives no point splits or strings.']
open(D + '/census.md', 'w').write('\n'.join(out) + '\n')
o = ['# Forever Hunter: rotation switches and playstyle matrix', '',
 '## Switches (the in-game Simple rotation\'s variables), flipped one at a time', '',
 'Each build on the list its main tree picks, on that playstyle\'s gear. Only changes of 1% or more are shown. A negative value means flipping the switch loses DPS, so the shown default is right for that build.', '',
 '| Build | APL | Switch flipped | DPS change |', '|---|---|---|---|']
for k, v in K.items():
    b, a, n = k.split('|')
    if n == 'base': continue
    c = 100 * (v['dps'] / K[f'{b}|{a}|base']['dps'] - 1)
    if abs(c) >= 1: o.append(f'| {b} | {a} | {n} | {c:+.1f}% |')
o += ['', '## Playstyle x weapon matrix (percent of the best of the 21 combinations for that build)', '',
 'Rows are builds, columns are APL on the gear set shown (W = two-hander and bow, the weave set; T = two-hander kept for stats, standing still; M = dual wield).', '',
 '| Build | best | default W | default M | turret T | turret_hawk T | melee M | normal_weave W | normal_weave M | clean_weave W |', '|---|---|---|---|---|---|---|---|---|---|']
bs = sorted({k.split('|')[0] for k in M}, key=lambda b: list(PRESETS).index(b) if b in PRESETS else 10 + list(CENSUS).index(b))
for b in bs:
    best = max(v['dps'] for k, v in M.items() if k.startswith(b + '|'))
    bk = max((k for k in M if k.startswith(b + '|')), key=lambda k: M[k]['dps'])
    c = lambda a, g: f'{100 * M[f"{b}|{a}|{g}"]["dps"] / best:.0f}'
    o.append(f'| {b} | {bk.split("|", 1)[1]} {best:.0f} | {c("default","prebis_weave")} | {c("default","prebis_melee")} | {c("turret","prebis_turret")} | {c("turret_hawk","prebis_turret")} | {c("melee","prebis_melee")} | {c("normal_weave","prebis_weave")} | {c("normal_weave","prebis_melee")} | {c("clean_weave","prebis_weave")} |')
open(D + '/knobs.md', 'w').write('\n'.join(o) + '\n')
