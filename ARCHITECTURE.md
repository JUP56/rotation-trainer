# Architecture

```
index.html                 page shell (fonts + one script tag)
src/
  main.ts                  boot: game/spec pickers, mounts the chosen trainer
  specs/
    registry.ts            the list of specs (id, game, title, template, mount)
    retail-template.html   page markup shared by every retail spec
    retail-arcane/spec.js     Arcane Mage: spells, priority rules, combat model, tab content
    retail-elemental/spec.js  Elemental Shaman: same shape
    forever-mage/          WoW Forever Arcane/Fire Mage (template + spec.js)
    forever-rogue/         WoW Forever Subtlety Rogue (template + spec.js)
  engine/
    retail.js              shared retail engine: fight sim, HUD, practice, tutor, map, tabs
    forever.js             shared Forever engine (the parts Mage and Rogue had in common)
  input/
    keybinds.ts            per-spec key bindings, saved in localStorage
  render/
    domFx.js               spell effects drawn with DOM + CSS (projectiles, bursts, novas, floating text)
    types.ts               FxRenderer: the calls any effects renderer must provide
  core/
    util.js                $, store, random helpers
    storage.ts             localStorage that never throws
    events.ts              typed event bus (state shown, answer given)
    icons.js               buff/aura icon builders
    stackTables.ts         phone layout for tables
  styles/                  base, practice HUD, tabs, Forever themes, Retail HUD
tests/
  golden.mjs, compare.mjs  before/after replay test (npm test)
  reference.html           the page as it should behave (today: the original single-file page)
```

## Layers

**Spec (data + rules).** A retail spec module is one function,
`defineX(V, E)`, that returns plain data and a few rule functions: `SP` (spells:
name, default key, colours), `RULE`/`decide` (the priority list), `simStep`
(what a cast does in the fight sim), `VARS`/`BOOL` (state the map and tutor can
show), the action bar layout (`BAR1`, `BAR2`), icons, and the tab content
(tutorial, rotation, talents, stats, sources). `V` is the variant (`'m'` M+,
`'r'` raid). `E` is the engine API (fight helpers, effects, current state).

**Engine (game loop + UI).** `engine/retail.js` does everything that used to
be copied per spec: the fight simulation loop, the HUD, practice sessions and
scoring, tutor mode, hints, the spell map and the reference tabs. It knows no
spell names; it only reads what the spec returns.

**Input.** `input/keybinds.ts` starts from each spell's default key and
applies the player's saved changes (`<ns>keys` in localStorage). The engine
asks it which action a key press means and shows its keys on the action bar.

**Render.** Spell effects go through four calls (`bolt`, `burst`, `nova`,
`floatText`, described by `FxRenderer` in `render/types.ts`). Today they're
DOM elements with CSS animations. A canvas renderer for richer spell animations
or a player avatar replaces `render/domFx.js` without touching specs.

**Events.** `core/events.ts` is a small typed bus. The engine emits `state`
(a new practice state is on screen) and `answer` (what was pressed versus what
the rotation wanted). New features such as a combat log, sounds or avatar
animations listen to it instead of being wired into the engine.

## Where planned features go

| Goal | Where |
|---|---|
| Keybind customization | `input/keybinds.ts` already stores per-spec bindings, including `SHIFT+1`-style combos. It needs a settings screen that calls `set()` and redraws the bar. |
| Better spell animations, player avatar | A canvas implementation of `FxRenderer`, listening to `bus` events. |
| More combat-like sim | `engine/retail.js` loop (`simNext`/`coreStep`) plus each spec's `simStep`. |
| Retail and Forever for everyone | Each spec has a `game` in `specs/registry.ts`. Forever trainers still have their own copies of the engine (see below). |
| Talent string import, level / known talents | The specs' `TAL` and spell data are where a parsed build or level filter plugs in. `decide` and the action bar should read "known spells" from one place rather than assuming the full build. |
| UI customization | Same pattern as keybinds: a per-spec settings object in localStorage (bar layout, icon size, scale), applied as CSS variables. |
| Game icons | Load icons by name from Blizzard's official Game Data API media endpoints at runtime, rather than bundling game files; `spIcon`/`AGL` in each spec are the single place icons are drawn. |

## Still to do

- **The Forever engine is thinner than the retail one.** `engine/forever.js` holds
  only the code Mage and Rogue had word-for-word in common. Their practice loops
  had drifted apart (different wording, small rule tweaks), so each spec still
  carries its own near-copy of several engine functions, and spec set-up steps
  run as `HOOKS` at fixed points. Fold those near-copies into the engine one at a
  time, with `npm test` after each. Longer term, moving Forever onto the retail
  engine would leave a single engine.
- **Most of the code is still JavaScript.** New layers are TypeScript. The
  ported engine and specs are `.js` and get typed bit by bit: start with the
  spec data shapes (`SP`, `VARS`, `TAL`).
