# Forever Hunter research (dev-time only)

Scripts behind `docs/forever-hunter-research/README.md`. Same setup as `../mage-pilot/README.md` and `../rogue-research/README.md`; nothing here ships in the page or needs keys.

Setup: clone WoWSims Forever (MIT, commit `777b7d9`) to `$WOWSIMS_DIR` (default `/tmp/wsf`), generate its protobuf Go files (`protoc` plus `protoc-gen-go`; with the Ubuntu protoc add `--go_opt=Mgoogle/protobuf/descriptor.proto=google.golang.org/protobuf/types/descriptorpb`, see the sim's `makefile`), copy `../hunter_exp_test.go.txt` to `sim/hunter/zz_exp_test.go`. Work files go to `$HUNTER_WORK` (default `/tmp/hexp`). The Hunter lists are `.apl.siml` files, which the sim's `GetAplRotation` reads.

- `lib.py`: 50 talents in the sim's order, parse/format, validity, the five presets (talents, APL, gear, pet, start distance), `run()` (4 parallel `go test` processes).
- `census.py`: nine most-played builds rebuilt from thott.bot `builds:hunter:<spec>` (2026-12-05).
- `matrix.py`: every preset and census build x 7 APLs x 3 gear sets (294 sims). `screen.py`: toggle all 50 talents on the five presets (255 sims). `table.py`: writes `talent-table.md`.
- `knobs.py`: flip each rotation switch on every preset and census build. `docs_tables.py`: writes `census.md` and `knobs.md`.
- `spread.py <seed> [n]`: n random valid builds x 7 APLs x 3 gear sets. `rule.py`: scores the APL-picking rule (`pick`) against the best of the seven. Seeds: 11 (tuning), 22 (frozen holdout, scored once after the rule was fixed).

Each experiment is one 180 s single-target fight, 4000 iterations (3000 for the spread), seed 101, sim default buffs, Orc, Engineering and Blacksmithing, reaction time 150 to 350 ms, Cat pet (Raptor in the sim's melee build, not used here).
