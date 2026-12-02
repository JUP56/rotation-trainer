# Working on this repo

- `npm test` must pass before every commit. It builds `dist/index.html` and
  replays all six specs against `tests/baseline.json`. A refactor must not change
  the baseline. A feature that changes what the page shows regenerates it on
  purpose (`node tests/golden.mjs dist/index.html tests/baseline.json`), and the
  commit message says why.
- Keep it a lightweight static webpage: one built HTML file, no server, no game
  engine, few and small runtime dependencies (the owner's standing preference).
- Spec-specific data and rules go in `src/specs/<spec>/`, shared behavior in
  `src/engine/`. Don't copy engine code into a spec.
- New modules are TypeScript. See ARCHITECTURE.md for the layers.
