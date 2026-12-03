# Patch watch

Two scheduled checks tell us when a game or sim change might break a rotation.

- **Retail, weekly:** `node scripts/watch/simc-watch.mjs` compares SimulationCraft's `midnight` branch with the
  commit in `state.json` and lists commits that touched the action priority lists and profiles our three retail
  specs follow. If something changed: read the diff, run `SIMC=... node scripts/simc/audit.mjs` (spell numbers) and
  `npm run simc` (cast shares), fix the rules, then `node scripts/watch/simc-watch.mjs --update` to store the new baseline.
  A change that breaks a rotation jumps the queue.
- **Forever, monthly:** thott.bot's `changes` tool (game-file changes and hotfixes) for Mage, Paladin, Hunter, Druid and
  Rogue since `forever.checked` in `state.json`. The free tier allows about 25 lookups a month, so one call per class
  per month is the budget. Rotation-relevant means: ability or talent numbers (cost, cooldown, cast time, duration),
  new or removed talents, and Blizzard's dated balance notes. Compare with `src/specs/forever-*/spec.ts`, then update
  `forever.checked` and `forever.build`.

Dev-time only: nothing here ships in the page.
