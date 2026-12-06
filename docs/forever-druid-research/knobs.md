# Forever Druid: rotation settings, gates and spread

All runs: 180 s single target, 4000 fights, seed 101, noise about 0.07%, so under 0.3% is zero. "Sim list" is WoWSims Forever `adaptive.apl.siml` (Feral Cat) or the rotation in `balance/defaults.siml` (Balance).

## Gate ablation and page rule on the named builds (change vs the sim list)

| Build | Trainer page rule (fixed) | Ignore Shredding Attacks gate | Ignore Predatory Discipline gate | Ignore Blood Frenzy gate | Ignore Shifting Power gate | List thinks it has Shredding Attacks (it does not) |
|---|---|---|---|---|---|---|
| cat | -1.5% | -3.6% | -1.2% | -0.2% | -0.1% | n/a |
| hybrid | -12.0% | +0.0% | -0.1% | +0.0% | -0.2% | -10.1% |
| cen_feral1 | -8.3% | +0.0% | +0.0% | +0.0% | +0.0% | -5.6% |
| cen_feral2 | -1.5% | -3.4% | -1.2% | -0.2% | -0.0% | n/a |
| cen_feral3 | -7.2% | +0.0% | +0.0% | -0.0% | +0.0% | -5.1% |

Reading it: the one gate that matters is **Shredding Attacks**. With it, Shred (42 energy) is the builder and the list is worth 3.4 to 3.6% over ignoring the gate; without it, Shred costs 60 and the list builds with Claw instead. A fixed Shred rule (what the page prints today) loses 7 to 12% on builds without Shredding Attacks. Predatory Discipline (bite pooling) is worth 1.2%, and the Blood Frenzy and Shifting Power gates are worth nothing measurable (under 0.3%): the Shifting Power line is already guarded by "spell is ready".

## The list's own constants (Feral, each moved alone; only moves of 0.3% or more are listed)

| Build | Constant moved | Change |
|---|---|---|
| cat | Bite minimum CP with Blood Frenzy=3 | -0.48% |
| cat | Shifting Power energy ceiling=40 | -0.45% |
| cat | Paid-builder energy threshold=45 | -0.34% |
| hybrid | Rip target CP=5 | -0.36% |
| hybrid | Shifting Power energy ceiling=40 | -0.37% |
| cen_feral1 | Rip target CP=3 | -0.81% |
| cen_feral1 | Rip target CP=5 | -0.45% |
| cen_feral1 | Paid-builder energy threshold=45 | -0.61% |
| cen_feral2 | Bite minimum CP with Blood Frenzy=3 | -0.36% |
| cen_feral2 | Shifting Power energy ceiling=40 | -0.38% |
| cen_feral3 | Paid-builder energy threshold=45 | -0.85% |
| cen_feral3 | Rip target CP=3 | -0.34% |
| cen_feral3 | Paid-builder energy threshold=80 | +0.46% |

No single constant moved gives more than +0.46% (the largest gain over any build), so the list is at its own optimum for the knobs it exposes; none of them is a talent-driven choice.

## Balance: priority lines removed (the preset and the three census builds agree within 0.2%)

| Change | DPS vs the sim list |
|---|---|
| No Starfire in Eclipse (Wrath only) | -4.9% |
| Starfire instead of Wrath as the filler | -9.9% |
| No Insect Swarm | -6.8% |
| No Moonfire | -7.2% |
| Neither dot | -14.7% |

Balance has no talent branches in its list at all: it presses Moonfire and Insect Swarm when they are known, Wrath, and Starfire while the Eclipse buff is up. The buff only exists with the Eclipse talent, and the dot only with Insect Swarm, so a build without either simply never sees that line.

## Random valid builds

Random valid 51-point builds (Feral: at least 25 points in Feral Combat), seeds 11 (tuning) and 22 (frozen holdout), 40 builds each; Balance 20 builds each. Seed 33 is Feral builds forced without Shredding Attacks.

| Set | Variant | Mean vs sim list | Worst | Builds below -1% |
|---|---|---|---|---|
| seed 11 Feral (40) | no blood frenzy | -0.07% | -0.28% | 0 |
| seed 11 Feral (40) | no predatory discipline | -0.45% | -1.26% | 9 |
| seed 11 Feral (40) | no shifting power | -0.03% | -0.21% | 0 |
| seed 11 Feral (40) | no shredding attacks | -2.25% | -5.57% | 31 |
| seed 11 Feral (40) | page | -1.98% | -3.40% | 40 |
| seed 11 Balance (20) | nostarfire | -5.20% | -6.98% | 20 |
| seed 11 Balance (20) | noswarm | -7.61% | -9.11% | 20 |
| seed 22 Feral (40) | no blood frenzy | -0.05% | -0.27% | 0 |
| seed 22 Feral (40) | no predatory discipline | -0.32% | -1.14% | 5 |
| seed 22 Feral (40) | no shifting power | -0.02% | -0.20% | 0 |
| seed 22 Feral (40) | no shredding attacks | -1.40% | -4.15% | 25 |
| seed 22 Feral (40) | page | -2.08% | -3.30% | 40 |
| seed 22 Balance (20) | nostarfire | -6.10% | -9.08% | 20 |
| seed 22 Balance (20) | noswarm | -7.50% | -9.46% | 19 |
