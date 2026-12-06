"""Writes census.md and knobs.md under the output directory given as argv[1] from gates.res.json and the spread files."""
import os, sys, json, statistics as st
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *; from census import CENSUS
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
g = json.load(open(f'{WORK}/gates.res.json'))
share = {'cen_feral1': '34% of Feral', 'cen_feral2': '24%', 'cen_feral3': '7%', 'cen_bal1': '36% of Balance', 'cen_bal2': '21%', 'cen_bal3': '10%'}
match = {'cen_feral2': 'cat (the page build)', 'cen_bal3': 'balance (WoWSims default; Improved Starfire 2, Dreamstate 0)'}
L = ['# Forever Druid census (what players run)', '',
     'Source: thott.bot `builds:druid:feral` and `builds:druid:balance`, Blizzard character data counted 2026-12-05 over 30 days. Only the top three builds per spec are published, rebuilt in `census.py` from the shared and per-build columns. '
     'Level 60 Druids: Feral Combat 55% (34,188 characters), Balance 19% (11,432); the remaining 26% are Restoration or other, which WoWSims does not simulate for healing. '
     'Feral Bear (tank) is a WoWSims spec but not a DPS rotation, so it is out of scope here.', '',
     '| Build | Spec share | Points | Matches a WoWSims preset | Talent string | DPS (4000 fights, cat gear for Feral) |', '|---|---|---|---|---|---|']
for k, (sp, d) in CENSUS.items():
    p = pts(d); L.append(f'| {k} | {share[k]} | {p[0]}/{p[1]}/{p[2]} | {match.get(k, "no")} | `{fmt(d)}` | {g[k + "|base"]["dps"]:.0f} |')
L += ['', 'WoWSims presets for comparison: Cat `050021-53200032123012125001-055` (9/32/10, 953 DPS), Hybrid `050012-50230302123110125011-055` (8/33/10, 895 on cat gear, 773 on its own hybrid gear), Balance `5532220115001321--5553` (880).',
      'The Feral top-three differ from each other in only a few talents: the first (34%) takes no Shredding Attacks and no Shifting Power, the second (24%) takes both plus Predatory Discipline, the third (7%) trades Rend and Tear for Natural Reaction. All three Balance builds are the same 31 points plus Dreamstate, Improved Starfire, Nature\'s Focus, Heart of the Wild or Subtlety: none of those change a key press.']
open(f'{out}/census.md', 'w').write('\n'.join(L) + '\n')
K = ['# Forever Druid: rotation settings, gates and spread', '',
     'All runs: 180 s single target, 4000 fights, seed 101, noise about 0.07%, so under 0.3% is zero. "Sim list" is WoWSims Forever `adaptive.apl.siml` (Feral Cat) or the rotation in `balance/defaults.siml` (Balance).', '',
     '## Gate ablation and page rule on the named builds (change vs the sim list)', '',
     '| Build | Trainer page rule (fixed) | Ignore Shredding Attacks gate | Ignore Predatory Discipline gate | Ignore Blood Frenzy gate | Ignore Shifting Power gate | List thinks it has Shredding Attacks (it does not) |', '|---|---|---|---|---|---|---|']
f = lambda b, k: f'{(g[f"{b}|{k}"]["dps"] / g[f"{b}|base"]["dps"] - 1) * 100:+.1f}%'
for b in ['cat', 'hybrid', 'cen_feral1', 'cen_feral2', 'cen_feral3']:
    has = {n: parse(PRESETS[b][1] if b in PRESETS else fmt(CENSUS[b][1])).get(n, 0) for n in ('shreddingAttacks',)}
    K.append(f'| {b} | {f(b, "page")} | {f(b, "no_shredding_attacks")} | {f(b, "no_predatory_discipline")} | {f(b, "no_blood_frenzy")} | {f(b, "no_shifting_power")} | {f(b, "force_shredding_attacks") if not has["shreddingAttacks"] else "n/a"} |')
K += ['', 'Reading it: the one gate that matters is **Shredding Attacks**. With it, Shred (42 energy) is the builder and the list is worth 3.4 to 3.6% over ignoring the gate; without it, Shred costs 60 and the list builds with Claw instead. '
      'A fixed Shred rule (what the page prints today) loses 7 to 12% on builds without Shredding Attacks. Predatory Discipline (bite pooling) is worth 1.2%, and the Blood Frenzy and Shifting Power gates are worth nothing measurable (under 0.3%): the Shifting Power line is already guarded by "spell is ready".', '',
      '## The list\'s own constants (Feral, each moved alone; only moves of 0.3% or more are listed)', '',
      '| Build | Constant moved | Change |', '|---|---|---|']
for b in ['cat', 'hybrid', 'cen_feral1', 'cen_feral2', 'cen_feral3']:
    for k, v in g.items():
        if k.startswith(b + '|knob'):
            p = (v['dps'] / g[b + '|base']['dps'] - 1) * 100
            if abs(p) >= 0.3: K.append(f'| {b} | {k.split("|")[1][5:]} | {p:+.2f}% |')
mx = max(((v['dps'] / g[k.split('|')[0] + '|base']['dps'] - 1) * 100 for k, v in g.items() if '|knob' in k))
K += ['', f'No single constant moved gives more than {mx:+.2f}% (the largest gain over any build), so the list is at its own optimum for the knobs it exposes; none of them is a talent-driven choice.', '',
      '## Balance: priority lines removed (the preset and the three census builds agree within 0.2%)', '',
      '| Change | DPS vs the sim list |', '|---|---|']
for k, lab in [('nostarfire', 'No Starfire in Eclipse (Wrath only)'), ('starfirespam', 'Starfire instead of Wrath as the filler'), ('noswarm', 'No Insect Swarm'), ('nomoonfire', 'No Moonfire'), ('nodots', 'Neither dot')]:
    K.append(f'| {lab} | {f("balance", k)} |')
K += ['', 'Balance has no talent branches in its list at all: it presses Moonfire and Insect Swarm when they are known, Wrath, and Starfire while the Eclipse buff is up. The buff only exists with the Eclipse talent, and the dot only with Insect Swarm, so a build without either simply never sees that line.', '',
      '## Random valid builds', '', 'Random valid 51-point builds (Feral: at least 25 points in Feral Combat), seeds 11 (tuning) and 22 (frozen holdout), 40 builds each; Balance 20 builds each. Seed 33 is Feral builds forced without Shredding Attacks.', '',
      '| Set | Variant | Mean vs sim list | Worst | Builds below -1% |', '|---|---|---|---|---|']
import analyze
for seed in ('11', '22'):
    o = analyze.loss(seed)
    for kind, pre in (('Feral', 'f'), ('Balance', 'b')):
        rows = [v for k, v in o.items() if k.startswith(pre)]
        for var in sorted({x for v in rows for x in v[2]}):
            xs = [v[2][var] for v in rows if var in v[2]]
            K.append(f'| seed {seed} {kind} ({len(rows)}) | {var.replace("_", " ")} | {st.mean(xs):+.2f}% | {min(xs):+.2f}% | {sum(1 for x in xs if x < -1)} |')
open(f'{out}/knobs.md', 'w').write('\n'.join(K) + '\n')
