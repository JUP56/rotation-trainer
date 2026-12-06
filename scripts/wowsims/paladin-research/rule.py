"""Score the setting rule against the best setting per build and weapon. python3 rule.py [seed ...]
Rule (talents + main-hand weapon speed in seconds):
  Holy Shock talented            -> holy_shock APL
  Unsealed Wrath, and speed <= 2.2 or no Seal of Command talent -> uw_sor_sof APL (Seal of Fury twist)
  otherwise                      -> default APL
  seal knob (Use Seal of Command): Seal of Command (talent) when speed >= 2.9 s, else Seal of Righteousness
  Under Unsealed Wrath the default APL twists on its own, so the seal knob only matters without it."""
import os, sys, json, statistics
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
SPEED = {'destiny': 3.6, 'fast2h': 2.0}
def fixed(d, speed):
    """What the sim's Simple rotation does with no weapon input: Holy Shock APL if talented, else default; Seal of Command."""
    return 'holyshock' if d.get('holyShock') else 'default'
def rule(d, speed):
    sor = speed < 2.9 and not d.get('unsealedWrath')
    if d.get('holyShock'): return 'holyshock-sor' if sor else 'holyshock'
    if d.get('unsealedWrath') and (speed <= 2.2 or not d.get('sealOfCommand')): return 'sof'
    return 'default-sor' if sor else 'default'
def evaluate(R, H, weapons, rulefn):
    rows = []
    for k, d in H.items():
        for w in weapons:
            r = {s: R[f'{k}|{w}|{s}']['dps'] for s in ('default', 'default-sor', 'sof', 'holyshock', 'holyshock-sor')}
            best = max(r, key=r.get); pick = rulefn(d, SPEED[w])
            rows.append((k, w, pick, best, 100 * (r[best] / r[pick] - 1)))
    return rows
def summary(rows, label):
    reg = [x[4] for x in rows]
    print(label, 'n', len(rows), 'mean regret %.2f%% max %.1f%% n>1%% %d' % (statistics.mean(reg), max(reg), sum(r > 1 for r in reg)))
if __name__ == '__main__':
    for seed in map(int, sys.argv[1:] or [11, 22]):
        R = json.load(open(f'{WORK}/spread{seed}.res.json')); H = json.load(open(f'{WORK}/spread{seed}.builds.json'))
        ws = sorted({k.split('|')[1] for k in R})
        for fn, nm in ((fixed, 'fixed (sim Simple default)'), (rule, 'rule')):
            summary(evaluate(R, H, ws, fn), f'seed {seed} {nm}')
            if nm == 'rule' and '-v' in os.environ.get('V', ''):
                for x in evaluate(R, H, ws, fn):
                    if x[4] > 1: print('   ', x)
