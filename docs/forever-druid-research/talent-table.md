# Forever Druid: all 52 talents

Screen: each talent toggled alone (zeroed if the preset has it, else set to its max) on the Cat, Hybrid and Balance presets; 4000 fights of 180 s, seed 101. Noise is about 0.07% of DPS, so I treat under 0.4% as zero. "Presses" lists spells whose casts per fight changed by 15% or more (and by at least 0.5 casts). The Cat, Hybrid and Balance columns are the DPS gain from having the talent over not having it (rest of the preset unchanged; a talent that does not touch that spec shows 0). Balance and Feral each have one sim list, so "Presses change?" is read from the preset that has or lacks the talent.

| Talent | Tree | Ranks | Effect (thott.bot text) | Presses change? | Cat | Hybrid | Balance | Sim list branches on it |
|---|---|---|---|---|---|---|---|---|
| Starlight Wrath | Balance | 5 | numbers: Wrath/Starfire cast time and Wrath mana | Starfire, Wrath | 0 | 0 | +17.0% |  |
| Genesis | Balance | 5 | passive: periodic damage +10% | no | +3.1% | +3.3% | +2.4% |  |
| Moonglow | Balance | 3 | numbers: mana cost | Innervate | 0 | 0 | +0.5% |  |
| Moon and Stars | Balance | 2 | numbers: Moonfire damage and crit, no pushback on Starfire | no | 0 | 0 | +2.7% |  |
| Nature's Majesty | Balance | 2 | passive: crit | no | +3.6% | +1.8% | +3.5% |  |
| Nature's Reach | Balance | 2 | passive: range and hit | no | +1.1% | +2.6% | +4.2% |  |
| Improved Entangling Roots | Balance | 3 | other: utility | no | 0 | 0 | 0 |  |
| Nature's Splendor | Balance | 1 | numbers: Moonfire and Insect Swarm duration | Moonfire | 0 | 0 | +2.3% |  |
| Insect Swarm | Balance | 1 | adds a spell | InsectSwarm, Wrath | 0 | 0 | +7.3% | Balance list: dot line is skipped when not known |
| Vengeance | Balance | 5 | passive: crit damage | no | 0 | 0 | +11.6% |  |
| Improved Starfire | Balance | 2 | other: stun proc | no | 0 | 0 | 0 |  |
| Overgrowth | Balance | 2 | other: utility | no | 0 | 0 | 0 |  |
| Nature's Grace | Balance | 1 | adds a proc: haste after a spell crit | no | 0 | 0 | +4.2% |  |
| Eclipse | Balance | 3 | adds a buff: Wrath crit, makes Starfire faster | Wrath | 0 | 0 | +14.0% | Balance list: Starfire line needs the aura |
| Dreamstate | Balance | 5 | other: Innervate on others | no | 0 | 0 | 0 |  |
| Moonkin Form | Balance | 1 | adds a form and aura | no | 0 | 0 | +13.0% | Balance start form |
| Ferocity | Feral Combat | 5 | numbers: energy cost | no | +1.5% | +6.2% | 0 |  |
| Furor | Feral Combat | 5 | other: energy refund on shapeshift | no | 0 | 0 | 0 |  |
| Feral Swiftness | Feral Combat | 2 | other: movement | no | 0 | 0 | 0 |  |
| Feral Instinct | Feral Combat | 3 | numbers: Swipe damage | no | 0 | 0 | 0 |  |
| Brutal Impact | Feral Combat | 2 | other: utility | no | 0 | 0 | 0 |  |
| Thick Hide | Feral Combat | 3 | passive: armor | no | 0 | 0 | 0 |  |
| Shredding Attacks | Feral Combat | 3 | numbers: Shred costs 18 less energy (flips the builder) | Claw, Shred | +3.7% | +2.0% | 0 | Feral list branches on it |
| Savage Fury | Feral Combat | 2 | passive: melee damage | no | +3.8% | +3.8% | 0 |  |
| Feral Charge | Feral Combat | 1 | adds a spell (Bear Form only) | no | 0 | 0 | 0 |  |
| Sharpened Claws | Feral Combat | 2 | passive: crit | no | +5.4% | +5.7% | 0 |  |
| Predatory Strikes | Feral Combat | 3 | passive: attack power | no | +2.6% | +2.7% | 0 |  |
| Lacerate | Feral Combat | 1 | adds a spell (bear threat) | no | 0 | 0 | 0 |  |
| Predatory Discipline | Feral Combat | 1 | changes a spell: Ferocious Bite energy rule | FerociousBite | +1.3% | 0 | 0 | Feral list branches on it |
| Blood Frenzy | Feral Combat | 2 | adds a proc: extra combo point on crit | FerociousBite | +1.7% | +1.3% | 0 | Feral list branches on it (thresholds) |
| Leader of the Pack | Feral Combat | 1 | passive: raid crit aura | no | 0 | 0 | 0 |  |
| Natural Instinct | Feral Combat | 2 | passive: crit damage | no | +4.0% | +2.9% | 0 |  |
| Rend and Tear | Feral Combat | 5 | passive: +15% on bleeding targets | no | +9.9% | +9.5% | 0 |  |
| Natural Reaction | Feral Combat | 5 | other: dodge and rage (bear) | no | 0 | 0 | 0 |  |
| Primal Bite | Feral Combat | 1 | adds a spell (not on the sim list) | no | 0 | 0 | 0 |  |
| Shifting Power | Feral Combat | 1 | adds a spell: mana to energy | Claw, FerociousBite, ShiftingPower, Shred | +18.0% | +21.2% | 0 | Feral list branches on it |
| Nature's Focus | Restoration | 5 | other: pushback | no | 0 | 0 | 0 |  |
| Heart of the Wild | Restoration | 5 | passive: stats in forms | no | +2.0% | +2.0% | +0.5% |  |
| Naturalist | Restoration | 5 | passive: +10% all damage (and heal cast time) | no | +9.8% | +9.8% | +10.0% |  |
| Reflection | Restoration | 3 | passive: mana regen | Innervate | 0 | 0 | +0.5% |  |
| Natural Shapeshifter | Restoration | 3 | numbers: shapeshift mana cost | no | 0 | 0 | 0 |  |
| Subtlety | Restoration | 3 | other: threat | no | 0 | 0 | 0 |  |
| Gift of Nature | Restoration | 5 | healing only | no | 0 | 0 | 0 |  |
| Bloom | Restoration | 1 | healing only | no | 0 | 0 | 0 |  |
| Tranquil Spirit | Restoration | 5 | healing only | no | 0 | 0 | 0 |  |
| Improved Rejuvenation | Restoration | 3 | healing only | no | 0 | 0 | 0 |  |
| Swiftmend | Restoration | 1 | adds a healing spell | no | 0 | 0 | 0 |  |
| Nature's Swiftness | Restoration | 1 | adds a spell (instant Nature cast; unused by the sim list) | no | 0 | 0 | 0 |  |
| Living Spirit | Restoration | 3 | passive: spirit | no | 0 | 0 | 0 |  |
| Improved Tranquility | Restoration | 2 | healing only | no | 0 | 0 | 0 |  |
| Improved Regrowth | Restoration | 5 | healing only | no | 0 | 0 | 0 |  |
| Wild Growth | Restoration | 1 | adds a healing spell | no | 0 | 0 | 0 |  |
