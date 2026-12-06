"""Rotation knobs (the APL's own constant variables) and per-talent gate ablation on the six presets and the nine census builds.
gate-off = the build keeps the talent but the APL is told it is not known, i.e. the player ignores that talent's spell/line."""
import os, sys, json, copy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from census import CENSUS
APL = json.load(open(f'{BIN}/ui/specs/rogue/dps/apls/default.apl.json'))
# talent/spell ids the APL tests -> field name of the talent
GATES = {14278: 'ghostlyStrike', 1316709: 'deathMark', 1310711: 'flawlessExecution', 14183: 'premeditation', 14177: 'coldBlood',
         13877: 'bladeFlurry', 1329256: 'bloodSplatter', 16511: 'hemorrhage', 399956: 'mutilate', 14171: 'serratedBlades',
         14079: 'improvedAmbush', 1329286: 'bootKnife', 14082: 'dirtyDeeds', 13750: 'adrenalineRush'}
def gate_off(node, ids):
    if isinstance(node, dict):
        for k in ('talentIsKnown', 'spellIsKnown'):
            if k in node:
                sid = (node[k].get('talentId') or node[k].get('spellId') or {}).get('spellId')
                if sid in ids: return {'const': {'val': 'false'}}
        return {k: gate_off(v, ids) for k, v in node.items()}
    if isinstance(node, list): return [gate_off(v, ids) for v in node]
    return node
def build_set():
    B = {}
    for k, (s, g, bs) in PRESETS.items(): B[k] = (parse(s), g, bs)
    seen = {fmt(v[0]) for v in B.values()}
    for k, d in CENSUS.items():
        if fmt(d) in seen: continue
        g = {'asn': 'muti', 'combat': 'sinister', 'sub': 'hemo'}[k[4:].rstrip('123')]
        B[k] = (d, g, False)
    return B
KNOBS = ['Use Backstab', 'Use Vanish for Damage', 'Use Ambush with Ghostly', 'Prio Slice and Dice']
DEFAULT = {'Use Backstab': 'false', 'Use Vanish for Damage': 'true', 'Use Ambush with Ghostly': 'false', 'Prio Slice and Dice': 'false'}
if __name__ == '__main__':
    B = build_set(); exps = []
    ids = {}
    for sid, name in GATES.items():
        a = copy.deepcopy(APL); a['priorityList'] = gate_off(a['priorityList'], {sid}); a['groups'] = gate_off(a['groups'], {sid})
        a['valueVariables'] = gate_off(a['valueVariables'], {sid}); a['prepullActions'] = gate_off(a['prepullActions'], {sid})
        p = f'{WORK}/apl_off_{name}.json'; json.dump(a, open(p, 'w')); ids[name] = p
    for b, (d, g, bs) in B.items():
        base = dict(DEFAULT); base['Use Backstab'] = str(bs).lower()
        exps.append(dict(label=f'{b}|base', talents=fmt(d), gear=g, vars=base))
        for kn in KNOBS:
            v = dict(base); v[kn] = 'false' if base[kn] == 'true' else 'true'
            exps.append(dict(label=f'{b}|knob:{kn}', talents=fmt(d), gear=g, vars=v))
        for gn, ap in ids.items():
            if d.get(gn): exps.append(dict(label=f'{b}|off:{gn}', talents=fmt(d), gear=g, vars=base, aplJson=ap))
        for g2 in ('muti', 'sinister', 'backstab', 'hemo'):
            if g2 != g: exps.append(dict(label=f'{b}|gear:{g2}', talents=fmt(d), gear=g2, vars=base))
    print(len(exps)); run(exps, 'knobs', 4000)
