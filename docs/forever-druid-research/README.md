# Forever Druid build research: third pass of the Mage pilot

Date 2026-12-06. Research only: no page, CSS or spec changes. Scripts in `scripts/wowsims/druid-research/` (harness `scripts/wowsims/druid_exp_test.go.txt`), same setup as the Mage and Rogue passes except the harness lives in a new package, `sim/druid/zzexp`, because Feral Cat and Balance are two sim packages. Detail files here: [talent-table.md](talent-table.md) (all 52 talents), [knobs.md](knobs.md) (gates, constants, random builds), [census.md](census.md) (what players run), [rule.json](rule.json) (rule format draft).

WoWSims Forever ships **two Druid DPS specs**: Feral Cat and Balance. Feral Bear is a tank (no DPS rotation here) and Restoration is not simulated for healing, so those two are learn-only. Sim commit `010d84c` (2026-12-06), Go 1.27.3. Each spec has exactly one rotation, and both already read the build themselves.

## The answer

**Jeff's hunch holds for Druid too, and Druid is the simplest class so far.** Of 52 talents, **4 change what you press** (Shredding Attacks, Shifting Power, Insect Swarm, Eclipse), 3 are "maybe" (Predatory Discipline, Blood Frenzy, Moonkin Form) and 45 are flat damage, cost, crit or utility, or healing-only. There is no "rotation family" to choose (unlike Mage), and no weapon trap (unlike Rogue). The page's existing Feral rule is already within 1.5% of the sim on its own build, and one talent gate fixes it for every other build.

- **Feral Cat: one gate matters, Shredding Attacks.** With it, Shred (42 energy) is the builder. Without it Shred costs 60 and the sim builds with Claw. The page's fixed Shred rule loses **7 to 12%** on builds without Shredding Attacks (the popular #1 Feral build is one of them, 34% of Feral players). Adding that one gate (Shred with the talent, Claw without) brings the page rule to **2.3 to 3.6% below the sim's own list**, on 120 random builds and the named builds.
- **Predatory Discipline is the second gate** (pool for Ferocious Bite when you have it): worth 1.2% on the page build and 0.9% on average across random builds. Blood Frenzy and Shifting Power gates are worth under 0.3% each: the sim's Shifting Power line is already guarded by "the spell is ready", so the trainer only needs "talent known, energy at or below about 50, spell ready".
- **Balance: no talent branches at all.** Moonfire and Insect Swarm when known, Starfire while Eclipse is up, Wrath otherwise. Dots are 14.7% of DPS together, Starfire in Eclipse 4.9%, and using Starfire as the filler costs 9.9%. The three census builds differ only in talents that do not change a press, and give the same DPS within 0.5%.
- **The sim's own constants are not a talent decision.** Moving each of the list's numbers (Rip combo points, Bite energy, Shifting Power ceiling, builder threshold) gains at most 0.46% on any build.

## What I did

1. A harness for both Druid specs (`druid_exp_test.go.txt`): any talent string, gear set, the sim's list with its constants overridden, or a doctored copy of the list (`aplvariants.py`). Runs are 180 s single target, 4000 fights, seed 101, the specs' own preset consumables, buffs and reaction times (150 to 350 ms, 25 yards away for Feral). Noise is about 0.07%, so under 0.3% counts as zero.
2. **Screen:** all 52 talents toggled on the three WoWSims presets (Cat, Hybrid, Balance), 159 sims, plus which spells' cast counts moved.
3. **Census:** the six most-played builds (three per spec) from thott.bot, rebuilt from the shared and per-build columns. Three thott.bot lookups in all (two build pages, one talent page); 5 free ones are left this month.
4. **Gate ablation:** the sim list's four talent gates (Blood Frenzy, Predatory Discipline, Shifting Power, Shredding Attacks) forced to "not known" while the talent stays; the same forced to "known" when the build lacks it; the list's constants moved; the trainer page's current priority written as a sim list (`feral_page_rule`); Balance lines removed.
5. **The gated rule:** the page rule plus the Shredding Attacks builder gate (and with the Predatory Discipline gate), scored against the sim list on 80 random Feral builds (seeds 11 and 22, where almost every random build takes Shredding Attacks), then 40 more forced without it (seed 33) and the named builds.

## Findings

### 1. Which talents change what you press ([talent-table.md](talent-table.md))
- **Yes (4):** Shredding Attacks (builder is Shred, else Claw), Shifting Power (adds a spell that is 15 to 17% of Cat DPS; press it at about 50 energy or less), Insect Swarm (adds a dot, 6.8%), Eclipse (a buff that opens the Starfire window, 12.3% as a talent and 4.9% for the Starfire press itself).
- **Maybe (3):** Predatory Discipline (1.2% for pooling to bite), Blood Frenzy (extra combo point on crit, so the sim lowers Bite thresholds; under 0.3% measured), Moonkin Form (11.5% as a buff; the form itself is a pre-pull press, no change to the priority).
- **No (45):** the big ones are flat: Rend and Tear 9.0%, Naturalist 9.0% (the Restoration talent that gives all damage +10%, taken by 87% of Feral players), Shifting Power aside, Sharpened Claws 5.1%, Natural Instinct 3.8%, Savage Fury 3.7%, Predatory Strikes 2.5%, Vengeance 10.4% and Starlight Wrath 14.5% on Balance. Utility, bear and healing talents change nothing a Cat or Moonkin presses.

### 2. Shredding Attacks is a real Claw-or-Shred choice
| Build | Fixed Shred rule | Page rule plus the gate |
|---|---|---|
| Cat preset (has the talent) | -1.5% | -1.5% |
| Hybrid preset | **-12.0%** | -2.2% |
| Census #1, 34% of Feral (no talent) | **-8.3%** | -3.6% |
| Census #2, 24% (has it) | -1.5% | -1.5% |
| Census #3, 7% (no talent) | **-7.2%** | -2.9% |
| 40 random builds without it (seed 33) | **-7.8% mean, -9.3% worst** | -2.3% mean, -3.4% worst |
The remaining 1.5 to 3.6% is the sim list's energy pooling and timing, which the page's simple rule does not model. A rule that follows the list's own Bite thresholds would close it; that is a trainer choice, not a talent one.

### 3. Hybrid builds and gear
The two Feral gear sets (cat, hybrid) move DPS by about 15% for every build (Cat preset 953 on cat gear, 807 on hybrid gear), in the same order for all builds, so gear does not change which press is right. The Hybrid preset on cat gear is 895.

### 4. Balance is spell availability only
The census Balance builds and the WoWSims default are the same 31 points plus Dreamstate, Improved Starfire, Nature's Focus, Heart of the Wild or Subtlety, none of which changes a press (Dreamstate matters only when you Innervate someone else; Heart of the Wild is +0.5%). Random builds scored the same way: removing Starfire costs 5 to 6% and Insect Swarm 7.5% on nearly every build.

## What stays unknowable
- The true optimum: I compared the page rule, the sim list and its constants, not a hand-tuned list.
- **Positioning and bleeds are assumptions of the preset:** you are behind the target (Shred can land) and a bleed from another player keeps Rend and Tear up (`AssumeBleedActive`). Without that assumption Rend and Tear is worth less and Rip/Rake uptime matters more; I did not vary it. Multi-target (Swipe, Hurricane, Feral Instinct) and movement were not tested.
- Primal Bite, Lacerate, Feral Charge and Natural Reaction are not on the Cat list; whether Primal Bite is worth a press is untested (the sim authors left it out).
- Only the top three builds per spec are published by thott.bot, so "census" is 64% of Feral and 66% of Balance players.
- Forever balance moves monthly; re-run in the patch watch (each Feral change since 2026-09-24 is listed in thott.bot's Blizzard notes; the most recent are 2026-12-01 and 2026-11-12).

## Rule format and tiers ([rule.json](rule.json))
Same shape as Mage and Rogue, with the new `gate` field on each line: the talent condition that turns the line on, plus `verified` and `valueDps`, which the scorer reads. There is no `families` selector and no weapon input.
- **Verified:** the census and preset builds. Every gate they use is sim-checked.
- **Approximate:** any other valid Feral build with at least 25 points in Feral Combat, or any Balance build. The rule is within 3.6% of the sim list on 120 random builds never used to design it. Flagged, off the Friends board; mistakes on lines gated by unverified talents (Blood Frenzy, Primal Bite) are notes.
- **Learn-only:** Feral builds under 25 Feral points, Feral Bear (tank), Restoration.

## Go / no-go for Druid
**GO, cheap.** Feral Cat is one gate (Shredding Attacks) and one extra note (Predatory Discipline). The existing `forever-druid` spec already runs the Shred case, so the first deliverable is to add the Claw branch and check it against census builds #1 and #3. Balance needs a new spec (not on the page yet) but no gates. Conditions: (1) ask nothing extra from the player (no weapon input), (2) re-run monthly, (3) say that the page assumes you are behind the target.

## New doors
- **Claw-or-Shred is a one-line Learn card** ("a 60-energy Shred is worse than a 45-energy Claw: take Shredding Attacks or build with Claw"), like the Mage Pyroblast trap.
- **Naturalist as a hidden trap:** 87% of Feral and 97% of Balance players take a Restoration talent worth 9% damage. A talent-point explainer would help new players.
- The sim exposes the list's constants as variables, so the scorer could read the sim's named thresholds instead of re-deriving them.
- thott.bot's `talents:<class>` page lists every talent with its full text in one lookup (this run: 1), so a class's talent classification costs one free lookup, and `builds:` pages two.

## Parallel opportunities
Paladin and Hunter follow the same template in separate threads. The Druid harness lives in its own package, so Balance, Feral Bear and later Restoration can add experiments without touching the Mage and Rogue files.

Tip: a sim that already reads the talents itself turns a class pass into "ablate each gate", which took about an hour of compute here; try that before building any rotation family.
