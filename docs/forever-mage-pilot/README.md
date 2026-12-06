# Forever Mage build research: pilot report

Date 2026-12-06. Research only: no page changes. Scripts are on branch `claude/project-thread-3pgopw` (`scripts/wowsims/mage-pilot/`, harness `scripts/wowsims/mage_exp_test.go.txt`). Detail files in this folder: [talent-table.md](talent-table.md) (all 53 talents), [factorial.md](factorial.md) (talent combinations), [census.md](census.md) (what players run).

## The answer

**Jeff's hunch mostly holds, with two additions.** The rotation does not change with the numbers on a talent. It changes with (1) talents that add a spell or a spell's gate, and (2) a few talents that change *when* a loop is worth it: Missile Barrage (a proc) and Improved Fire Blast (a cooldown). Everything else in the 53-talent Mage tree (38 of them) moves damage by a flat percentage and never changes what to press.

- **Changes what you press (13):** Arcane Blast, Arcane Wrath, Presence of Mind, Arcane Power, Pyroblast, Heating Up, Missile Barrage, Improved Fire Blast, Improved Scorch, and for Frost Ice Lance, Fingers of Frost, Winter's Chill, Ice Barrier. Cold Snap and Combustion are cooldown presses worth under 1%.
- **Only flat damage:** Arcane Mind, Arcane Instability, Precision, Incineration, Ignite, Arcane Subtlety, Arcane Concentration, Arcane Meditation and the rest. Precision alone is worth 6 to 8% and Arcane Mind up to 13%, but nobody presses anything differently for them.
- **One surprise, a trap:** holding Pyroblast **without** Heating Up. The rotation lists written by the WoWSims authors then misfire (24 Pyroblasts a fight instead of 10; on one random build DPS was 407 with the trap and 729 once Heating Up was added). A Trainer pack must handle this on purpose.

## What I did

1. Built the WoWSims Forever harness (release from 2026-12-06, commit `010d84c`) and a driver that sets any talent string, any of the five preset rotations (Arcane, Arcane-Fire, Fire, Frostfire, Frost) and reads DPS and per-spell casts. One experiment is a 180 s single-target fight, 4000 iterations, seed 101, pre-raid gear, default buffs. Run-to-run noise is about 0.1%, so I treat anything under 0.3% as zero.
2. **Screen:** every one of the 53 talents toggled one at a time on five bases (Arcane, Arcane-Fire, Fire, Frost, Frostfire), each against 3 to 4 rotations: about 860 sims.
3. **Factorial:** 64 combinations of Arcane Blast, Missile Barrage, Pyroblast+Heating Up, Improved Fire Blast, Arcane Meditation, Arcane Wrath, against four rotations: 256 sims.
4. **Spread of builds:** 43 builds (7 census builds from thott.bot, 5 WoWSims presets, 30 random valid builds) plus two fresh holdouts of 44 random builds each, all against the five rotations.
5. Read the sim's Mage code and the rotation lists (`ui/specs/mage/dps/apls`), and all of Rogue's. Desk research on where Forever players share builds.

## Findings

### 1. Which rotation is right depends on a handful of talents (factorial)
Full table in [factorial.md](factorial.md). Reading it:
- With **Arcane Blast + Missile Barrage**, the Arcane-Fire list wins whether or not Pyroblast is held (Pyroblast adds 11 to 13%).
- **Without Missile Barrage**, the Fire list (Fireball, Scorch, Fire Blast, Pyroblast) wins, even if Arcane Blast is held. Arcane Blast spam without the proc has no engine.
- **Improved Fire Blast** flips the Fire list to the Arcane-Fire list in builds without Missile Barrage (a cooldown change moves the best loop; gain 2 to 8%).
- Arcane Meditation, Arcane Wrath, and every passive never change which list wins; they only change how much it does.

### 2. A "pick the right list for the build" rule gets within 1% of the best preset list
Rule (from the talents only): Frost list if 25+ Frost points with Ice Lance and Fingers of Frost; with Pyroblast and Heating Up: Arcane-Fire if Arcane Blast and Missile Barrage and fewer than 2 Improved Scorch ranks, Fire if Missile Barrage, otherwise Frostfire; with Arcane Blast and Missile Barrage: Arcane (if Arcane Wrath) else Arcane-Fire; otherwise Frost or Fire.

| Set | Builds | Mean loss vs best of 5 lists | Builds more than 1% off |
|---|---|---|---|
| Fixed "base priority" (Arcane-Fire list for every build) | 131 | **24 to 32% lost on average (median 11 to 23%)** | most |
| The rule, tuned on 43 builds | 37 (no trap) | 0.01% | 0 |
| The rule on holdout 1 (used a little while tuning) | 41 | 0.11% | 1 (2.6%) |
| The rule on holdout 2 (never seen before the rule was frozen) | 40 | **0.07%** | 1 (1.5%) |
| Same, including the Pyroblast-without-Heating-Up trap builds | 44 | 0.96% | 2 builds over 18% |

The "best" is the best of the five lists WoWSims ships, not a proven optimum. A hand-tuned gated list could beat all five. These numbers say a *family choice from talents* is not where the loss is; hand-tuning would be.

### 3. What the sim authors do
Mage: one rotation file per build (`arcane`, `arcaneFireFill`, `deepFire`, `ffb`, `frost`). Within a file the only talent test is "is this spell known". Rogue: **one** file for all six presets that branches with 13 distinct `talentIsKnown` tests, 7 `spellIsKnown` tests and 27 named variables. So the gated-single-list approach is what the sim authors themselves chose when a class has many builds, which is the model I recommend (below).

### 4. Per-talent table
All 53 talents, effect type, rotation-relevant yes/no/maybe, DPS impact, evidence: [talent-table.md](talent-table.md). Frost caveat: WoWSims ships one Frost list, so a Frost talent's *rotation switch* cannot be isolated; its row shows the DPS lost with the line active.

## Where Forever players share builds (currency and trust)

| Source | What it gives | Currency and trust |
|---|---|---|
| [thott.bot builds](https://thott.bot) (Blizzard character data) | What players actually run, per spec, pick rates for every talent | Counted 2026-12-05, 30-day window. Best resource found: current, objective, free tier (12 lookups left this month). It is what people run, not what is best. |
| [Method](https://www.method.gg/wow-forever/class-guides/arcane-mage/talents) Arcane and Fire guides | Two Arcane builds (Arcane/Pyroblast and Pure Arcane) in talent lists, rotation text | Updated 2026-12-02 for patch 1.60.1. Matches the sim presets. Talent strings not given. |
| [Kami Labs](https://kami-labs.fr/en/wow-forever/build-mage-givrefeu-wow-forever/) Frostfire hybrid | 29 Fire / 22 Frost build, priority list | One MythicSim run; page date (Oct 29) is before its sim date (Nov 15), so trust is low. MythicSim is a separate community simulator. |
| WoWSims presets | The build and list the sim authors tune | Current, versioned on GitHub (MIT); the best evidence for "verified". |
| Icy Veins, Wowhead, Warcraft Tavern, Mobalytics | Mage guides, build pages | Already in the trainer's Resources tab; not re-checked in this pilot. |

I found no Discord or spreadsheet source I could read; I did not search private servers. The practical use: census builds decide *which builds to verify first*, the sim decides what is right.

## Rule format (draft)

One pack per class: a base list of lines where each gated line names what it needs and whether the sim checked it. Selection of *which list* comes from a few `family` rules; the scorer works with the lines of the chosen family.

```json
{
  "class": "mage", "simBuild": "wowsims-forever v1.0.x / 2026-12-06",
  "families": [
    { "id": "arcane-fire",
      "when": { "all": [ {"talent":"arcane_blast"}, {"talent":"missile_barrage"} ], "none": [ {"talent":"improved_scorch","min":2} ] },
      "verified": true, "evidence": "census #1, preset; best of 5 lists within 0.3%" },
    { "id": "fire", "when": { "all": [ {"talent":"pyroblast"}, {"talent":"heating_up"}, {"talent":"missile_barrage"} ] }, "verified": true },
    { "id": "frostfire", "when": { "all": [ {"talent":"pyroblast"}, {"talent":"heating_up"} ] }, "verified": true },
    { "id": "frost", "when": { "all": [ {"talent":"ice_lance"}, {"talent":"fingers_of_frost"}, {"frostPointsMin":25} ] }, "verified": true }
  ],
  "lines": [
    { "id": "pyro-at-3", "family": ["arcane-fire","fire","frostfire"], "requires": ["pyroblast","heating_up"],
      "press": "Pyroblast", "when": "Heating Up at 3 stacks", "verified": true, "valueDps": 12.0 },
    { "id": "missiles-on-proc", "requires": ["missile_barrage"], "press": "Arcane Missiles", "when": "Missile Barrage proc",
      "verified": true, "valueDps": 20.0 },
    { "id": "wrath-filler", "requires": ["arcane_wrath"], "press": "Arcane Wrath", "verified": true },
    { "id": "pyro-without-hu", "requires": ["pyroblast"], "unless": ["heating_up"], "tier": "learn-only",
      "note": "Pyroblast without Heating Up: no verified rule", "verified": false }
  ],
  "interactions": [
    { "talents": ["missile_barrage","arcane_blast"], "effect": "without Missile Barrage Arcane Blast spam is not the engine", "verified": true },
    { "talents": ["improved_fire_blast","missile_barrage"], "effect": "Improved Fire Blast moves the Fire list to the Arcane-Fire list when Barrage is missing", "verified": true }
  ]
}
```

### Tiers
- **Verified:** the build is in the sim-checked set (census top builds and presets); every line the build uses has `verified: true`. Counts everywhere, Friends board included.
- **Approximate:** valid build that no one checked. The family is chosen by the rule above (about 0.1% from best on random builds). Score against the chosen family's lines. A mistake on a line whose `requires` includes a talent not in a verified build is a **note, not a mistake**. Score flagged "approximate" and kept off the Friends board, as decided.
- **Learn-only:** no family fits or the build hits a known trap (Pyroblast without Heating Up, no main damage spell). Learn page and free play, no score.

The scorer reads exactly two things: the family the build gets, and `verified` on each line. Everything else is data.

## What stays unknowable
- The true optimum: I compared against five lists the sim authors wrote, not a search over all priorities. A better gated list may exist.
- Gear and fight: one pre-raid gear set, a stationary 180 s single target. Raid gear, movement, add phases and multi-target (the harness has no multi-target helper) were not tested; the Arcane Explosion/Flamestrike AoE rotation is untouched.
- Frost: one list for every Frost build, so Frost *line* value is only a DPS-lost number.
- Reaction time, mana management by a human, and what players actually do (the sim assumes a reaction time and perfect execution).
- The Pyroblast-without-Heating-Up case: no good list exists, so the trap is open.
- Anything in a later patch: Forever balance moves monthly; re-run in the patch watch.
- Spells with Forever-specific talents' game-file effects the sim does not model (stuns, freezes, Counterspell silence).

## Rogue as a second pass
Good fit. The sim authors already ship one gated list with 13 talent gates for six builds (Assassination, Combat, Subtlety variants), so the experiment is "toggle talents against that one list" rather than "pick between lists", which is cheaper than Mage. Presets: Asn Muti, Combat SS, Combat BS, Subtlety Death Mark, Combat Venom, Hemo Seal Fate. The harness change is small (rogue test file + preset names; the Rogue meter harness `rogue_zz_test.go.txt` exists). Expect most of the work in the 27 named variables (poolings, thresholds) that are not talent-driven.

## Go / no-go: build-driven Forever rotations
**GO**, in this shape: one pack per class, three tiers (verified / approximate / learn-only), families chosen from the talents, lines carrying a verified flag.

Why: choosing the right family from talents gets 0.07% of the best list on never-seen random builds, against about 25% lost by a single fixed base priority. Approximate scoring against a family is therefore honest, and Jeff's decision to drop notes for unverified-talent lines fits the data (flat-damage talents never change what to press, so only the 13 line-gating talents need the flag).

Conditions:
1. Mage Arcane and Fire families first (the top three builds cover 87% of Arcane Mages and 65% of Fire Mages, and the leading ones are WoWSims presets). Frost (58% of Mages, no settled build) needs its own gated list before it can be "verified".
2. Handle Pyroblast-without-Heating-Up explicitly (learn-only until a list exists).
3. Re-verify each family monthly in the patch watch (Forever sim run), and on every WoWSims release the pack names.
4. Keep the pack as data in `src/specs/forever-mage/`; the engine change is a family selector and a gate per line.

## New doors
- thott.bot `builds:` gives pick rates for every talent: the trainer could show "X% of Arcane Mages run this build" and pick which builds to verify first. Free tier is 25 lookups a month, so cache it at build time, not in the page.
- thott.bot `simulate` runs WoWSims without Go (one-sim budget, 25 a month on free): good for a spot check of a friend's build, not for batch work.
- The Pyroblast/Heating Up trap is a **teachable moment** for the Learn page ("holding Pyroblast without Heating Up is a trap").
- Rotation regret numbers per build could become the scorer's measure ("you lost X% to the best list").

## Parallel opportunities
Classes are independent: Rogue (gated list; cheapest), Paladin, Hunter, Druid each need their own screen + factorial and can run in parallel threads on separate branches. The Frost Mage gated list is a separate thread too. The harness is shared; branch conflicts are limited to `scripts/wowsims/`.

Tip: the thott.bot census and its sim tool are free to try at thott.bot; linking Battle.net there would let you sim your own character against the popular build.
