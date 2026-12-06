"""Writes census.md and knobs.md from the result files."""
import os, sys, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from knobs import build_set, KNOBS
from census import CENSUS
K = json.load(open(f'{WORK}/knobs.res.json'))
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../docs/forever-rogue-research')
B = build_set()
share = {'asn-muti': 'cen_asn1', 'combat-ss': 'cen_combat1', 'combat-venom': 'cen_combat2'}
L = ['# Forever Rogue census (what players run)', '',
 'Source: thott.bot `builds:rogue:<spec>`, Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared + per-build columns. Level 60 Rogues: Combat 67%, Subtlety 21%, Assassination 13% (Assassination is 5,612 characters).', '',
 '| Build | Spec share | Points | Matches a WoWSims preset | Talent string | DPS (4000 fights, matching preset gear) |', '|---|---|---|---|---|---|']
sh = {'cen_asn1': '43% of Assassination', 'cen_asn2': '13%', 'cen_asn3': '8%', 'cen_combat1': '52% of Combat', 'cen_combat2': '15%', 'cen_combat3': '12%', 'cen_sub1': '24% of Subtlety', 'cen_sub2': '9%', 'cen_sub3': '8%'}
pre = {fmt(parse(s)): n for n, (s, g, b) in PRESETS.items()}
for k, d in CENSUS.items():
    key = share_k = next((p for p, c in share.items() if c == k), None) or k
    dps = K[f'{key}|base']['dps'] if f'{key}|base' in K else None
    L.append(f'| {k} | {sh[k]} | {"/".join(map(str, pts(d)))} | {pre.get(fmt(d), "no")} | `{fmt(d)}` | {round(dps) if dps else "-"} |')
L += ['', 'Kami Labs\' Assassination page (rotation from a MythicSim run dated 2026-11-15, page dated 2026-09-14) uses the string of cen_asn2; Method\'s two builds (Mutilate, Combat Venom) are the Asn Muti and Combat Venom presets. Warcraft Tavern names one build ("2/2/8", Subtlety, opens with Ambush) without a point split.']
open(f'{D}/census.md', 'w').write('\n'.join(L) + '\n')
M = ['# Forever Rogue: knobs, gear and gate ablation', '', 'Source: `knobs.py` (163 sims, 4000 fights, 180 s single target). Percentages are against the same build with the APL\'s default settings (Use Backstab as the preset pairs it). Only moves of 1% or more are shown.', '']
for b in B:
    base = K[f'{b}|base']['dps']; rows = []
    for k, o in K.items():
        if k.startswith(b + '|') and not k.endswith('|base'):
            p = 100 * (o['dps'] / base - 1)
            if abs(p) >= 1: rows.append(f'{k.split("|")[1]} {p:+.1f}%')
    M.append(f'- **{b}** ({base:.0f} DPS, {"/".join(map(str, pts(B[b][0])))}, gear {B[b][1]}): ' + ('; '.join(rows) or 'nothing moves 1%'))
open(f'{D}/knobs.md', 'w').write('\n'.join(M) + '\n')
