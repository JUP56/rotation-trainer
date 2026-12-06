# Forever Rogue: per-talent table (all 54 talents)

Source: `scripts/wowsims/rogue-research/screen.py` (330 sims, 4000 iterations, 180 s single target, seed 101, each preset's own gear, WoWSims Forever `010d84c`), talent text from thott.bot (2026-12-06, build 1.60.1.71309).

- **Removed** = the talent set to 0 on every preset that has it (a real cost, points are refunded to nothing). **Added** = set to max rank on presets that lack it **with no point taken from elsewhere**, so it is an upper bound (a free point), not a swap.
- **APL gate** = the sim's one Rogue rotation tests this talent or its spell (`talentIsKnown` / `spellIsKnown`).
- **Mix changes** = casts of a rotation spell move by at least 3 per fight and 25% when the talent is toggled.
- **Ignore the gate** = same build and gear, the APL told the talent is unknown (the player skips that spell or line): the decision value of the gate (`knobs.py`, only builds that hold it).
- **Relevant**: yes = changes what you press (Mutilate, or ignoring its gate costs 1.5% or more); maybe = the APL has a gate but ignoring it costs under 1.5%; cadence = only how often a spell is cast moves (more combo points, longer buffs), the priority is unchanged; no = flat damage, cost or utility.

| Talent | Tree, row, ranks | Effect | APL gate | Ignore the gate (DPS %) | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |
|---|---|---|---|---|---|---|---|---|
| improvedGouge | Assassination 1, 3 | utility | - | - | n/a | +0.0 | - | no |
| remorselessAttacks | Assassination 1, 2 | proc (on kill) | - | - | n/a | +0.0 | - | no |
| malice | Assassination 1, 5 | passive crit | - | - | -4.3 to -3.6 | n/a | - | no |
| ruthlessness | Assassination 2, 3 | proc (combo point) | - | - | -5.8 to -2.1 | n/a | - | no |
| improvedExposeArmor | Assassination 2, 2 | cost | - | - | +0.0 | +0.0 | - | no |
| improvedSliceAndDice | Assassination 2, 3 | duration | - | - | -3.4 to -1.9 | +0.0 | Slice and Dice | cadence |
| vigor | Assassination 3, 2 | max energy | - | - | -0.4 to -0.2 | +0.4 to +0.6 | - | no |
| bloodSplatter | Assassination 3, 1 | duration (Rupture, Garrote) | yes | +0.0 | -6.4 to -0.3 | +0.3 to +0.4 | - | maybe |
| lethality | Assassination 3, 2 | crit damage | - | - | -1.9 to -0.4 | n/a | - | no |
| vilePoisons | Assassination 4, 5 | damage | - | - | -2.6 to -0.6 | +1.5 to +2.3 | - | no |
| coldBlood | Assassination 4, 1 | adds a spell (cooldown press) | yes | -0.1 to +0.0 | -0.7 to -0.4 | -0.0 to +0.6 | - | maybe |
| improvedPoisons | Assassination 4, 5 | proc (poison chance) | - | - | -1.3 to -0.7 | +2.3 to +2.6 | - | no |
| relentlessStrikes | Assassination 5, 5 | proc (energy) | - | - | -12.9 to -8.9 | +3.7 to +7.1 | - | no |
| venom | Assassination 5, 1 | buff on Shank | - | - | -7.3 to -5.2 | +4.6 to +7.3 | - | no |
| improvedKidneyShot | Assassination 5, 2 | utility | - | - | n/a | +0.0 | - | no |
| sealFate | Assassination 6, 3 | proc (combo point) | - | - | -8.3 to -1.6 | -0.9 to +5.3 | Eviscerate | cadence |
| mutilate | Assassination 7, 1 | adds a spell (builder) | yes | +0.0 | -16.3 | -60.3 to +0.1 | Eviscerate, Mutilate, Shank, Sinister Strike, Slice and Dice | yes |
| coupDeGrace | Combat 1, 3 | damage | - | - | -4.9 to -2.0 | +1.4 | - | no |
| efficientStrikes | Combat 1, 2 | cost | - | - | -5.0 to +0.0 | n/a | - | no |
| lightningReflexes | Combat 1, 5 | defensive | - | - | n/a | +0.0 | - | no |
| puncturingWounds | Combat 2, 3 | crit + proc (Backstab, Mutilate) | - | - | -9.5 to -4.6 | +0.0 | Eviscerate | cadence |
| deflection | Combat 2, 3 | defensive | - | - | +0.0 | +0.0 | - | no |
| precision | Combat 2, 3 | hit | - | - | -2.0 to -1.4 | +1.6 | - | no |
| improvedSprint | Combat 2, 2 | utility | - | - | +0.0 | +0.0 | - | no |
| endurance | Combat 3, 2 | cooldown (utility) | - | - | +0.0 | +0.0 | - | no |
| riposte | Combat 3, 1 | adds a spell (reactive) | - | - | n/a | +0.0 | - | no |
| composure | Combat 3, 2 | cost (Poised) | - | - | -0.2 to -0.0 | +0.0 to +0.2 | - | no |
| improvedKick | Combat 4, 2 | utility | - | - | n/a | +0.0 | - | no |
| flawlessExecution | Combat 4, 1 | cost (Eviscerate) | yes | -2.2 to +0.0 | -9.2 to -2.4 | -9.5 to -1.5 | Eviscerate, Rupture | yes |
| weaponExpertise | Combat 4, 2 | hit | - | - | -1.7 to -1.5 | +1.3 to +1.6 | - | no |
| aggression | Combat 4, 3 | damage | - | - | -8.7 to -3.1 | +0.0 to +2.1 | - | no |
| dualWieldSpecialization | Combat 5, 2 | damage (off-hand) | - | - | -9.4 to -8.0 | +6.2 to +15.5 | - | no |
| bladeFlurry | Combat 5, 1 | adds a spell (cooldown press) | yes | -0.0 | -1.1 to -0.9 | +0.5 to +0.7 | - | maybe |
| hackAndSlash | Combat 5, 5 | weapon-type bonus | - | - | -4.1 to -0.8 | +2.8 to +3.8 | - | no |
| flashOfSteel | Combat 6, 5 | Shank energy + cooldown | - | - | -9.3 to -7.4 | +2.8 to +11.8 | - | no |
| adrenalineRush | Combat 7, 1 | adds a spell (cooldown press) | yes | +0.0 | -2.4 to -2.3 | +0.0 to +3.8 | - | maybe |
| setup | Subtlety 1, 3 | proc | - | - | n/a | +0.0 | - | no |
| masterOfDeception | Subtlety 1, 3 | utility | - | - | +0.0 | +0.0 | - | no |
| opportunity | Subtlety 1, 5 | damage | - | - | -4.4 to -0.9 | +0.1 | - | no |
| dirtyDeeds | Subtlety 2, 2 | cost (Garrote, opener) | yes | -12.7 to -7.2 | -11.8 to -7.5 | -0.1 to +0.6 | Garrote, Ghostly Strike | yes |
| camouflage | Subtlety 2, 3 | utility | - | - | +0.0 | +0.0 | - | no |
| improvedAmbush | Subtlety 2, 3 | crit (Ambush) | yes | +0.0 | +0.0 | +0.0 | - | maybe |
| dirtyTricks | Subtlety 2, 2 | utility | - | - | +0.0 | +0.0 | - | no |
| initiative | Subtlety 3, 3 | proc (opener) | - | - | -1.2 to -0.8 | +0.2 to +0.4 | - | no |
| premeditation | Subtlety 3, 1 | adds a spell (opener) | yes | +0.0 | -0.9 to -0.4 | +0.2 to +1.0 | - | maybe |
| serratedBlades | Subtlety 3, 3 | armor + Rupture damage | yes | -0.0 to +0.4 | -4.1 to -3.4 | +1.1 to +1.2 | - | maybe |
| elusiveness | Subtlety 4, 2 | cooldown (Vanish) | - | - | +0.0 | +0.0 | - | no |
| ghostlyStrike | Subtlety 4, 1 | adds a spell (builder) | yes | -0.9 to -0.5 | -6.5 to -5.8 | +0.0 | Garrote, Ghostly Strike | maybe |
| quickGetaway | Subtlety 4, 2 | utility | - | - | +0.0 | +0.0 | - | no |
| heightenedSenses | Subtlety 5, 2 | utility | - | - | n/a | +0.0 | - | no |
| preparation | Subtlety 5, 1 | adds a spell (resets cooldowns) | - | - | -0.0 | +0.3 to +1.9 | - | no |
| hemorrhage | Subtlety 5, 1 | adds a spell (builder) | yes | -2.3 to -1.6 | -19.4 to -17.9 | +2.0 to +11.9 | Eviscerate, Hemorrhage, Mutilate, Sinister Strike | yes |
| bootKnife | Subtlety 6, 5 | Shank combo points + finisher cost | yes | -1.1 | -13.2 | +6.1 to +14.3 | Eviscerate | maybe |
| deathMark | Subtlety 7, 1 | adds a spell (finisher) | yes | -4.6 to -1.7 | -16.8 | -6.5 to +12.0 | Death Mark, Eviscerate, Slice and Dice | yes |
