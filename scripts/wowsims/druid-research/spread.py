"""Random valid builds: `python3 spread.py <seed> [n]`. Feral builds are scored under the sim's list, the trainer page's fixed
rule and the list with each of its four talent gates ignored; Balance builds under the sim's list and its line removals.
Seeds used: 11 (rule tuning), 22 (frozen holdout)."""
import os, sys, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
from aplvariants import *

def random_build(rng, w):
    d = {}
    while sum(d.values()) < 51:
        c = [n for n, tr, row, mx, pre in T
             if d.get(n, 0) < mx and sum(d.get(m, 0) for m, t2, r2, *_ in T if t2 == tr and r2 < row) >= 5 * row
             and (not pre or d.get(pre, 0) >= MAX[pre])]
        if not c: break
        tree = rng.choices(range(3), w)[0]
        c2 = [n for n in c if TREE_OF[n] == tree] or c
        n = rng.choice(c2); d[n] = d.get(n, 0) + 1
    assert valid(d); return d

if __name__ == '__main__':
    seed = int(sys.argv[1]); n = int(sys.argv[2]) if len(sys.argv) > 2 else 40
    rng = random.Random(seed)
    page = feral_page_rule(); abl = {g: feral_ablate(g) for g in FERAL_GATES}
    bal = {'nostarfire': bal_variant('nostarfire', drop=['cast starfire']), 'noswarm': bal_variant('noswarm', drop=['multidot(insect_swarm'])}
    exps = []; meta = {}
    for i in range(n):
        d = random_build(rng, [0.1, 0.75, 0.15])
        if pts(d)[1] < 25: continue
        s = fmt(d); meta[f'f{i}'] = s
        exps.append(dict(label=f'f{i}|base', spec='feral', talents=s, gear='cat'))
        exps.append(dict(label=f'f{i}|page', spec='feral', talents=s, gear='cat', aplSiml=page))
        for g in FERAL_GATES: exps.append(dict(label=f'f{i}|no_{g}', spec='feral', talents=s, gear='cat', aplSiml=abl[g]))
    for i in range(n // 2):
        d = random_build(rng, [0.65, 0.05, 0.30]); s = fmt(d); meta[f'b{i}'] = s
        exps.append(dict(label=f'b{i}|base', spec='balance', talents=s))
        for k, p in bal.items(): exps.append(dict(label=f'b{i}|{k}', spec='balance', talents=s, aplSiml=p))
    print(len(exps))
    res = run(exps, f'spread{seed}', 4000)
    json.dump(meta, open(f'{WORK}/spread{seed}.meta.json', 'w'))
    print({k: v['error'][:80] for k, v in res.items() if v.get('error')})
