# Forever Rogue build research: second pass

Date 2026-12-06. Research only: no page, CSS or spec changes. Scripts in `scripts/wowsims/rogue-research/` (harness `scripts/wowsims/rogue_exp_test.go.txt`), reusing the Mage pilot's setup ([../forever-mage-pilot/README.md](../forever-mage-pilot/README.md)). Detail files here: [talent-table.md](talent-table.md) (all 54 talents), [knobs.md](knobs.md) (settings, gear and gate ablation), [census.md](census.md) (what players run), [rule.json](rule.json) (rule format draft).

## The answer

**Rogue is simpler than Mage.** WoWSims ships one rotation for all six Rogue builds, and it already reads the talents itself (13 talent tests, 7 spell-known tests). So a Rogue pack is not "pick a rotation family from the talents". It is that one gated list plus one talent-and-weapon rule for the builder, and that rule gets within 0.06% of the best setting on builds nobody tuned it on.

- **Jeff's hunch holds, even more strongly than for Mage.** Of 54 talents, **5 change what you press** (Mutilate, Hemorrhage, Death Mark, Dirty Deeds, Flawless Execution), 9 have a gate in the sim's list that is worth under 1.5%, 3 change how often a spell is cast (Improved Slice and Dice, Seal Fate, Puncturing Wounds) and **37 are flat damage, cost, proc or utility** that never change the key order.
- **The one real decision is the builder: Mutilate, Hemorrhage, Backstab or Sinister Strike.** The sim sets it with one switch (`Use Backstab`) that its own in-game Simple rotation only turns on for the Combat BS preset. Getting it wrong costs 5 to 60%.
- **Two traps that are not talents:** (1) Mutilate needs a dagger in *both* hands (sim code `talents_assassination.go:205`): a Mutilate build on slow-weapon gear loses **68%**. (2) Backstab, Ambush and the Backstab setting need a dagger in the main hand. The trainer has to ask what you wield, or treat the weapon as an input.

## What I did

1. Built a Rogue version of the Mage harness (`rogue_exp_test.go.txt`): any talent string, any of the four preset gear sets, the sim's one APL with its constant settings overridden, or a doctored copy of the APL with chosen talent tests forced to "not known". Runs are 180 s single target, 4000 fights, seed 101, default buffs. Noise is about 0.07% (stdev of the mean), so I treat under 0.3% as zero.
2. **Screen:** all 54 talents toggled one at a time on the six WoWSims presets (Asn Muti, Combat SS, Combat BS, Subtlety Death Mark, Combat Venom, Hemo Seal Fate): 330 sims.
3. **Settings, gear and gate ablation:** the four build-relevant APL settings flipped on 15 builds (6 presets plus the nine most-played builds, see below), each build on all four gear sets, and every talent gate the APL contains forced off while the talent is kept (the player ignores that line): 163 sims.
4. **Spread:** 80 random valid builds (two seeds of 40) on dagger and slow-weapon gear against four settings: 640 sims. Seed 11 was used to find the rule; seed 22 was frozen before the final rule was scored.
5. Census from thott.bot (Blizzard data, 2026-12-05) and desk research (Method, Kami Labs, Warcraft Tavern).

## Findings

### 1. The one rule that matters: the builder
Of the four settings the build can change (`Use Backstab`, `Use Vanish for Damage`, `Use Ambush with Ghostly`, `Prio Slice and Dice`) only Backstab ever moves DPS by more than 3%. Rule: **Backstab on iff daggers in the main hand, no Mutilate, no Hemorrhage, and Puncturing Wounds 3/3 or Opportunity 3+.** Otherwise Sinister Strike (Hemorrhage and Mutilate have their own builder inside the list).

| Set | Pairs | Fixed default (Backstab off) mean loss | Max | Over 1% | The rule: mean loss | Max | Over 1% |
|---|---|---|---|---|---|---|---|
| Seed 11 (used to find the rule) | 80 | 0.91% | 7.0% | 20 | 0.07% | 1.6% | 2 |
| Seed 22 (frozen holdout) | 80 | 0.71% | 10.6% | 13 | **0.06%** | 2.1% | 1 |
| Simpler rule "daggers, no Mutilate or Hemorrhage" (seed 11 / 22) | 80 / 80 | | | | 0.10% / 0.21% | 2.3% / 5.1% | 3 / 6 |

"Best" is the best of four settings of the sim's own list, not a proven optimum. A hand-tuned list could beat all of them. Unlike Mage (fixed base priority lost 24 to 32%), the fixed default here only loses about 0.7 to 0.9% on average, because the sim list already does the talent branching. The loss is concentrated in dagger builds without Mutilate or Hemorrhage, where the sim default presses Sinister Strike and Backstab wins by 1 to 7%.

### 2. Which talents change what you press ([talent-table.md](talent-table.md))
- **Yes (5):** Mutilate (the builder), Hemorrhage (builder plus debuff, ignoring it costs 1.6 to 2.3%), Death Mark (finisher, 1.7 to 4.6%), Dirty Deeds (opens Garrote without stealth or being behind: 7 to 13% in this sim, which assumes you are behind the target in most phases; re-checked on 6 December with `InFrontOfTarget`: see "Dirty Deeds re-check" below), Flawless Execution (cheaper Eviscerate, 2.0 to 2.2%).
- **Maybe (9):** Blood Splatter, Cold Blood, Blade Flurry, Adrenaline Rush, Improved Ambush, Premeditation, Serrated Blades, Ghostly Strike, Boot Knife. The list has a gate for each, but ignoring it costs under 1.5% when the build holds the talent. Cooldown presses (Cold Blood, Blade Flurry, Adrenaline Rush, Premeditation) are worth pressing but they are "press on cooldown" lines, not branches.
- **Cadence (3):** Improved Slice and Dice, Seal Fate, Puncturing Wounds move cast counts but not the order.
- **No (37):** everything else, including the large damage talents (Malice, Aggression, Relentless Strikes, Vile Poisons, Dual Wield Specialization...). Removing Malice costs 4%, Relentless Strikes up to 13%, but nobody presses anything differently.
- Caveat: "Added" numbers in the table give each missing talent a free point, an upper bound; they say nothing about whether to take it.

### 3. What the sim authors do
One file, `default.apl.json`, 29 priority lines, 27 named variables, 13 `talentIsKnown` ids (Ghostly Strike, Death Mark, Flawless Execution, Premeditation, Cold Blood, Blade Flurry, Blood Splatter, Hemorrhage, Mutilate, Serrated Blades, Improved Ambush, Boot Knife rank 1 to 5, Dirty Deeds rank 2) and 7 `spellIsKnown` ids. The Simple rotation in the sim UI sets three variables (Start In Stealth, Use Backstab, Use Expose Armor) and nothing else. This is the model for Rogue: **one gated list, no family selection**.

### 4. What players run ([census.md](census.md))
Top builds are far more settled than Mage's: Combat's #1 build is 52% and Assassination's #1 43%. Four of nine published top builds are exact WoWSims presets (Asn Muti, Combat SS, Combat Venom, and Subtlety Death Mark within one point); Method's two builds (Mutilate, Combat Venom) are presets too; Kami Labs' Assassination string is the #2 census build. Combat is 67% of level 60 Rogues, Subtlety 21%, Assassination 13%.

### 5. Where to find Forever hybrid builds
Nothing new beyond the Mage report: thott.bot census (current, objective), Method (updated 2026-12-01 for 1.60.1, builds named but no point splits), Kami Labs (MythicSim data, page dates inconsistent), Warcraft Tavern (one named Subtlety build, no point split, no update date). Rogue players mostly stay in one tree plus a splash, so hybrid-build hunting matters less here than for Mage; the census already lists the splashes.

## What stays unknowable
- The true optimum (I only compared settings of the sim's own list, not alternative lists). The 29-line list uses a lot of timing (energy pooling, Slice and Dice windows, poison refresh) that the 27 named variables encode and that I did not vary.
- Dirty Deeds and every opener depend on stealth, positioning and whether you are behind the target; this sim fight is stationary with default facing. Multi-target and movement were not tested (Blade Flurry's cleave, Garrote on adds).
- Gear: only the four preset sets; no raid gear. Weapon type is the dominant input (dagger vs slow weapon).
- Poison application is probabilistic and resistance (Method notes it for Combat Venom) is not modelled as a decision.
- Forever balance moves monthly; re-run in the patch watch.

## Rule format and tiers (reuses the Mage format, [rule.json](rule.json))
Differences from Mage: no `families` selector, a `builderRule` block (talents plus weapon input), and `lines` that gate by talent as before. Each line keeps `verified` and `valueDps`, so the scorer reads the same two things: which builder the build gets and the `verified` flag per line.
- **Verified:** census and preset builds. Every line the build uses is checked.
- **Approximate:** any other valid build, builder rule applied, lines gated on talents outside the verified set are notes rather than mistakes (Jeff's 2026-12-04 decision). Flagged, off the Friends board.
- **Learn-only:** Mutilate without two daggers, Hemorrhage or Backstab without a main-hand dagger.

## Go / no-go for Rogue
**GO, cheaper than Mage.** The engine change is a builder rule with one weapon input and a verified flag per line; there are no families. The existing `forever-assassination` spec already runs the Mutilate case, so the first deliverable is verifying it against Asn Muti plus the other two census Assassination builds. Combat SS, Combat Venom and Subtlety are separate small packs after that.

Conditions: (1) ask for the weapon type; (2) ~~re-run Dirty Deeds with `InFrontOfTarget`~~ done, see below; (3) re-verify monthly.

## New doors
- **Weapon type as a trainer input:** it is the biggest single swing (68% on Mutilate builds). The same input would help Hunter and Paladin packs.
- **A "what you wield decides your builder" Learn card** (daggers: Mutilate or Backstab; slow weapon: Sinister Strike) is a one-line teachable moment, like the Mage Pyroblast trap.
- The sim exposes its list's own constants as variables, so a scorer could read the sim's named settings instead of re-deriving thresholds.
- thott.bot's `builds:` pages gave the top three per spec for 3 of the free lookups this month (9 left at the end of this run, a good reason to cache at build time).

## Parallel opportunities
Paladin, Hunter and Druid are independent and can follow the Mage and Rogue templates in separate threads; the shared harness now has both a Mage and a Rogue file. Verifying the Combat and Subtlety packs is independent of Assassination.

Tip: when a sim exposes a rotation as named settings, the whole decision space is a handful of switches; dumping them (`dump_actions.go.txt`) first saves most of the exploration.

## Dirty Deeds re-check (6 December 2026)

Question: the first pass assumed you stand behind the target. Does Dirty Deeds still matter when you are in front?

Method: the Subtlety build `005320011-320003-025210231321101151` (hemo gear, `Use Backstab` off), 4,000 iterations, with and without the 2 points in Dirty Deeds and nothing else changed, once behind the target and once with `InFrontOfTarget` on (a new `front` option in the harness, `scripts/wowsims/rogue_exp_test.go.txt`; the script is `scripts/wowsims/rogue-research/dirty_deeds.py`).

| Position | Without Dirty Deeds | With Dirty Deeds 2 | Dirty Deeds is worth |
|---|---|---|---|
| Behind the target | 946 DPS | 1,073 DPS | +13.3% |
| In front of the target | 774 DPS | 952 DPS | +23.0% |

Result: **Dirty Deeds stays a "changes what you press" talent in both positions, and matters more in front.** In the sim's code (`garrote.go`) Garrote needs stealth (or Ghostly Strike) and either being behind the target or Dirty Deeds, so in front it is the only way to open with Garrote. Standing in front also costs the whole build about 11% (Backstab and Ambush need you behind, per `backstab.go` and `ambush.go`), so the position question belongs in the trainer's "where am I standing" note, not in the rule. The pack keeps the existing rule: with Dirty Deeds 2, open with Garrote from stealth; without it, open with Ambush (behind, dagger) or Sinister Strike. One caveat: this is a single build on a stationary single-target fight.
