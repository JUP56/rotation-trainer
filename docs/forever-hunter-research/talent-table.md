# Forever Hunter: per-talent table (all 50 talents)

Source: `scripts/wowsims/hunter-research/screen.py` (255 sims, 4000 iterations, 180 s single target, seed 101, each preset's own APL, gear and pet, WoWSims Forever `777b7d9`). Effect types come from the sim's own registration code (`sim/hunter/talents_*.go`), so they say what the sim models.

- **Removed** = talent set to 0 on every preset that holds it. **Added** = set to max rank on presets that lack it with no point taken from elsewhere, so an upper bound (a free point).
- **Spells whose casts change** = a spell moves by at least 2 casts per fight and 20% when the talent is toggled.
- **Relevant**: yes = adds or removes a spell the player presses; maybe = changes how often or when something is pressed but not the key order; no = flat damage, cost, pet or utility; not modelled = the sim does not simulate the effect, so no sim can verify it.

| Talent | Tree, row, ranks | Effect | Removed (DPS %) | Added (DPS %) | Spells whose casts change | Relevant |
|---|---|---|---|---|---|---|
| deadlyAspects | Beast Mastery 1, 5 | passive (aspect stats) | -8.1 to -2.7 | -0.1 | - | no |
| enduranceTraining | Beast Mastery 1, 5 | pet health | +0.0 | +0.0 | - | no |
| focusedFire | Beast Mastery 2, 2 | pet damage + proc | -1.9 | +2.0 | - | no |
| improvedAspectOfTheMonkey | Beast Mastery 2, 3 | dodge (not modelled) | n/a | +0.0 | - | not modelled |
| improvedRevivePet | Beast Mastery 2, 2 | utility | n/a | +0.0 | - | no |
| pathfinding | Beast Mastery 3, 2 | aspect speed (not used) | n/a | +0.0 | - | no |
| bestialSwiftness | Beast Mastery 3, 1 | pet speed (utility) | +0.0 | +0.0 | - | no |
| unleashedFury | Beast Mastery 3, 5 | pet damage | -4.5 to -3.4 | +1.8 to +2.2 | - | no |
| improvedMendPet | Beast Mastery 4, 2 | utility | n/a | +0.0 | - | no |
| ferocity | Beast Mastery 4, 5 | pet crit | -3.5 | +1.2 to +2.7 | - | no |
| summonHawk | Beast Mastery 4, 1 | adds a spell (hawk, used with Arcane Shot) | -6.5 to -3.9 | +0.0 | Arcane Shot, Summon Hawk, Wing Clip | yes |
| spiritBond | Beast Mastery 5, 2 | utility | n/a | +0.0 | - | no |
| intimidation | Beast Mastery 5, 1 | adds a pet spell (not pressed in sim) | +0.0 | +0.0 | - | not modelled |
| bestialDiscipline | Beast Mastery 5, 2 | pet focus regen | -1.8 | +0.7 to +1.0 | - | no |
| frenzy | Beast Mastery 6, 5 | pet proc | -4.3 | +2.5 to +3.8 | - | no |
| bestialWrath | Beast Mastery 7, 1 | adds a spell (pet cooldown, autocast) | -2.5 | +1.3 to +2.0 | Bestial Wrath | maybe |
| hawkEye | Marksmanship 1, 3 | range | n/a | +0.0 | - | no |
| improvedConcussiveShot | Marksmanship 1, 5 | utility (not modelled) | n/a | +0.0 | - | not modelled |
| lethalAttacks | Marksmanship 1, 5 | crit damage | -4.9 to -4.6 | n/a | - | no |
| improvedStings | Marksmanship 2, 3 | damage (Serpent Sting) | -2.1 to -0.7 | +1.5 | - | no |
| efficiency | Marksmanship 2, 5 | cost | -3.7 | -0.1 to +0.1 | - | no |
| carefulAim | Marksmanship 2, 5 | damage + proc | -5.6 to -4.7 | n/a | - | no |
| rapidKilling | Marksmanship 3, 2 | proc on kill (not triggered on one target) | +0.0 | +0.0 | - | no |
| improvedArcaneShot | Marksmanship 3, 5 | cooldown (Arcane Shot) | -2.9 to -0.2 | +0.0 | Arcane Shot | maybe |
| loneWolf | Marksmanship 3, 1 | damage, only with no pet | +1.8 to +2.2 | -3.3 to -1.9 | - | no |
| trueshotAura | Marksmanship 4, 1 | raid buff (party only) | +0.0 | +0.0 | - | no |
| mortalShots | Marksmanship 4, 5 | crit damage | -4.4 to -2.1 | +0.6 | - | no |
| rapidRecuperation | Marksmanship 5, 2 | proc (mana) | -1.7 | -0.1 to +0.1 | - | no |
| barrage | Marksmanship 5, 3 | damage (Multi-Shot, Volley, Aimed Shot) | n/a | +0.0 to +2.5 | - | no |
| scatterShot | Marksmanship 5, 1 | utility (not modelled) | n/a | +0.0 | - | not modelled |
| rangedWeaponSpecialization | Marksmanship 6, 5 | damage | -3.9 | +0.7 to +4.1 | - | no |
| sniperShot | Marksmanship 7, 1 | adds a spell (range buff, filler) | -6.5 | +0.0 to +3.5 | Sniper Shot | yes |
| improvedTracking | Survival 1, 5 | damage vs one creature type | +0.0 | +0.0 | - | no |
| deflection | Survival 1, 5 | defensive | +0.0 | +0.0 | - | no |
| entrapment | Survival 2, 5 | utility (not modelled) | +0.0 | +0.0 | - | not modelled |
| savageStrikes | Survival 2, 2 | crit (melee) | -0.9 to +0.0 | +0.0 | - | no |
| survivalist | Survival 2, 5 | stamina | +0.0 | +0.0 | - | no |
| improvedWingClip | Survival 2, 3 | utility (not modelled) | +0.0 | +0.0 | - | not modelled |
| cleverTraps | Survival 3, 2 | trap duration | -1.7 to -1.1 | +0.0 | - | no |
| surefooted | Survival 3, 3 | hit | -3.0 to -0.1 | +0.0 to +0.1 | - | no |
| deterrence | Survival 3, 1 | defensive (not modelled) | n/a | +0.0 | - | not modelled |
| survivalTactics | Survival 4, 2 | trap hit | n/a | +0.0 to +0.5 | - | no |
| predatorsEdge | Survival 4, 5 | Raptor Strike damage | -5.0 to -2.1 | +0.0 | - | no |
| counterattack | Survival 4, 1 | adds a spell (needs a parry, not modelled) | n/a | +0.0 | - | not modelled |
| resourcefulness | Survival 5, 2 | proc (cooldown) | -4.8 to -1.6 | -0.1 to +0.0 | Multi-Shot | maybe |
| exposePrey | Survival 5, 2 | adds a spell window (Mongoose Bite) | -6.6 to +0.2 | -0.1 to +0.0 | Mongoose Bite, Wing Clip | yes |
| survivalistsDiscipline | Survival 5, 2 | trap cooldown | -2.3 to -0.5 | +0.0 | Immolation Trap | maybe |
| striderKick | Survival 5, 1 | adds a spell (melee, speed buff) | -5.9 | -0.6 to +0.0 | Multi-Shot, Strider Kick, Wing Clip | yes |
| lightningReflexes | Survival 6, 5 | agility | -5.0 to -4.6 | +4.1 to +6.1 | - | no |
| laceratingStrikes | Survival 7, 1 | bleed after Mongoose Bite | -1.5 | +0.0 to +1.1 | - | maybe |
