# Mage Forever research pilot (dev-time only)

Scripts behind `docs/forever-mage-pilot/README.md`. Nothing here ships in the page and none of it needs keys.

Setup: clone WoWSims Forever (MIT) to `$WOWSIMS_DIR` (default `/tmp/wsf`), generate its protobuf Go files
(`protoc` plus `protoc-gen-go`, see its `docs/installation.md`), copy `../dump_actions.go.txt` to
`sim/core/zz_dump_actions.go` and `../mage_exp_test.go.txt` to `sim/mage/zz_exp_test.go`. Work files go to
`$PILOT_WORK` (default `/tmp/exp`).

- `lib.py`: the 53 Mage talents in the sim's order (tier and max rank), talent string parse/format, a tier/prerequisite validity check, `run()` that drives the Go harness.
- `screen.py`, `screen2.py`: toggle every talent on the Arcane, Arcane-Fire, Fire, Frost and Frostfire builds, four or five preset rotations each.
- `run3.py`: 64-combination factorial over Arcane Blast, Missile Barrage, Pyroblast with Heating Up, Improved Fire Blast, Arcane Meditation, Arcane Wrath.
- `builds.py`, `run2.py`: 43 builds (census, presets, random) against five preset rotations. `run4.py <seed>`: fresh random builds for a holdout.
- `sel.py`: the rotation-picking rule and its regret against the best preset rotation. `table.py`: the per-talent table.

Run as `python3 screen.py`, then `python3 table.py`. Each experiment is one 180 s single-target fight, 4000 iterations, seed 101, the sim's pre-raid gear and default buffs.

Notes: every build-spread and holdout run (`run2.py`, `run4.py`, `run3.py`, `screen2.py`) uses the Arcane `preraid` gear set; `screen.py` uses `preraidFire` for its Fire base. Holdouts: `python3 run4.py 99` (used a little while tuning the rule) and `python3 run4.py 123` (frozen first; never seen before the rule was final), then `python3 sel.py`.
