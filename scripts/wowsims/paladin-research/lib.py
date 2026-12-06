"""Shared helpers for the Forever Paladin research (dev-time only, no keys).

Talent order, ranks, rows and prerequisites are read from the sim's own tree file
($WOWSIMS_DIR/ui/sim/talents/trees/paladin.json), so nothing here can drift from the sim.
Trees in string order: Holy, Protection, Retribution."""
import json, os, subprocess, re
from concurrent.futures import ThreadPoolExecutor

BIN = os.environ.get('WOWSIMS_DIR', '/tmp/wsf')
WORK = os.environ.get('PALADIN_WORK', '/tmp/pexp')
os.makedirs(WORK, exist_ok=True)
_tree = json.load(open(f'{BIN}/ui/sim/talents/trees/paladin.json'))
TREES = [t['name'] for t in _tree]
T = []  # (name, tree index, row, max rank, prereq name or None), in the talent string's order
for ti, tree in enumerate(_tree):
    at = {(x['location']['rowIdx'], x['location']['colIdx']): x['fieldName'] for x in tree['talents']}
    for x in tree['talents']:
        pl = x.get('prereqLocation')
        T.append((x['fieldName'], ti, x['location']['rowIdx'], x['maxPoints'], at[(pl['rowIdx'], pl['colIdx'])] if pl else None))
NAMES = [t[0] for t in T]
SIZES = [sum(1 for t in T if t[1] == k) for k in range(3)]
MAX = {t[0]: t[3] for t in T}
TREE_OF = {t[0]: t[1] for t in T}

def parse(s):
    d = {}; off = 0
    parts = s.split('-'); parts += [''] * (3 - len(parts))
    for i, p in enumerate(parts):
        for j, c in enumerate(p): d[NAMES[off + j]] = int(c)
        off += SIZES[i]
    return {k: v for k, v in d.items() if v}

def fmt(d):
    out = []; off = 0
    for sz in SIZES:
        out.append(''.join(str(d.get(NAMES[off + j], 0)) for j in range(sz)).rstrip('0')); off += sz
    while out and not out[-1]: out.pop()
    return '-'.join(out)

def pts(d): return [sum(d.get(n, 0) for n, tr, *_ in T if tr == k) for k in range(3)]

def valid(d, total=51):
    """Tier rule (5 points per row in the same tree above), rank caps, prerequisite talent maxed."""
    if sum(pts(d)) > total: return False
    for n, tr, row, mx, pre in T:
        v = d.get(n, 0)
        if not v: continue
        if v > mx: return False
        if sum(d.get(m, 0) for m, t2, r2, *_ in T if t2 == tr and r2 < row) < 5 * row: return False
        if pre and d.get(pre, 0) < MAX[pre]: return False
    return True

def _chunk(exps, name, k):
    inp = f'{WORK}/{name}.{k}.in.json'; outp = f'{WORK}/{name}.{k}.out.json'
    json.dump(exps, open(inp, 'w'))
    env = dict(os.environ, ZZ_EXP=inp, ZZ_OUT=outp, PATH=os.environ['PATH'] + ':/usr/local/go/bin:/root/go/bin')
    r = subprocess.run(['go', 'test', '-tags', 'with_db', './sim/paladin/retribution', '-run', 'TestZZExp', '-timeout', '3h', '-count=1'], cwd=BIN, env=env, capture_output=True, text=True)
    if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:])
    return json.load(open(outp))

def run(exps, name, iters=4000, jobs=4):
    """Run experiments (dicts with label, talents, base, apl, gear, vars, ...) through the Go harness in `jobs` parallel processes."""
    for e in exps: e.setdefault('iterations', iters)
    parts = [exps[i::jobs] for i in range(jobs)]
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(lambda a: _chunk(a[1], name, a[0]), enumerate(parts)))
    out = {o['label']: o for r in res for o in r}
    json.dump(out, open(f'{WORK}/{name}.res.json', 'w'))
    return out

# the sim's own Retribution builds: name -> (talents, base suite, APL the sim's Simple rotation picks)
PRESETS = {
    'uw':       ('050050002-503-05233011201301351', 'ret', 'default'),        # Unsealed Wrath, presets.ts build
    'uw-sof':   ('050050002-503-05233011201301351', 'ret', 'uw_sor_sof'),     # same talents, Seal of Fury twist APL
    'holyshock': ('05025210221001--0523330110130035', 'shock', 'holy_shock'),  # Holy Shock build
}

def names():
    """spell id -> name from the sim's own name table."""
    d = json.load(open(f'{BIN}/sim/siml/names.json'))
    m = {}
    for sect in ('paladin',):
        for kind, ents in d['classes'][sect].items():
            for n, e in ents.items():
                if isinstance(e, dict) and 'spellId' in e: m.setdefault(e['spellId'], n)
    return m

def casts(o):
    """spell name -> casts per fight (spells only)."""
    nm = names(); m = {}
    for s in o.get('spells', []):
        mm = re.match(r'spell_id:(\d+)', s['id'])
        if mm and int(mm.group(1)) in nm:
            k = re.sub(r'_\d+(_tag\d+)?$', '', nm[int(mm.group(1))]); k = {'judgement_of_command': 'judgement', 'judgement_of_righteousness': 'judgement', 'judgement_of_the_crusader': 'judgement', 'judgement_of_fury': 'judgement'}.get(k, k)
            m[k] = m.get(k, 0) + s['casts']
    return m
