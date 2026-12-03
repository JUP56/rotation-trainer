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
    retail-devourer/spec.js   Devourer Demon Hunter (Annihilator): same shape
    forever-mage/          WoW Forever Arcane/Fire Mage (template + spec.js)
    forever-rogue/         WoW Forever Subtlety Rogue (template + spec.js)
    forever-paladin/       WoW Forever Retribution Paladin (template + spec.js). Its sources give no talent ranks, so it exports an empty ORDER and the talent tab lists talents without ranks or a level slider
    forever-hunter/        WoW Forever Beast Mastery Hunter 31/20/0 (template + spec.js), with a real leveling order and a level slider
    forever-druid/         WoW Forever Feral Druid (Cat) 9/32/10 (template + spec.js), with a leveling order, a mana bar for Shifting Power and a "behind the target" condition
    forever-assassination/ WoW Forever Assassination Rogue 31/19/1 (template + spec.js), built on the Rogue spec: Mutilate, Shank, Cold Blood and Expose Armor, with a leveling order
  engine/
    retail.js              shared retail engine: fight sim, HUD, practice, tutor, map, tabs
    gcdTimer.ts            the practice timer settings (off, 1 s game speed, 2 s, 4 s), saved in localStorage
    forever.js             shared Forever engine (the parts the Forever specs have in common)
    tutor.ts               tutor mode's panel: groups routine checks, draws steps and the answer
  input/
    keybinds.ts            per-spec key bindings, saved in localStorage; key names ("Shift+1", bar label "s1")
    keybindMode.ts         Quick Keybind Mode (hover a button, press a key) and mouse-button/wheel casting
  render/
    domFx.js               spell effects drawn with DOM + CSS (projectiles, bursts, novas, floating text)
    types.ts               FxRenderer: the calls any effects renderer must provide
  core/
    gameIcons.ts           real spell icons drawn over the SVG ones
    util.js                $, store, random helpers
    storage.ts             localStorage that never throws
    events.ts              typed event bus (state shown, answer given)
    icons.js               buff/aura icon builders
    stackTables.ts         phone layout for tables
  styles/                  base, practice HUD, tabs, Forever themes, Retail HUD
scripts/
  fetch-icons.ts           looks up spell icons via Blizzard's Game Data API (see Game icons)
src/assets/icons/          the icon images the build inlines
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
applies the player's saved changes (`<ns>keys` in localStorage). Bindings
belong to bar buttons: an action with no button that shares a default key
with one (Prismatic Bolt on Arcane Blast's button) follows that button's key.
Keys are stored as `SHIFT+1`, `CTRL+Q`, `ALT+E`, `BUTTON4` or `MWHEELUP`; the
bar shows the game's short form (`s1`, `M4`, `MwU`). `input/keybindMode.ts`
adds the "Key bindings" button and Quick Keybind Mode (hover a button and
press a key, mouse button or wheel; clashes unbind the other button, with
Undo and Reset), and lets mouse-button and wheel bindings cast while the
pointer is on the practice screen. Both engines use it.

**Tutor.** A spec's `tutorSteps(state)` lists the checks in priority order
(`{area, q, a, mk, act, sh}`); `engine/tutor.ts` folds routine checks into a
"Quick checks" line (a step's `sh` is its short form, `null` keeps it on its
own line) and draws the panel: a guess prompt, one check per Enter, then the
answer with its button and key.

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
| Keybind customization | Done: Quick Keybind Mode in `input/keybindMode.ts`. |
| Better spell animations, player avatar | A canvas implementation of `FxRenderer`, listening to `bus` events. |
| More combat-like sim | `engine/retail.js` loop (`simNext`/`coreStep`) plus each spec's `simStep`. |
| Retail and Forever for everyone | Each spec has a `game` in `specs/registry.ts`. Forever trainers still have their own copies of the engine (see below). |
| Talent string import, level / known talents | The specs' `TAL` and spell data are where a parsed build or level filter plugs in. `decide` and the action bar should read "known spells" from one place rather than assuming the full build. |
| UI customization | Same pattern as keybinds: a per-spec settings object in localStorage (bar layout, icon size, scale), applied as CSS variables. |
| Game icons | Done: see **Game icons** below. |

## Game icons

Real spell icons come from Blizzard's official Game Data API (no game files).
`scripts/fetch-icons.ts` reads each `src/specs/<spec>/icons.json`, which maps a
name the page shows (action button, buff, debuff) to a spell, looks the spell up
in the spec's namespace (`static-us` for retail, `static-forever-us` for
Forever, falling back to retail for baseline spells the Forever data doesn't
list), and writes back the spell id, icon file id and public
render.worldofwarcraft.com URL. It also saves the 56 px images to
`src/assets/icons/`. The published page can't load images from other sites, so
the build turns each image into a `.gi-<file id>` CSS rule with the image
inlined (`vite.config.ts`), and `core/gameIcons.ts` draws an `<i class="gi">`
on top of the drawn SVG icon. The layer is transparent until its image paints,
so if an image is blocked the drawn icon shows, and a name with no icon keeps
the SVG.

Run it after adding a spell or buff (credentials in an untracked `.env.local`:
`BLIZZARD_CLIENT_ID`, `BLIZZARD_CLIENT_SECRET`):

```
NODE_USE_ENV_PROXY=1 node scripts/fetch-icons.ts   # add --refresh to redo every entry
```

Blizzard's spell search misses many spells, so pin `"id"` in icons.json when a
name isn't found or picks the wrong icon.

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
