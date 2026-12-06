# Forever Paladin build research: third pass

Date 2026-12-06. Research only: no page, CSS or spec changes. Scripts in `scripts/wowsims/paladin-research/` (harness `scripts/wowsims/paladin-research/zz_exp_test.go.txt`), same setup as the Mage pilot and the Rogue pass. Detail files here: [talent-table.md](talent-table.md) (all 51 talents), [knobs.md](knobs.md) (weapon speed, settings, gate ablation), [census.md](census.md) (what players run), [rule.json](rule.json) (rule format draft, with the proposed `gate` field).

**Scope note:** WoWSims Forever ships exactly one Paladin DPS spec, Retribution (with two builds, Unsealed Wrath and Holy Shock, and a Seal of Fury twist list). Protection is a tank spec and Holy is not simulated (the sim does not do healing), so there is nothing else to test for Paladin; "Shockadin" is a Retribution talent split, not another spec.

## The answer

**Paladin sits between Mage and Rogue, and the deciding input is the weapon, not the talents.** The sim ships three Retribution lists (a family choice like Mage) plus a seal switch, and the best choice flips with the speed of your two-hander.

- **Jeff's hunch holds, with one twist.** Of 51 talents, **3 change what you press** (Seal of Command, Unsealed Wrath, Holy Shock), 1 more is a small add-on (Divine Favor, under 1%), 1 changes cadence (Shieldsworn, not reachable with Unsealed Wrath) and **46 never change the key order**, including every healing and tank talent. The rotation talents are all in the Retribution row 3 and 7 and the Holy Shock slot.
- **Weapon speed is the surprise.** On a 3.6 s two-hander Seal of Command is right; on 2.8 s and below Seal of Righteousness is better outside Unsealed Wrath (0.6 to 5%), and with Unsealed Wrath on a 2.0 s weapon the Seal of Fury twist beats the Seal of Command twist by 3.3%. The sim's own Simple rotation never reads weapon speed.
- **Without Seal of Command, Unsealed Wrath twists Seal of Righteousness with Seal of Fury** (the sim's `uw_sor_sof` list): the default list loses 7.5 to 8% there on a slow weapon.
- **Unsealed Wrath is a rotation talent.** Holding it and ignoring the twist costs 11.6 to 12.7%. Holy Shock held and ignored (default APL) costs 10 to 16%.

## What I did

1. Built a Paladin version of the harness: any talent string, either of the sim's two suites (Unsealed Wrath, Holy Shock), any of the three APLs or an edited copy, constant variables overridden, and the main-hand weapon swapped by item id. Runs are 180 s single target, 4000 fights (3000 for random builds), seed 101, default buffs, noise about 0.09%.
2. **Screen:** all 51 talents toggled one at a time on the three setups: 156 sims.
3. **Census builds** (top three on thott.bot, 87% of Ret Paladins) and the sim's two presets against five settings on two weapons and on the other suite: 66 sims.
4. **Weapon sweep:** three census builds on seven two-hand swords from 2.0 to 3.8 s against five settings: 105 sims.
5. **Gate ablation:** Unsealed Wrath held but ignored: 12 sims.
6. **Spread:** 3 seeds of 40 random valid builds on a 3.6 s and a 2.0 s weapon against five settings (1200 sims). Seed 11 found the first rule; the Unsealed Wrath-without-Seal-of-Command case surfaced in seeds 11 and 22 and was added; **seed 33 was frozen before it was run**.

## Findings

### 1. The rule ([rule.json](rule.json))
Inputs: talents and the main-hand speed. Family: Holy Shock talented gives the `holy_shock` list; Unsealed Wrath with a fast weapon (2.2 s or less) or without Seal of Command gives the Fury twist list; otherwise `default`. Seal (outside Unsealed Wrath): Seal of Command at 2.9 s or more, Righteousness below.

| Set | Pairs | The sim's Simple default (no weapon input): mean loss | Max | Over 1% | The rule: mean loss | Max | Over 1% |
|---|---|---|---|---|---|---|---|
| Seed 11 (tuning) | 80 | 1.18% | 9.9% | 27 | 0.06% | 0.7% | 0 |
| Seed 22 (seen once, then a rule fix) | 80 | 1.38% | 9.6% | 32 | 0.07% | 0.6% | 0 |
| **Seed 33 (frozen holdout)** | 80 | 1.31% | 5.4% | 30 | **0.11%** | 0.6% | 0 |

"Best" is the best of five settings of the sim's own lists, not a proven optimum. The 2.9 s and 2.2 s cut-offs come from the sweep, which tested 2.0, 2.5, 2.8, 3.0, 3.4, 3.6 and 3.8 s only, so the true crossovers sit between 2.8 and 3.0 s and between 2.0 and 2.5 s. Real two-handers cluster at 2.7 s or more (the sim database has only a handful of quality-3+ two-handers under 2.4 s), so the fast end matters mainly for the learn card.

### 2. Which talents change what you press ([talent-table.md](talent-table.md))
- **Yes (3):** Seal of Command (20% if dropped on the Unsealed Wrath build), Unsealed Wrath (11.6 to 25%), Holy Shock (10.9%, and the APL switch).
- **Maybe (1):** Divine Favor (0.5%, only inside the Holy Shock line).
- **Cadence (1):** Shieldsworn (Holy Strike cooldown -4 s), a free point worth +7 to +10%, but it needs 30 Protection points and cannot be held with Unsealed Wrath in 51 points.
- **No (46):** including large stat and damage talents (Two-Handed Weapon Specialization -4.9%, Vengeance -10.8%, Champion of the Light -9.3%, Improved Seals -4.6%) that nobody presses differently for.
- **Door, not a rotation finding:** Consecrated Ground gives +6% for a free point (2 ranks, needs 20 Holy points above it). That is a build question, not a rotation one: it needs 22 Holy points, which a 31-point Retribution (Unsealed Wrath) build cannot afford. Worth a build-optimiser later.
- Swift Judgement (a Protection talent) is a second Judgement and no sim list uses it, so it is unmeasured.

### 3. What the sim authors do
Three `.apl.siml` files (the format changed since the Rogue pass, which read `.apl.json`) with 9 to 12 priority lines each. `default` has 21 variables and tests two talents (`unsealed_wrath`, `seal_of_command_rank1`); `holy_shock` tests none and relies on being chosen. The Simple rotation picks the list from the talents and the player's twist choice. Manual Crowd Pummeler swapping and judgement realism protection (reaction delay) are gear and humanness lines, not talent lines.

### 4. What players run ([census.md](census.md))
Extremely settled: the #1 build is 72% of Ret Paladins and is **exactly the sim's Unsealed Wrath preset** (`050050002-503-05233011201301351`), the top three are 87%. Holy Shock is picked by 8%; the #3 build (6%) is a Holy Shock split. The census cannot tell what weapon they hold, which is why weapon speed is an input.

### 5. Where to find Forever hybrid builds
Nothing new beyond the Mage report. thott.bot's census is the only objective source and, for Ret, it is enough (87% covered).

## What stays unknowable
- The true optimum (only compared settings of the sim's own lists; a hand-tuned list could beat all of them) and Manual Crowd Pummeler timing, which depends on gear.
- Weapon: only 2.0 to 3.8 s two-handed swords were tested, always without the Crusader enchant for the sweep; stats of the swapped sword differ from Destiny, so only the within-row comparisons mean anything. One-handers and shields were not tested (the Ret list is built for a two-hander, and the trainer should say so).
- Movement and multiple targets (Consecration and Holy Strike behave differently with adds), and positioning.
- The reaction-time model: the sim's lists include a reaction-time protection for twisting (swap timing), which a human cannot match exactly; the trainer should treat the twist as "close enough" (tutor-mode note, see below).
- Forever balance moves monthly; re-run in the patch watch.

## Rule format and tiers
Reuses the Mage and Rogue draft: lines with `verified`, `valueDps`, plus a `familyRule` and a `sealRule` that read the weapon input, and a proposed `gate` field (talents plus weapon) on those. Tiers:
- **Verified:** the sim's two presets or a census build with a stated weapon speed.
- **Approximate:** any other valid build with a two-hander; scored against the rule's list, lines on talents outside the checked set are notes (Jeff's 2026-12-04 decision); flagged, off the Friends board.
- **Learn-only:** a non-two-hander main hand, Shieldsworn builds, Swift Judgement builds.

## Go / no-go for Paladin
**GO, with one new input.** Cheaper than Mage (three lists, one seal switch, no 64-way factorial) and similar to Rogue (one weapon input). The existing `forever-paladin` spec's priority list comes from guides, not the sim: first deliverable is to re-check it against `default` (a quick compare of the Seal of Command twist, the Judgement and Holy Strike cadence, Hammer of Wrath and Consecration timing), then add the weapon input and the `holy_shock` family as a second pack.

Conditions: (1) ask for the weapon speed (or class of weapon); (2) re-verify monthly; (3) add a short tutor-mode note that the sim twists with a reaction-time safeguard and that player DPS will not match.

## New doors
- **Weapon type or speed as a trainer input** now helps Rogue (dagger or not), Paladin (speed) and likely Hunter (ranged weapon speed) and Druid: one input, three classes.
- **A "your weapon decides your seal" Learn card** is a one-line teachable moment, like the Rogue weapon card.
- **Build optimiser:** the screen's free-point "Added" numbers (Consecrated Ground +6%, Shieldsworn +7 to +10%) are upper bounds, but point-for-point swaps could be simmed the same way to answer "is my build good", a later feature.
- thott.bot's free tier gave the Ret census and the talent text in 2 lookups this pass (4 left this month at the end of the run).

## Parallel opportunities
Hunter and Druid remain independent and can follow this template; the shared harness now has a Mage, a Rogue and a Paladin file. Verifying the existing Paladin priority list against the sim is independent of the build-driven work.

Tip: when a sim's rotation depends on a gear input (weapon speed), sweep that input first; here one sweep found the whole decision.
