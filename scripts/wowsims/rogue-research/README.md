# Forever Rogue research (dev-time only)

Scripts behind `docs/forever-rogue-research/README.md`. Same setup as `../mage-pilot/README.md`; nothing here ships in the page or needs keys.

Setup: clone WoWSims Forever (MIT, commit `010d84c`) to `$WOWSIMS_DIR` (default `/tmp/wsf`), generate its protobuf Go files (`protoc` plus `protoc-gen-go`), copy `../dump_actions.go.txt` to `sim/core/zz_dump_actions.go` and `../rogue_exp_test.go.txt` to `sim/rogue/zz_exp_test.go`. Work files go to `$ROGUE_WORK` (default `/tmp/rexp`). Go 1.27 is downloaded by the toolchain line in `go.mod`.

- `lib.py`: talent order, ranks, rows and prerequisites read from the sim's own `ui/sim/talents/trees/rogue.json`; parse/format, validity check, the six presets, `run()` (splits experiments across 3 parallel `go test` processes).
- `screen.py`: toggle all 54 talents on the six presets. `table.py` then writes `docs/forever-rogue-research/talent-table.md`.
- `knobs.py`: APL settings, gear sets and per-gate ablation on presets and census builds. `docs_tables.py` writes `census.md` and `knobs.md`.
- `census.py`: the nine most-played builds rebuilt from thott.bot `builds:rogue:<spec>` (2026-12-05).
- `spread.py <seed> [n]`: random valid builds against the gear x settings matrix. `rule.py`: scores a builder rule (see the report). Seeds used: 11 (tuning), 22 (frozen holdout).
