# Learn page content

The text for the future Learn page lives as plain data, one file per spec, so the page can show it as a card line,
a hover tooltip or a pop-out window without any wording living in the renderer.

- `src/engine/learnTypes.ts`: the shape (`LearnContent`) and the length limits the test enforces.
- `src/engine/learnGlossary.ts`: words every new player meets (GCD, proc, cooldown...), shared by all specs.
- `src/specs/<spec>/learn.ts`: one `learn` export per spec. Plain text only, no HTML.
- `tests/learn.test.ts`: runs in `npm test`. Checks lengths, unique names, `interactions` and `key` references, no markup, that
  every source link already appears in the repo, and (retail) that every `needs` talent exists in the spec's `talents.json`.

The registry passes each spec's `learn` to the trainer and `src/engine/learnPage.ts` draws it (ROADMAP phase 5). It renders: `pitch` and `basics` first, then `spells` and `auras` (short line, `more` on hover),
`interactions`, the `rotation` blocks, and `whys` behind a "Why it works" pop-out.

## Layers of detail (avoiding overload)

1. `pitch` + `basics`: what the spec is, in four lines.
2. `short` on every spell, aura and resource: one line. `more`: hover or pop-out.
3. `rotation.blocks`: "when / press / why" steps, read from the top.
4. `whys`: the reasoning from the old Min-Max Theory tab, one paragraph each.

## Where the facts come from

- Retail (Arcane, Elemental, Devourer): SimulationCraft action lists on the `midnight` branch (rotation order and conditions),
  the spec files' own checked numbers, and the guides named in each spec's `sources`. `npm run simc` keeps the trainer's rules
  matched to SimC; the Learn text follows the same rules.
- Forever (Mage, Paladin, Hunter, Druid, Subtlety Rogue, Assassination Rogue): SimC does not support Forever. Text follows the
  trainer's rules and the Forever guides; `docs/audit-2026-12-03.md` lists what is checked against thott.bot's game files.

## Marking how sure a line is

`basis` on an entry says how well backed it is. Left out: straight from SimC or the game files. `unchecked`: from a guide,
not yet confirmed against game files or a sim (Forever's unchecked list is in the audit doc). `assumed`: the trainer's own rule or
number. The page should show `assumed` as "the trainer's guess".

## Talents

`needs` lists the talents a line depends on. Retail names are validated against the embedded tree, so when talent import
(phase 3) drives the Learn page, lines whose `needs` are not all taken can be hidden or greyed out. Each spec's `talentAssumption`
says which build the text assumes. Forever names are as in game and are not validated: Forever's hybrid trees cannot be imported yet.

## Adding or changing a spec

A new spec folder needs a `learn.ts` (the test fails without it). Keep the order of every `rotation` list in step with the spec's
`decide()`, and update this text in the same change as a rotation fix.

## How the page shows it

Five panels, one visible at a time: **Start here** (`pitch`, `basics`, `resources`), **Spells** (grouped by role), **Procs and buffs** (`auras`, then `interactions`), **Rotation** (`rotation`) and **Why it works** (`whys`), plus **Keys**. `short` is the row text; `more`, the `where` note, a talent warning and the `basis` note show in a hover or tap pop-out. Glossary words (shared and each spec's `terms`) get the same pop-out on their first use in a panel, and "Words you'll see" lists them all. Retail lines whose `needs` talents are missing from the imported build are greyed and say "not in your build"; `basis: 'assumed'` shows a small "guess" tag. `tests/learn-page.mjs` checks the page for every spec.

Not done here: the friend test round.
