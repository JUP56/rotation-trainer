"""Shared helpers for the Forever Druid research (dev-time only, no keys).

Talent order, ranks, rows and prerequisites are read from the sim's own tree file
($WOWSIMS_DIR/ui/sim/talents/trees/druid.json), so nothing here can drift from the sim.
Spell names for the sim's spell ids come from sim/druid/spell_data_auto_gen.go."""
import json, os, re, subprocess
from concurrent.futures import ThreadPoolExecutor

BIN = os.environ.get('WOWSIMS_DIR', '/tmp/wsf')
WORK = os.environ.get('DRUID_WORK', '/tmp/dexp')
os.makedirs(WORK, exist_ok=True)
_tree = json.load(open(f'{BIN}/ui/sim/talents/trees/druid.json'))
TREES = [t['name'] for t in _tree]
T = []   # (name, tree index, row, max rank, prereq name or None), in the talent string's order
FANCY = {}
for ti, tree in enumerate(_tree):
    at = {(x['location']['rowIdx'], x['location']['colIdx']): x['fieldName'] for x in tree['talents']}
    for x in tree['talents']:
        pl = x.get('prereqLocation')
        T.append((x['fieldName'], ti, x['location']['rowIdx'], x['maxPoints'], at[(pl['rowIdx'], pl['colIdx'])] if pl else None))
        FANCY[x['fieldName']] = x['fancyName']
NAMES = [t[0] for t in T]
SIZES = [sum(1 for t in T if t[1] == k) for k in range(3)]
MAX = {t[0]: t[3] for t in T}
TREE_OF = {t[0]: t[1] for t in T}

def parse(s):
    d = {}; off = 0
    parts = s.split('-')
    parts += [''] * (3 - len(parts))
    for i, p in enumerate(parts):
        for j, c in enumerate(p): d[NAMES[off + j]] = int(c)
        off += SIZES[i]
    return {k: v for k, v in d.items() if v}

def fmt(d):
    out = []; off = 0
    for sz in SIZES:
        out.append(''.join(str(d.get(NAMES[off + j], 0)) for j in range(sz)).rstrip('0')); off += sz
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

def snake(n): return re.sub(r'([A-Z])', lambda m: '_' + m.group(1).lower(), n)

# spell id -> name, from the sim's spell table
SPELL = {}
for line in open(f'{BIN}/sim/druid/spell_data_auto_gen.go'):
    m = re.match(r'\s+(\w+):\s+spelldata\.(?:Ranked|Talent|Spell)\w*\(([^)]*)\)', line)
    if m:
        for i in re.findall(r'\d+', m.group(2)): SPELL[int(i)] = m.group(1)

def spell_name(sid):
    m = re.match(r'spell_id:(\d+)', sid)
    if m: return SPELL.get(int(m.group(1)), sid)
    return sid

def _chunk(exps, name, k):
    inp = f'{WORK}/{name}.{k}.in.json'; outp = f'{WORK}/{name}.{k}.out.json'
    json.dump(exps, open(inp, 'w'))
    env = dict(os.environ, ZZ_EXP=inp, ZZ_OUT=outp, PATH=os.environ['PATH'] + ':/root/go/bin')
    r = subprocess.run(['go', 'test', '-tags', 'with_db', './sim/druid/zzexp', '-run', 'TestZZExp', '-timeout', '3h'], cwd=BIN, env=env, capture_output=True, text=True)
    if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:])
    return json.load(open(outp))

def run(exps, name, iters=4000, jobs=4):
    """Run experiments (dicts with label, spec, talents, gear, vars, aplSiml ...) through the Go harness in `jobs` parallel processes."""
    for e in exps: e.setdefault('iterations', iters)
    parts = [exps[i::jobs] for i in range(jobs)]
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(lambda a: _chunk(a[1], name, a[0]), [(i, p) for i, p in enumerate(parts) if p]))
    out = {o['label']: o for r in res for o in r}
    json.dump(out, open(f'{WORK}/{name}.res.json', 'w'))
    return out

# name: (spec, talents, gear)
PRESETS = {
    'cat': ('feral', '050021-53200032123012125001-055', 'cat'),
    'hybrid': ('feral', '050012-50230302123110125011-055', 'hybrid'),
    'balance': ('balance', '5532220115001321--5553', ''),
}
