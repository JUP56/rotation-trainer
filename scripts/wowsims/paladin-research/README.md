# Forever Paladin research (dev-time only)

Scripts behind `docs/forever-paladin-research/README.md`. Same setup as `../mage-pilot/README.md`; nothing here ships in the page or needs keys.

Setup: clone WoWSims Forever (MIT, commit `777b7d9`) to `$WOWSIMS_DIR` (default `/tmp/wsf`), generate its protobuf Go files (`protoc` plus `protoc-gen-go`; Go 1.27 is fetched by the `toolchain` line in `go.mod`), copy `../dump_actions.go.txt` to `sim/core/zz_dump_actions.go` and `zz_exp_test.go.txt` to `sim/paladin/retribution/zz_exp_test.go`. Work files go to `$PALADIN_WORK` (default `/tmp/pexp`). Tests need the `with_db` build tag.

- `lib.py`: talent order, ranks, rows and prerequisites read from the sim's `ui/sim/talents/trees/paladin.json`; parse/format, validity check, the three presets, spell-name table, `run()` (4 parallel `go test` processes).
- `screen.py`: toggle all 51 talents on the three setups; `table.py [out.md]` writes the per-talent table.
- `census.py`: the top-three Ret builds rebuilt from thott.bot `builds:paladin:retribution:60` (2026-12-05). `census_run.py`: census and preset builds against every setting, both weapons, both suites.
- `weapon.py`: weapon-speed sweep (seven 2H swords, 2.0 to 3.8 s). `ablate.py`: Unsealed Wrath held but ignored.
- `spread.py <seed> [n]`: random valid builds against settings and two weapons. `rule.py [seed ...]`: scores the family and seal rule. Seeds used: 11 (tuning), 22 (seen once), 33 (frozen holdout).
- `docs_tables.py`: writes `census.md` and `knobs.md`.
