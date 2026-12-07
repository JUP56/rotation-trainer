# Forever Marksmanship Hunter: rotation check

Date 2026-12-06. Backs `src/specs/forever-marksmanship/`. Script: `scripts/wowsims/hunter-research/mm_verify.py` (setup in that folder's README; WoWSims Forever `777b7d9`). Each run: 180 s, one target, 3000 fights, reaction time 150 to 350 ms, the sim's `prebis_turret` gear. Noise about 0.1%.

## What the trainer teaches
The build is the most popular level 60 Marksmanship build, `5-0053552511521051-5` (5/41/5, 37% of Marksmanship Hunters, Blizzard's character data counted by thott.bot on 2026-12-05, `census.md` in the Hunter research folder). The rotation is the sim's `turret` list: stand still; Hunter's Mark; Volley on five or more targets; Multi-Shot on two or more; Serpent Sting when it is off; Arcane Shot; Aimed Shot; Sniper Shot when none of those is ready; Rapid Fire after the first 5 s. The list opens with Sniper Shot started one cast before the pull.

## Results
| Run | DPS | Casts per fight (Arcane / Aimed / Sniper / Sting) |
|---|---|---|
| `turret` list, popular build, Cat pet | 870 | 37.0 / 19.4 / 9.9 / 11.9 |
| same build, no pet | 863 | 37.0 / 19.4 / 10.0 / 11.9 |
| no Lone Wolf, with pet | 887 | 37.0 / 19.4 / 9.9 / 11.9 |
| no Lone Wolf, no pet | 751 | |
| Aimed Shot off | 751 | 37.9 / 0 / 10.0 / 12.0 |
| Arcane Shot off | 738 | 0 / 20.0 / 10.2 / 10.2 |
| Sniper Shot off | 813 | 37.9 / 21.5 / 0 / 12.0 |
| Multi-Shot on (one target) | 870 | no Multi-Shot is cast: the list never reaches it |
| `turret_hawk` list | 812 | |
| `default` (weave) list | 826 | |
| `turret_multi` list | 809 | |
| sim preset `mm` (7/39/5, pet) | 898 | |

## Findings
- **The trainer's rule order matches the sim.** In 45 played fights of the page the casts per fight run Arcane Shot : Aimed Shot : Sniper Shot at about 1.8 : 1 : 0.6, the sim's 1.9 : 1 : 0.5. All three are priced from the game files (Arcane Shot 4.5 s cooldown with Improved Arcane Shot, Aimed Shot 6 s, Sniper Shot 15 s).
- **The popular build goes without a pet.** Lone Wolf (+20% damage with no pet) is in it. With the pet the Lone Wolf point does nothing and the build does 870; without the pet it does 863. The pet is worth about 1%. The sim's own preset has no Lone Wolf and a pet (898, 3% more); the trainer follows the popular build and says so on the Build and Learn tabs.
- **Weapons do not change the rotation.** On the census matrix (`knobs.md`, Hunter research folder) the stand-still `turret` list is the best of the sim's lists for the three popular Marksmanship builds on the two-hander gear, and the weave `default` list loses 3 to 5% there (12 to 15% on dual wield gear). The Hunter rule picks `turret` for dual wielders without Strider Kick too.
- **Switch values:** Aimed Shot off -13.7%, Arcane Shot off -15.2%, Sniper Shot off -6.5%. Multi-Shot stays off for one target.
- **Not checked:** Volley (the sim has no cooldown on it; the trainer channels it back to back above four targets, as the Beast Mastery spec does), multi-target numbers, and the 150 to 350 ms reaction the sim assumes. Mana: the trainer's bar size and regeneration are assumptions.

## Gates
The page teaches one fixed build and does not gate lines on an imported build. Imported builds follow the shared gate module once it lands (Forever build gates and tiers): Sniper Shot, Improved Arcane Shot and Lone Wolf are the talents a Marksmanship line would be gated on.
