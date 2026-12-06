# Forever Druid research (dev-time only)

Scripts behind `docs/forever-druid-research/README.md`. Same idea as `../mage-pilot/README.md` and `../rogue-research/README.md`; nothing here ships in the page or needs keys.

Setup: clone WoWSims Forever (MIT, commit `010d84c`) to `$WOWSIMS_DIR` (default `/tmp/wsf`), generate its protobuf Go files (`protoc` plus `protoc-gen-go`; `pip install grpcio-tools` gives a protoc, run it with `-I` pointing at grpc_tools' `_proto` folder), copy `../dump_actions.go.txt` to `sim/core/zz_dump_actions.go` and `../druid_exp_test.go.txt` to `sim/druid/zzexp/zz_exp_test.go` (a new directory: it imports both the Feral Cat and Balance packages). Go 1.27 is downloaded by the toolchain line in `go.mod`. Work files go to `$DRUID_WORK` (default `/tmp/dexp`).

- `lib.py`: talent order, ranks, rows and prerequisites read from the sim's own `ui/sim/talents/trees/druid.json`; parse/format, validity check, spell ids to names, the three presets, `run()` (4 parallel `go test` processes).
- `screen.py`: toggle all 52 talents on Cat, Hybrid and Balance. `table.py <out.md>` writes the talent table (hand-classified effect types from thott.bot's `talents:druid`).
- `census.py`: the six most-played builds rebuilt from thott.bot `builds:druid:feral` and `builds:druid:balance` (2026-12-05).
- `aplvariants.py`: doctored copies of the sim's lists (gate ignored or forced, the trainer page's fixed rule, the gated rules, Balance lines removed).
- `gates.py`: gate ablation, the list's constants, page rule and Balance line removals on presets and census. `gear.py`: cat vs hybrid gear.
- `spread.py <seed> [n]`: random valid builds (seeds 11 and 22). `nosa.py`: 40 Feral builds without Shredding Attacks (seed 33). `rule.py <seeds>`: scores the gated rules. `analyze.py <seeds>`, `docs_tables.py <dir>`: summaries and the doc tables.

Each experiment is one 180 s single-target fight, 4000 iterations, seed 101.
