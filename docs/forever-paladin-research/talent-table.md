# Forever Paladin: per-talent table (all 51 talents)

Source: `scripts/wowsims/paladin-research/screen.py` (156 sims, 4000 fights each, 180 s single target, seed 101, WoWSims Forever `777b7d9`, noise about 0.09% so under 0.3% is zero), talent text from thott.bot (`talents:paladin`, build 1.60.1.71309, 2026-12-06).

Three setups, each on its own APL and gear: **UW** (the Unsealed Wrath preset on the `default` APL), **UW Fury twist** (same talents on `uw_sor_sof`), **Holy Shock** (the Holy Shock preset on `holy_shock`).

- **Removed** = the talent set to 0 on every setup that has it (a real cost). **Added** = set to max rank on setups that lack it **with no point taken from elsewhere**, an upper bound (a free point), not a swap. Each setup keeps its own APL, so a talent whose spell only the other APL knows (Holy Shock under the `default` APL) shows 0 there.
- **APL gate** = the sim's Retribution APLs test the talent (`talent_is_known`). Only Seal of Command and Unsealed Wrath are tested; Holy Shock's gate is the choice of APL itself (the Simple rotation switches to `holy_shock` when it is talented).
- **Spells whose casts change** = casts per fight move by at least 3 and 25% when the talent is toggled.
- **Relevant**: yes = changes what you press (or which APL and seal to use); maybe = part of a yes line but worth under 1%; cadence = only how often a spell is cast moves; no = flat damage, cost, stat or utility, including all healing and tank talents.
- Not in any APL: Swift Judgement (a second Judgement with its own cooldown, "adds a spell" on paper) has no line in the sim's lists, so its value is unmeasured. Treat as **learn-only** until someone writes the line.
- Shieldsworn's +7 to +10% is a free point on a talent that needs 30 Protection points (and Holy Shield); it cannot coexist with Unsealed Wrath (30 Retribution points) in 51 points. Its shield effects do nothing with a two-hander.

| Talent | Tree, row, ranks | Effect | APL gate | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |
|---|---|---|---|---|---|---|---|
| spiritualFocus | Holy 1, 5 | healing only | - | n/a | +0.0 | - | no |
| divineStrength | Holy 1, 5 | stat (+10% Strength) | - | -2.1 to -1.4 | n/a | - | no |
| healingLight | Holy 2, 3 | healing only | - | n/a | +0.0 | - | no |
| reverence | Holy 2, 2 | mana regen while casting | - | +0.0 | -0.0 | - | no |
| improvedSeals | Holy 2, 5 | damage (+15% Seals and Judgements) | - | -4.6 to -3.6 | n/a | - | no |
| purifyingPower | Holy 2, 2 | cooldown (Exorcism, Holy Wrath) + utility | - | +0.0 | +0.0 | - | no |
| divineFavor | Holy 3, 1 | adds a spell (cooldown press, heal crit) | - | -0.5 | -0.0 to +0.1 | - | maybe |
| illumination | Holy 3, 5 | healing only | - | n/a | +0.0 | - | no |
| holyConduit | Holy 3, 2 | cost (Consecration, Exorcism, Hammer of Wrath) | - | -0.7 to -0.6 | n/a | - | no |
| divinePrecision | Holy 4, 2 | hit (Holy spells) | - | -1.7 | +0.9 to +1.1 | - | no |
| infusionOfLight | Holy 4, 2 | healing only | - | -0.0 | +0.0 | - | no |
| oathOfLight | Holy 4, 1 | healing only | - | n/a | +0.0 | - | no |
| consecratedGround | Holy 5, 2 | damage (+10% Holy on first 4 enemies in Consecration) | - | n/a | +5.9 to +6.6 | - | no |
| holyShock | Holy 5, 1 | adds a spell (damage button, 10 s cooldown) | - | -10.9 | +0.0 | holy shock | yes |
| boundlessLight | Holy 5, 2 | healing only | - | n/a | +0.0 | - | no |
| holyPower | Holy 6, 5 | healing only | - | n/a | +0.0 | - | no |
| lightsVigil | Holy 7, 1 | healing only | - | n/a | +0.0 | - | no |
| divineIntellect | Protection 1, 5 | stat (+10% Intellect) | - | -0.7 to -0.6 | +0.8 | - | no |
| redoubt | Protection 1, 5 | defensive | - | n/a | +0.0 | - | no |
| precision | Protection 2, 3 | hit (+3% melee) | - | -3.4 to -2.7 | +0.6 | - | no |
| guardiansFavor | Protection 2, 2 | utility | - | n/a | +0.0 | - | no |
| sacredDuty | Protection 2, 2 | defensive | - | n/a | +0.0 | - | no |
| templarsBulwark | Protection 3, 1 | defensive spell | - | n/a | +0.0 | - | no |
| improvedHammerOfJustice | Protection 3, 3 | utility | - | n/a | +0.0 | - | no |
| shieldSpecialization | Protection 3, 2 | defensive (needs a shield) | - | n/a | +0.0 | - | no |
| toughness | Protection 3, 5 | defensive | - | n/a | +0.0 | - | no |
| swiftJudgement | Protection 4, 1 | adds a spell (second Judgement, own cooldown) | - | n/a | +0.0 | - | no |
| improvedRighteousFury | Protection 4, 3 | defensive | - | n/a | +0.0 | - | no |
| anticipation | Protection 4, 5 | defensive | - | n/a | +0.0 | - | no |
| stoicism | Protection 5, 2 | defensive | - | n/a | +0.0 | - | no |
| holyShield | Protection 5, 1 | defensive spell (needs a shield) | - | n/a | +0.0 | - | no |
| reckoning | Protection 5, 5 | proc (extra attack when blocking or crit against you) | - | n/a | +0.2 to +0.5 | - | no |
| ironCreed | Protection 6, 3 | threat + defensive | - | n/a | +0.0 | - | no |
| shieldsworn | Protection 7, 1 | cooldown (Holy Strike -4 s) + shield effects | - | n/a | +7.3 to +9.9 | holy strike | cadence |
| deflection | Retribution 1, 5 | defensive (parry) | - | n/a | +0.0 | - | no |
| benediction | Retribution 1, 5 | cost (-10% instants) | - | -0.1 to +0.0 | n/a | - | no |
| improvedJudgement | Retribution 2, 2 | cooldown (Judgement -2 s) | - | -4.0 to -3.3 | n/a | - | no |
| conviction | Retribution 2, 3 | crit (+6%) | - | -4.5 to -3.8 | n/a | - | no |
| sanctifiedJudgement | Retribution 2, 3 | mana return (Judgement) | - | -0.1 to +0.0 | n/a | - | no |
| vindication | Retribution 3, 3 | debuff (target Attack Power) | - | -0.1 | -0.0 to +0.2 | - | no |
| unyieldingFaith | Retribution 3, 2 | utility | - | +0.0 | +0.0 | - | no |
| sealOfCommand | Retribution 3, 1 | adds a spell (seal and its Judgement) | yes | -20.0 to +0.0 | n/a | seal of command, seal of righteousness | yes |
| pursuitOfJustice | Retribution 3, 2 | movement speed | - | -0.2 to +0.1 | n/a | - | no |
| eyeForAnEye | Retribution 4, 2 | defensive | - | n/a | -0.1 to +0.1 | - | no |
| sacredArbiter | Retribution 4, 1 | damage (+20% Holy Strike) + Holy Strike refreshes Judgements | - | -1.7 to -1.4 | n/a | - | no |
| twohandedWeaponSpecialization | Retribution 4, 3 | damage (+6% with a two-hander) | - | -4.9 to -4.8 | n/a | - | no |
| turnEvil | Retribution 5, 2 | utility | - | n/a | +0.0 | - | no |
| repentance | Retribution 5, 1 | utility spell (incapacitate) | - | +0.0 | +0.0 | - | no |
| vengeance | Retribution 5, 3 | proc buff (damage stacks on crit) | - | -10.9 to -10.7 | n/a | - | no |
| championOfTheLight | Retribution 6, 5 | damage (spell power from Intellect) + Hammer of Wrath cast time | - | -10.4 to -9.2 | n/a | - | no |
| unsealedWrath | Retribution 7, 1 | adds a mechanic (stored seal procs, the twist) | yes | -25.1 to -11.6 | +0.7 | judgement, seal of command, seal of fury, seal of righteousness | yes |
