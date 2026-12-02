# Working on this repo

- `npm test` must pass before every commit. It builds `dist/index.html`, replays
  all six specs on it and on `tests/reference.html`, and compares every screen.
  A refactor must match exactly. A feature that changes what the page shows
  updates `tests/reference.html` (copy of the new build) in the same commit, and
  the commit message says why.
- Keep it a lightweight static webpage: one built HTML file, no server, no game
  engine, few and small runtime dependencies (the owner's standing preference).
- Spec-specific data and rules go in `src/specs/<spec>/`, shared behavior in
  `src/engine/`. Don't copy engine code into a spec.
- New modules are TypeScript. See ARCHITECTURE.md for the layers.
