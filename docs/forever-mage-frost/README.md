# Forever Frost Mage: build and rotation pass

Date 2026-12-06. Research only (no page changes). Follows the Mage pilot (`docs/forever-mage-pilot/`, PR 48). Scripts: `scripts/wowsims/mage-frost/`, run on the pilot's harness (WoWSims Forever commit `010d84c`, `preraidFrost` gear, one 180 s single-target fight unless noted, seed 101, noise about 0.1%). Rule data: [frost-rules.json](frost-rules.json).

## The answer

**Frost has no build problem. It has one rotation and one open question.** Frost is 58% of Forever Mages and looks unsettled (the top build is only 9%), but the builds differ only in talents that never change what you press. Every one of the top three, and 99 to 100% of all Frost Mages, carries Ice Lance, Fingers of Frost and Ice Barrier; 78% have Winter's Chill 5/5. The WoWSims Frost list handles all of them. Over 120 census-weighted random builds (seeds 22 and 33) it was at most 3.6% from the best list I could build, on average 0.3 to 0.4% away, and none of the four other WoWSims lists (Arcane, Arcane-Fire, Fire, Frostfire) ever won on a Frost build (180 builds including seed 11).

**Recommendation: tier the Frost family as verified.** One gated line is approximate: Arcane Missiles on Missile Barrage (below).

## What decides the rotation (Frost talents)

| Talent | What the sim says |
|---|---|
| Fingers of Frost | Gates Ice Lance. Without it, 23% DPS lost. One rank instead of two, 3 to 4% lost. |
| Winter's Chill | Gates Cone of Cold at 5 stacks. Under 5 ranks the Cone line never fires, which is right: Cone at the rank's max stacks lost 3.4 to 7% (tested at ranks 1 to 4). 0 ranks: 21% lost. |
| Ice Barrier | Keep it up. 14 to 15% lost without it. |
| Ice Lance | 3 to 3.6% (the proc is the larger part). Ice Lance whenever Fingers is up, ahead of Frostbolt, was 2% worse than the list's timing. |
| Cold Snap | Under 0.1%. Frostbite under 0.2%. Both are presses with no effect on the list. |
| Missile Barrage | Procs from Frostbolt (10 or 20%). The Frost list ignores it. See next section. |
| Incineration (Fire), Arcane Meditation, Frost Channeling, Permafrost, Improved Blizzard, Arctic Reach, Ice Block, the rest | Never change what to press. Meditation and Frost Channeling change how much mana you have (below). |

## The one open question: Arcane Missiles on Missile Barrage

Method's Frost guide (2026-12-02) says to cast Arcane Missiles whenever Missile Barrage is up. The sim says that is a trade:

| Build (Method "Pure ST" shape, 180 s) | Arcane Missiles line vs plain Frost list |
|---|---|
| Frost Channeling 3/3 (mana comfortable) | -4.7% |
| Frost Channeling 0, Arcane Meditation 0 | -0.1% at 180 s, **+8.4% at 360 s** |
| Same, no Winter's Chill | +2.4% at 180 s, +14.0% at 360 s |

It is a mana trade: Barrage makes the Missiles free, so it pays when mana is short. A mana gate fixes it: **Arcane Missiles on Barrage only at 60% mana or lower.** On a fresh holdout of 60 census-weighted builds (14 with Missile Barrage; drawn after the rule was frozen) the gated line averages +1.1% (range -0.3 to +2.6%) over the plain list, and the rule's regret against the best variant is 0.02% mean, 0.5% worst, against 0.27% mean and 2.9% worst for the plain list on every build. The gate (60%) is my choice and the sim is the only evidence, so the line is flagged `verified: false`: the scorer should show it as a note, not count it as a mistake. 46% of all Frost Mages pick Missile Barrage, so this decides many real builds.

## Damage per press (used by the trainer's DPS meter)
Average damage per cast in the Frost list on the 18/0/33 build, 180 s, pre-raid Frost gear (`exp1.py`, base row): Frostbolt about 1.85k (61 casts, 68% of damage), Ice Lance about 2.1k (5.7 casts, 7%), Cone of Cold about 3.4k (12 casts, 25%). Blizzard is a scaled estimate, not simmed.

## Census and tiers

| Build (thott.bot 2026-12-05) | Share | Tier | Why |
|---|---|---|---|
| 18/0/33 (#1) | 9% | **verified** | All rotation talents present; Frost list is the WoWSims list. |
| 7/0/44 (#2) | 8% | **verified** | Same. |
| 18/0/33 (#3, Frostbite and Magic Absorption variant) | 8% | **verified** | Same. |
| Any build with Ice Lance, Fingers of Frost 2/2, Ice Barrier, 25+ Frost points | about 98% of Frost Mages (estimate from the 99 to 100% pick rates) | **verified** (Missile Barrage line: note only) | Shared core 99 to 100% pick rates. |
| Frost with Fingers of Frost 1/2, no Ice Lance or no Ice Barrier | rare (not counted in the census) | **approximate** | List works; lost lines are shown as notes. |
| Frost with Arcane Blast (12%), Fire spells (under 1%) | about 12% | **approximate** | Never simmed with a Frost list beyond the pilot's spread. Arcane Blast is a candidate for a follow-up. |
| Under 25 Frost points or no Ice Lance and no Fingers | rare | **learn-only** or another family | Not a Frost build; the pilot's family rule routes it. |

## What I did

1. Census: `builds:mage:frost:60` (one thott.bot lookup; 11 free lookups left this month). Method Frost guide (builds, rotation). The Icy Veins page would not load.
2. Toggle test of Ice Lance, Fingers, Winter's Chill (ranks 1 to 5), Ice Barrier, Cold Snap, Frostbite, Shatter and Missile Barrage on both census builds (`exp1.py`).
3. 180 builds sampled from the thott.bot pick rates (`exp2.py`, seeds 11, 22, 33) against the Frost list, a Winter's Chill rank-gated Cone, Arcane Missiles lines, and the other four WoWSims lists. Seed 11 had a sampling bug (47 of 60 builds without Winter's Chill, fixed for 22 and 33) so I count it only as a pointer. A fresh holdout (seed 44) tested the frozen rule.
4. Method's three Frost builds as I read them (`exp3.py`), and the mana test that explains the Arcane Missiles result (`exp4.py`, `exp5.py`).

## What stays unknowable

- Whether a hand-written Frost list beats the sim's: I tested variants (Ice Lance timing, Cone gating, Arcane Missiles), not a priority search.
- Method's raid and dungeon builds (Improved Cone of Cold, Meditation) have an AoE side the single-target fight does not test.
- Gear and fight: pre-raid gear, a stationary boss, no adds. Mana pressure scales with fight length and gear, so the 60% gate is a pre-raid number.
- Frost Mage numbers on movement and Frost Nova or Blizzard play are untouched.
- Missile Barrage itself: the sim has no human delay on picking up the proc beyond its reaction-time setting.
- thott.bot's counts are what players run, not what is best.

## New doors
- The Arcane Missiles finding is a good Learn page tip: "Barrage procs are free only if you are short on mana."
- `analyze.py` gives a one-line regret summary for any new Frost spread, usable in the monthly patch watch.
- Rogue (second pass) can reuse `exp2.py`'s sampler by swapping the talent list; the pick-rate sampling idea also gives the Friends-board a "how common is your build" line.
