# Checking the trainer against SimulationCraft

SimulationCraft's action priority lists (APLs) are written and maintained by each spec's
theorycrafters. We treat them as the reference for retail rotations. This is **dev-time only**: the
page never loads SimC, its data or any game site.

## Two checks

1. **Read the APL.** `ActionPriorityLists/default/<class>_<spec>.simc` in
   <https://github.com/simulationcraft/simc> (branch `midnight` for the current expansion). Each
   spec's `decide()` in `src/specs/<spec>/spec.js` should follow the same order and conditions. Say so
   in the file header (the Devourer spec does).
2. **Compare cast shares** (`compare.mjs`). SimC plays the APL for 300 s on a profile; the trainer
   plays its own fights (the page recommends a spell each step and advances the fight with it; the
   harness presses any key). We compare each spell group's share of casts. A group that differs by
   more than `--tol` points (default 8) is flagged and the script exits 1.

## Running it

```sh
git clone --depth 1 --branch midnight https://github.com/simulationcraft/simc.git ~/simc
cmake -S ~/simc -B ~/simc/build -DCMAKE_BUILD_TYPE=Release -DBUILD_GUI=OFF -DSC_NO_NETWORKING=ON
make -C ~/simc/build -j4 simc            # about 8 minutes on 4 cores
npm run build
SIMC=~/simc/build/simc SIMC_DIR=~/simc node scripts/simc/compare.mjs dvR   # dvR dvM arR arM elR elM
```

`specs.json` maps each trainer spec id to a SimC profile, the fight scenarios (trainer fight type to
SimC target count and fight style) and the spell groups (SimC action names to trainer spell keys).
Add an entry to cover a new spec. Spells the trainer deliberately doesn't model go in `notModelled`
and are left out of both sides.

`measure.mjs` is the trainer half on its own: `node scripts/simc/measure.mjs dist/index.html dvR 25`.

## Reading the result

Cast **shares** are compared, not damage. Differences have two causes: the trainer's rules differ
from the APL (fix the rules), or the trainer's fight model differs from SimC's (for example how fast
souls or Reap charges come back; calibrate the model, as `REAPCD` in the Devourer spec was). Talents
the profile takes that the trainer doesn't offer (Devourer: Voidblade and The Hunt) show up under
`notModelled`.

Profiles in `profiles/MID1` can be stale against the live build (a talent hash may be rejected);
`compare.mjs` strips `omnium_talents` lines a build doesn't know yet. The Devourer entry uses the MID1
Annihilator profile because the MID2 one is Void-Scarred.

## Forever (classic-era hybrid trees)

SimC doesn't cover WoW Forever. WoWSims (<https://github.com/wowsims/cata> and siblings) is the
equivalent where a spec exists there: its sims take an APL too, so the same approach applies.

## Spell numbers and patch watch

`node scripts/simc/audit.mjs` checks cooldowns, cast times and durations the trainer uses against SimC's spell data (edit `audit.json` to add checks). `scripts/watch/` flags changes to the SimC lists our specs follow (see its README). Elemental's `elR` entry compares at 2 to 5 constant targets (`trainerTargets`), against the trainer's steps at that target count, instead of a fight-style average.
