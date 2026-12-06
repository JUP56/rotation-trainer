"""Score APL-picking rules against the best of the seven APLs, per build and gear set (matrix.res.json, spread.<seed>.res.json)."""
import os, sys, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
APL_NAMES = APLS
def tree_of(d):
    p = pts(d); return ['bm', 'mm', 'sv'][p.index(max(p))]
def pick(d, gear, version='v3'):
    """v3b (frozen before seed 22 was scored). Inputs: the talents and the weapon setup (gear set: two-hander + bow = prebis_weave,
    two-hander for stats with the shots stood still = prebis_turret, dual wield = prebis_melee)."""
    if version == 'fixed': return 'default'
    t = tree_of(d); sniper = bool(d.get('sniperShot')); kick = bool(d.get('striderKick'))
    if gear == 'prebis_melee':
        if kick and d.get('exposePrey'): return 'melee' if d.get('summonHawk') else 'normal_weave'
        if kick: return 'default'
        return 'turret' if sniper else 'turret_hawk' if t == 'bm' else 'default'
    if gear == 'prebis_turret' and sniper and t == 'mm': return 'turret'
    return 'default'
def score(res, version, builds=None):
    by = collections.defaultdict(dict)
    for k, o in res.items():
        b, a, g = k.split('|'); by[(b, g)][a] = o['dps']
    loss = []
    for (b, g), m in by.items():
        if builds and b not in builds: continue
        d = BUILDS[b]; best = max(m.values()); loss.append((100 * (1 - m[pick(d, g, version)] / best), b, g))
    return loss
BUILDS = {}
if __name__ == '__main__':
    from census import CENSUS
    seed = sys.argv[1] if len(sys.argv) > 1 else None
    if seed:  # python3 rule.py 22: score the random builds of that spread seed
        BUILDS.update(json.load(open(f'{WORK}/spread{seed}.builds.json')))
        R = json.load(open(f'{WORK}/spread{seed}.res.json'))
    else:  # no seed: presets + census (matrix.res.json)
        for k, v in PRESETS.items(): BUILDS[k] = parse(v[0])
        BUILDS.update(CENSUS)
        R = json.load(open(f'{WORK}/matrix.res.json'))
    for v in ('fixed', 'v3'):
        l = score(R, v); print(v, 'mean %.2f max %.2f over1%% %d of %d' % (sum(x[0] for x in l) / len(l), max(l)[0], sum(x[0] > 1 for x in l), len(l)))
        print('  worst', sorted(l, reverse=True)[:5])
