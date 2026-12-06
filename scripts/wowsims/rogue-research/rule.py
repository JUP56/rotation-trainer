"""Score the knob rule against the best knob setting per build and gear. python3 rule.py [seed ...]"""
import os, sys, json, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
def fixed(d, gear):
    """The sim's default: Use Backstab off."""
    return 'base'
def rule(d, gear):
    """Backstab on iff a dagger main hand, no Mutilate or Hemorrhage (own builders), and Puncturing Wounds 3/3 or Opportunity 3+."""
    ok = gear == 'muti' and not d.get('mutilate') and not d.get('hemorrhage') and (d.get('puncturingWounds', 0) >= 3 or d.get('opportunity', 0) >= 3)
    return 'backstab' if ok else 'base'
VARS = ['base', 'backstab', 'prio', 'novanish']
def evaluate(seed, rulefn, verbose=True):
    R = json.load(open(f'{WORK}/spread{seed}.res.json')); H = json.load(open(f'{WORK}/spread{seed}.builds.json'))
    rows = []
    for k, d in H.items():
        for g in ('muti', 'sinister'):
            r = {v: R[f'{k}|{g}|{v}']['dps'] for v in VARS}
            best = max(r, key=r.get); pick = rulefn(d, g)
            rows.append((k, g, pick, best, 100 * (r[best] / r[pick] - 1), 100 * (r[best] / r['base'] - 1)))
    return rows
def summary(rows, label):
    reg = [x[4] for x in rows]; base = [x[5] for x in rows]
    print(label, 'n', len(rows), 'rule mean regret %.2f max %.1f n>1%% %d | fixed default mean %.2f max %.1f n>1%% %d' % (
        statistics.mean(reg), max(reg), sum(r > 1 for r in reg), statistics.mean(base), max(base), sum(r > 1 for r in base)))
if __name__ == '__main__':
    for seed in map(int, sys.argv[1:] or [11, 22]):
        summary(evaluate(seed, fixed), f'seed {seed} fixed default')
        summary(evaluate(seed, rule), f'seed {seed} rule')
