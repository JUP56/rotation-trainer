"""Shared helpers for the Forever Hunter research (dev-time only, no keys).

Talent order, ranks, rows and prerequisites are read from the sim's own tree file
($WOWSIMS_DIR/ui/sim/talents/trees/hunter.json), so nothing here can drift from the sim."""
import json, os, subprocess
from concurrent.futures import ThreadPoolExecutor

BIN = os.environ.get('WOWSIMS_DIR', '/tmp/wsf')
WORK = os.environ.get('HUNTER_WORK', '/tmp/hexp')
os.makedirs(WORK, exist_ok=True)
_tree = json.load(open(f'{BIN}/ui/sim/talents/trees/hunter.json'))
TREES = [t['name'] for t in _tree]
# (name, tree index, row, max rank, prereq name or None), in the talent string's order
T = []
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
    for i, p in enumerate(s.split('-') + ['', '', ''][:max(0, 3 - len(s.split('-')))]):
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

def _chunk(exps, name, k, iters):
    inp = f'{WORK}/{name}.{k}.in.json'; outp = f'{WORK}/{name}.{k}.out.json'
    json.dump(exps, open(inp, 'w'))
    env = dict(os.environ, ZZ_EXP=inp, ZZ_OUT=outp, PATH=os.environ['PATH'] + ':/root/go/bin')
    r = subprocess.run(['go', 'test', '-tags', 'with_db', './sim/hunter', '-run', 'TestZZExp', '-timeout', '3h'], cwd=BIN, env=env, capture_output=True, text=True)
    if r.returncode: print(r.stdout[-1500:], r.stderr[-1500:])
    return json.load(open(outp))

def run(exps, name, iters=4000, jobs=3):
    """Run experiments (dicts with label, talents, gear, vars, ...) through the Go harness in `jobs` parallel processes."""
    for e in exps: e.setdefault('iterations', iters)
    parts = [exps[i::jobs] for i in range(jobs)]
    with ThreadPoolExecutor(jobs) as ex:
        res = list(ex.map(lambda a: _chunk(a[1], name, a[0], iters), enumerate(parts)))
    out = {o['label']: o for r in res for o in r}
    json.dump(out, open(f'{WORK}/{name}.res.json', 'w'))
    return out

# Presets: the sim's five builds (ui/specs/hunter/dps/builds): (talents, APL, gear set, pet, start distance)
PRESETS = {
    'bm': ('5320001505101251-00530502014', 'turret_hawk', 'prebis_turret', 'Cat', 12),
    'mm': ('502-0053552501520051-5', 'turret', 'prebis_turret', 'Cat', 12),
    'sv': ('3-00510503113-52225303000021004', 'turret', 'prebis_turret', 'Cat', 12),
    'sv-melee': ('53200005001-005005-5002302300500221', 'melee', 'prebis_melee', 'Raptor', 5),
    'sv-weave': ('-00530501114-500230230050221051', 'default', 'prebis_weave', 'Cat', 12),
}
APLS = ['default', 'clean_weave', 'normal_weave', 'melee', 'turret', 'turret_hawk', 'turret_multi']
GEARS = ['prebis_weave', 'prebis_melee', 'prebis_turret']
FANCY = {}
for _t in _tree:
    for _x in _t['talents']: FANCY[_x['fancyName']] = _x['fieldName']
