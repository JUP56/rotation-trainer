# Forever Hunter build research: third pass

Date 2026-12-06. Research only: no page, CSS or spec changes. Scripts in `scripts/wowsims/hunter-research/` (harness `scripts/wowsims/hunter_exp_test.go.txt`), reusing the Mage pilot and Rogue pass. Detail files here: [talent-table.md](talent-table.md) (all 50 talents), [knobs.md](knobs.md) (switches and the playstyle matrix), [census.md](census.md) (what players run), [rule.json](rule.json) (rule format draft).

Scope: WoWSims Forever ships **one Hunter class with three trees (Beast Mastery, Marksmanship, Survival) and no separate spec lists**, so "all DPS specs" is one analysis over three trees and the five sim builds.

## The answer

**Hunter is the opposite of Rogue: the sim ships seven rotations and the build picks between them, but what picks is the weapon setup as much as the talents.** A fixed list loses little for a weaver and a lot for a dual wielder.

- **Jeff's hunch holds, strongly.** Of 50 talents only **4 change what you press** (Summon Hawk, Sniper Shot, Strider Kick, Expose Prey, which opens Mongoose Bite), 5 more move timing or counts (Bestial Wrath, Lacerating Strikes, Improved Arcane Shot, Resourcefulness, Survivalist's Discipline), 8 are not simulated at all (Counterattack, Scatter Shot, Deterrence, Entrapment, Improved Wing Clip, Improved Concussive Shot, Improved Aspect of the Monkey, Intimidation) and **33 are damage, cost, pet or utility** with no effect on the key order.
- **The decision is a playstyle, not a talent:** weave (Auto Shot, then walk in and swing), stand still, or stay in melee. The sim has three gear sets and seven APLs for them. Playing the wrong style costs 10 to 25% (switching the weave off in a weave build: -10% for BM, -20 to -24% for Survival).
- **Weapon type is the second input after talents, as Rogue found.** The best APL differs by weapon setup for the same talents (below). With a two-hander and bow the default weave list is best for nearly every build (mean loss 0.01% on 90 holdout pairs).
- **Three traps:** (1) the sim's `normal_weave` list collapses (-30 to -50%) without Strider Kick; (2) the melee list needs Summon Hawk (-6.8% without it) and dual wield; (3) "Use Summon Hawk" is **off** in the default weave list, yet turning it on for any build that knows the talent is worth +3 to +4%.

## What I did

1. A Hunter harness (`hunter_exp_test.go.txt`): talent string, one of seven APLs, one of three gear sets, pet, start distance and per-variable overrides. The sim's `.apl.siml` files load through `GetAplRotation`.
2. **Matrix:** five presets plus the nine census builds x 7 APLs x 3 gear sets = 294 sims.
3. **Screen:** all 50 talents toggled on the five presets, each on its own APL, gear and pet: 255 sims.
4. **Switches:** every rotation variable flipped on all 14 builds on the APL their tree picks: 154 sims.
5. **Spread:** 60 random valid builds (two seeds of 30) x 7 APLs x 3 gear sets = 1260 sims. Seed 11 tuned the rule; seed 22 was frozen before it was scored.
6. thott.bot census (3 free lookups; 8 left this month), Method's Forever pages.

Each sim: 180 s, one target, seed 101, 4000 fights (3000 in the spread), reaction time 150 to 350 ms, Cat pet. Noise about 0.06%, so under 0.3% reads as zero.

## Findings

### 1. Which APL: the rule ([rule.json](rule.json), [knobs.md](knobs.md))
Inputs: talents and the weapon setup (two-hander with bow = weave set, two-hander standing still = turret set, dual wield = melee set).

| Weapon setup | Pick |
|---|---|
| Two-hander (weave or still) | `default` (the weave). Exception: a Marksmanship build with Sniper Shot, standing still, takes `turret` |
| Dual wield, Strider Kick and Expose Prey | `melee` with Summon Hawk, else `normal_weave` |
| Dual wield, Strider Kick only | `default` |
| Dual wield, no Strider Kick | `turret` (Sniper Shot), `turret_hawk` (Beast Mastery), else `default` |

| Set | Pairs | Fixed `default` list: mean loss | Max | Over 1% | The rule: mean loss | Max | Over 1% |
|---|---|---|---|---|---|---|---|
| Presets + census + seed 11 (used to find the rule) | 132 | 1.96% | 11.0% | 57 | 0.35% | 5.2% | 17 |
| Seed 22 (frozen holdout) | 90 | 1.56% | 7.2% | 34 | **0.34%** | 5.6% | 10 |

Per gear on the holdout: weave set 0.01% (max 0.16%), melee set 0.47% (max 5.6%), turret set 0.54% (max 3.2%). Without the rule a dual wielder on `default` loses 3.8% on average. "Best" is the best of the sim's own seven lists, not a proven optimum. The remaining misses are Survival builds on the "still" set, where `normal_weave` beats `default` by up to 3%.

### 2. Switches the build should set
`Use Summon Hawk` on for any build with Summon Hawk (+3.0 to +4.2% in the weave list); `Use Sniper Shot` stays on (-6.5% if off); `Melee weave` stays on for a weaver (turning it off loses 9 to 24%, which makes the weave itself the single biggest decision); `Use Arcane Shot` and `Use Multi-Shot` stay on in every list (-6 to -15% if off); Aimed Shot is on only in the turret lists (BM `turret_hawk` loses 14% without it); `Rapid Fire at the pull` loses 2.4% when on in the weave.

### 3. Which talents change what you press ([talent-table.md](talent-table.md))
- **Yes (4):** Summon Hawk (removing it: -3.9 to -6.5%), Sniper Shot (-6.5%), Strider Kick (-5.9%, also drops Multi-Shot casts as the kick takes the global), Expose Prey (-6.6%, loses 14 to 20 Mongoose Bites).
- **Maybe (5):** Bestial Wrath (autocast, needs a pet; -2.5%), Lacerating Strikes (a bleed after Mongoose Bite; -1.5%), Improved Arcane Shot (Arcane Shot cadence), Resourcefulness, Survivalist's Discipline (traps).
- **Not simulated (8):** the sim has comments saying why (no parry, no root, no stun). Nothing can verify them, so they are learn-only content.
- **No (33):** the big ones are damage or crit (Lethal Attacks, Careful Aim, Mortal Shots, Lightning Reflexes +4 to +6% if added free); none changes the order.
- Caveat as before: "Added" gives a free point, an upper bound.

### 4. What the sim authors do
One `default` list with a weave and seven variants; the only talent test in any list is `spell(strider_kick).is_known` (Wing Clip filler). Everything else is a switch the in-game rotation setting flips by playstyle. The model is therefore "pick a list from the playstyle, set the switches from the talents".

### 5. What players run ([census.md](census.md))
BM is 52% of level 60 Hunters and settled (the #1 build is 53% of BM, the top three 72%); MM 35% (37% / 56%); Survival 13% and spread (23% / 56%). The sim's BM, MM and SV Weave presets are the #1 census builds within 2 to 3 points. Method (updated 2026-11-29, 1.60.1) names one BM build and two Survival playstyles (Ranged/Melee Weaving, Full Melee, which adds Summon Hawk and Counterattack) without point splits, strings or weapons; I could not fetch Kami Labs' or Warcraft Tavern's Hunter pages in this pass, so treat the desk research as thin. For Hunter the sim's playstyles and the census already cover what the guides say.

## What stays unknowable
- The true optimum (only the sim's seven lists were compared). The weave APL relies on reaction timing (150 to 350 ms here) and walking in and out between Auto Shots, which is superhuman precision at this level of play. Add a tutor-mode note for the weave that this is part of why player DPS will not match the sim.
- Single target only. Multi-target (Volley at 5, Multi-Shot and traps) and movement fights were not tested.
- Pet choice, race, gear beyond the three Pre-BiS sets, and the Raptor pet the sim's melee preset uses.
- Eight talents the sim does not model; Intimidation and the pet utility talents.
- Forever balance moves monthly: re-run in the patch watch.

## Rule format and tiers (reuses the Mage and Rogue format, [rule.json](rule.json))
New in Hunter: an `aplRule` block picked by talents **and weapon setup**, `settings` (the sim's own switches), and an optional **`gate`** field on a line (the talent or spell that must be known), which the scorer reads with `verified`.
- **Verified:** census and preset builds, or any build whose weapon setup is known and whose gated lines are all in the checked set.
- **Approximate:** any other valid build; unverified-talent lines are notes, score flagged, off the Friends board.
- **Learn-only:** the eight unsimulated talents, and any melee line on a build with no melee weapon.

## Go / no-go for Hunter
**GO, a medium pack.** The engine change is the weapon input plus an APL-picking rule with talent gates. First pack: Beast Mastery weave (52% of Hunters, one `default` list, `Use Summon Hawk` on), then Marksmanship still (`turret`, Sniper Shot), then Survival melee (`melee` or `normal_weave`). The existing `forever-hunter` spec models a stand-still Classic hunter (Aimed Shot, Multi-Shot, traps); the sim's weave is a different game, so the weave pack is a rewrite of the rotation logic, not a patch.

Conditions: (1) ask for the weapon setup and playstyle; (2) tutor note on weaving precision; (3) re-verify monthly.

## New doors
- **Weapon and playstyle as one trainer input** now serves Rogue (dagger), Hunter (two-hander, dual wield, still) and likely Paladin and Druid.
- **A Learn card "the weave is the biggest button"**: -10 to -24% when you stop weaving.
- **"Use Summon Hawk is off by default"** looks like a sim default worth a Discord note to the WoWSims authors (+3 to +4% for every build with the talent).
- The sim's switches are the whole decision space for the in-game Simple rotation; the scorer can read them instead of re-deriving thresholds.
- thott.bot `builds:` pages gave the top three builds per Hunter spec for 3 lookups; cache them at build time.

## Parallel opportunities
Paladin and Druid are independent and can follow this template. The three Hunter packs (BM weave, MM still, SV melee) are independent of each other once the weapon input exists.
