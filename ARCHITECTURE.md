# Architecture

```
index.html                 page shell (fonts + one script tag)
src/
  main.ts                  boot: game/spec pickers, mounts the chosen trainer
  specs/
    registry.ts            the list of specs (id, game, title, pack folder, mount); each spec folder ships in its class's compressed pack (see Page size)
    retail-template.html   page markup shared by every retail spec
    forever-template.html  page markup shared by every Forever spec, with <!--@name--> slots for the per-spec text
    <spec>/learn.ts        per-spec Learn page text (plain data; the registry passes it to the trainer, `engine/learnPage.ts` draws it; checked by tests/learn.test.ts)
    retail-arcane/spec.ts     Arcane Mage: spells, priority rules, combat model, tab content
    retail-elemental/spec.ts  Elemental Shaman: same shape
    retail-devourer/spec.ts   Devourer Demon Hunter (Annihilator): same shape
    retail-demonology/spec.ts Demonology Warlock (Diabolist): same shape. Models shards, Demonic Core, Wild Imps (a list of remaining lifetimes), Dreadstalkers, Demonic Tyrant, Dominion of Argus and the Diabolic Ritual cycle (Overlord, Mother of Chaos, Pit Lord); Shadow Bolt and Hand of Gul'dan change shape (Infernal Bolt, Ruination) like Devourer's Consume. `CORE_IMP` is calibrated against SimC
    forever-mage/          WoW Forever Arcane/Fire Mage (content.html + spec.ts)
    forever-frost/         WoW Forever Frost Mage 18/0/33 (content.html + spec.ts + learn.ts): Frostbolt, Winter's Chill stacks spent by Cone of Cold, Ice Lance on Fingers of Frost, Ice Barrier. Rules are WoWSims' Frost list as checked in docs/forever-mage-frost/README.md; other common Frost builds share the rotation
    forever-rogue/         WoW Forever Subtlety Rogue (content.html + spec.ts)
    forever-paladin/       WoW Forever Retribution Paladin 12/8/31 (content.html + spec.ts + learn.ts). Its trees are the game's 51 talents with real ranks (the sim's Unsealed Wrath preset), so talent import works, but no source gives a leveling order: it exports an empty ORDER and the Build tab has no level slider. The priority list follows WoWSims' default list (Judgement, Hammer of Wrath, Holy Strike, then the seal swap, Consecration, Exorcism); main-hand speed comes from the weapon card (notes only so far: the Seal of Fury twist and the Righteousness-below-2.9 s rule are not modelled)
    forever-hunter/        WoW Forever Beast Mastery Hunter 31/20/0 (content.html + spec.ts), with a real leveling order and a level slider. Follows the weapon card: a two-hander weaves (walk in once an Auto Shot has fired since the last swing, Raptor Strike, walk out, Multi-Shot instead of Aimed Shot; WoWSims `default` list, docs/forever-hunter-research/), anything else stands still (the `turret_hawk` list)
    forever-survival/      WoW Forever Survival Hunter 0/20/31 (content.html + spec.ts + learn.ts), built on the Hunter spec's weapon card and weave state. Adds Strider Kick (8 s, shares Multi-Shot's cooldown) and Mongoose Bite (Expose Prey's 10 s window). `STY()` picks the list from the weapons and the talents in force (re-read when a build is imported): `weave` (WoWSims `default`, a two-hander), `nweave` (`normal_weave`: two one-handers with Strider Kick and Expose Prey), `melee` (the same plus Summon Hawk: shoot only on the way in, then stay). Rules: docs/forever-hunter-research/rule.json
    forever-marksmanship/  WoW Forever Marksmanship Hunter 5/41/5 (content.html + spec.ts + learn.ts), no pet (Lone Wolf). Stands still and follows WoWSims' `turret` list: Hunter's Mark, Serpent Sting, Arcane Shot (4.5 s), Aimed Shot, Sniper Shot as the filler; Multi-Shot first from two targets, Volley from five. Own leveling order, checked in docs/forever-marksmanship-research/
    forever-druid/         WoW Forever Feral Druid (Cat) 9/32/10 (content.html + spec.ts), with a leveling order, a mana bar for Shifting Power and a "behind the target" condition
    forever-assassination/ WoW Forever Assassination Rogue 31/19/1 (content.html + spec.ts), built on the Rogue spec: Mutilate, Shank, Cold Blood and Expose Armor, with a leveling order
  engine/
    learnTypes.ts, learnGlossary.ts  shape of the Learn page text and the shared glossary (see docs/learn-content.md)
    learnPage.ts           the Learn page: Start here, Spells, Procs and buffs, Rotation, Why it works and Keys panels, hover/tap pop-outs, glossary words, lines greyed for talents the imported build lacks
    foreverTalentPanel.ts  the Forever Build tab's "Your talents" card: paste a string or planner link, see how it differs from the trainer's build, keep it
    weaponPanel.ts         the Build tab's "Your weapons" card (main/off hand type, main-hand speed), mounted by tabs-forever.ts for specs that export `WEAPONS`; saving reloads the page like a talent import
    talentPanel.ts         the Build tab's "Your talents" card: paste a string or pick a popular build, set a level, preview, apply (saves and reloads)
    trainer.ts             the one engine every spec runs on: fight sim, HUD, practice, tutor, hints, map, results
    feedbackPanel.ts       the Feedback pop-out (footer link and settings gear): form, exact preview, Copy code / Post to Jeff / Save as file. Nothing is sent until a button is pressed
    reviewPanel.ts         the Review pop-out: My runs (run review), Friends (leaderboard, artifact database via `claude.use('db')`, null anywhere else), Example opener. Wraps what the template already puts in #window-v
    tabs-retail.ts         retail reference tabs left beside Learn (header, Review window, talent build, sources)
    tabs-forever.ts        Forever reference tabs left beside Learn (Review window, talent build, spells by level, sources)
    types.ts               shared shapes: Fight, FightState, Mob, Spell, SpecModule
    template.ts            fills a shared page template's <!--@name--> slots with one spec's content.html
    simMode.ts             Practice (training dummy, default) vs Combat sim: the saved choice, per-mode storage prefix, `quiet()` for zeroing event rates
    gcdTimer.ts            the practice timer settings (off, 1 s game speed, 2 s, 4 s), saved in localStorage
    tutor.ts               tutor mode's panel: groups routine checks, draws steps and the answer
  input/
    keybinds.ts            per-spec key bindings, saved in localStorage; key names ("Shift+1", bar label "s1")
    keybindMode.ts         Quick Keybind Mode (hover a button, press a key) and mouse-button/wheel casting
  render/
    enemyArt.ts            original stylized SVG enemy art per type (dummy, boss, caster add, pack mob, council); `enemyArt(mob)` picks one
    domFx.ts               the spell-effect calls specs use (bolt, burst, nova, zap, beam, drop, patch, pull, power, floatText); DOM + CSS shapes, and the fallback when there's no canvas
    particles.ts           small canvas particle layer over the HUD (#fct): glow sprites, sparks, smoke, rings, lightning; runs only while something is on screen, with its own random numbers
    spells.ts              what each effect looks like on that canvas: projectile styles by bolt() class, impact presets by burst() class, lightning, beams, meteors, ground effects, souls, cooldown bursts
    types.ts               FxRenderer: the calls any effects renderer must provide
  core/
    talents.ts             retail talent strings: decode, hero-tree pick, level trim, `TalentSet.has(name)` (no imports, no network)
    foreverTalents.ts      WoW Forever talent strings (digit-per-talent, one group per tree): parse, validate, saved build, and the queries rotation rules use (`rank`, `has`, `points`, `matches`)
    weapons.ts             the weapons a Forever player holds (type per hand, main-hand speed), saved per spec in localStorage `weapons.<spec>`; helpers `bothDaggers`, `mainDagger`, `twoHanded`, `dualWield`. Separate from the talent build; runs in plain node (tests/weapons.test.ts)
    talentBuild.ts         the saved build per spec (localStorage `talents.<spec>`) and what a spec module gets from it
    gameIcons.ts           real spell icons drawn over the SVG ones; `registerIcons` adds the picked spec's `.gi-<id>` rules at run time
    specPack.ts            unpacks the picked spec's class pack: code, icons (see Page size)
    util.ts                $, store, random helpers
    storage.ts             localStorage that never throws
    history.ts             saved progress: one record per session (summary, per-category scores, folded mistakes, cast timeline vs the rotation's pick), per spec and mode, capped; summarize() for trends and top mistakes; JSON export/import. Local only
    feedback.ts            feedback bundle: category, note, nickname, coarse context, optional saved progress; `RT1:` text code (deflate + base64url + checksum), validation that treats input as untrusted. Runs in plain node; tests/feedback.test.ts
    leaderboard.ts         friends leaderboard, pure part: the shared totals (`statOf`), ranking, the opt-in flag. Runs in plain node; tests/leaderboard.test.ts
    events.ts              typed event bus (state shown, answer given)
    icons.ts               buff/aura icon builders
    stackTables.ts         phone layout for tables
  styles/                  base, practice HUD, tabs, Forever themes, Retail HUD
scripts/
  talents/build.mjs        writes each retail spec's talents.json (the class's full node list) from SimulationCraft's trait data
  fetch-icons.ts           looks up spell icons via Blizzard's Game Data API (see Game icons)
src/assets/icons/          the icon images the build stores inside the class packs
tests/
  golden.mjs, compare.mjs  before/after replay test (npm test)
  reference.html           the page as it should behave (today: the original single-file page)
.github/workflows/test.yml CI: runs `npm run typecheck` and `npm test` on every pull request and push to main
```

## Layers

**Spec (data + rules).** A spec module is one function,
`defineX(V, E)`, that returns plain data and a few rule functions: `SP` (spells:
name, default key, colours), `RULE`/`decide` (the priority list), `simStep`
(what a cast does in the fight sim), `VARS`/`BOOL` (state the map and tutor can
show), the action bar layout (`BAR1`, `BAR2`), icons, and the tab content
(Learn text lives in `learn.ts`; the tab content is the window, talents and sources). `V` is the variant (`'m'` M+,
`'r'` raid; Forever specs get `''`). `E` is the engine API (fight helpers,
effects, current state). Forever specs bring their own fight model and HUD
pieces (`renderRes`, debuff list `DEB`, cooldown keys `CDK`) and set the
options that differ from retail's defaults, such as `NOGCD`, `GCD_MS`,
`SPELL` ('ability' or 'spell'), `ERR`/`errOf`, `MAPSTEP` and `RESCLS` (the resource bar's colour class).

**Engine (game loop + UI).** `engine/trainer.ts` (`trainer(V, defineSpec, game)`)
does everything that used to be copied per spec, for both games: the fight
simulation loop, the HUD, practice sessions and scoring, tutor mode, hints, the
spell map and results. It knows no spell names; it only reads what the spec
returns. Every spec gets the same HUD: unit frames (`CLS`), proc overlays (the
spec calls `E.renderSAO` from its `renderRes`), game-style tooltips (`SPELLS`,
or its spellbook rows), combat text and the DPS meter (`PRESSDMG`, damage per
press in K), sound and click-to-target (`NOPICK` turns that off). The one
difference is the fight model: retail specs use the engine's fight framework
(`baseFight`/`coreStep`), Forever specs bring their own `newFight` (`OWN` in the
engine). The reference tabs live in `tabs-retail.ts` and `tabs-forever.ts`.

**Page markup.** Retail specs share `retail-template.html` and fill it from
their spec data. Forever specs share `forever-template.html`; the text that
differs per spec (titles, labels, the window and talent text) sits in
`forever-<spec>/content.html` under the same `<!--@name-->` markers.

**Input.** `input/keybinds.ts` starts from each spell's default key and
applies the player's saved changes (`<ns>keys` in localStorage). Bindings
belong to bar buttons: an action with no button that shares a default key
with one (Prismatic Bolt on Arcane Blast's button) follows that button's key.
Keys are stored as `SHIFT+1`, `CTRL+Q`, `ALT+E`, `BUTTON4` or `MWHEELUP`; the
bar shows the game's short form (`s1`, `M4`, `MwU`). `input/keybindMode.ts`
adds the "Key bindings" button and Quick Keybind Mode (hover a button and
press a key, mouse button or wheel; clashes unbind the other button, with
Undo and Reset), and lets mouse-button and wheel bindings cast while the
pointer is on the practice screen. The engine uses it for every spec.

**Tutor.** A spec's `tutorSteps(state)` lists the checks in priority order
(`{area, q, a, mk, act, sh}`); `engine/tutor.ts` folds routine checks into a
"Quick checks" line (a step's `sh` is its short form, `null` keeps it on its
own line) and draws the panel: a guess prompt, one check per Enter, then the
answer with its button and key.

**Render.** Spell effects go through the calls in `render/domFx.ts` (described by `FxRenderer`
in `render/types.ts`): `bolt` (projectile), `burst` (impact on a nameplate), `nova` (ring from the
player), `zap` (lightning, chains), `beam` (held beam), `drop` (meteor or hammer from above), `patch`
(lingering ground effect), `pull` (souls drawn to the player), `power` (cooldown burst around the
player) and `floatText`. A spec's `spellFx(action)` picks them per spell. Projectiles and particles are
drawn on one canvas (`render/particles.ts`) with looks in `render/spells.ts`, keyed by the class names
specs pass (`'fireball'`, `'b-holy sm'`): a new spell usually only needs a new entry there. Shaped
impacts (rogue slashes, runes) stay CSS. With reduced motion nothing plays; without a canvas the old
DOM projectiles are used. The canvas uses its own random numbers, because the replay test seeds
`Math.random` and effects must not change the fight. `vite build --mode fxdebug` adds a
`window.__fx.spellFx(action)` hook for checking effects frame by frame; the real build drops it.

**Events.** `core/events.ts` is a small typed bus. The engine emits `state`
(a new practice state is on screen) and `answer` (what was pressed versus what
the rotation wanted). New features such as a combat log, sounds or avatar
animations listen to it instead of being wired into the engine.

**Pages and pop-outs.** There are three tabs: Learn, Practice and Talent build. The spell map ("Hint" button), the example
opener window ("Review"), Sources (footer link) and, for Forever, spells by level (a link on Learn's Spells panel) are
`section.popout` blocks that open over the page you were on: `route()` in `trainer.ts` keeps the base tab and adds the pop-out
(hash `#map`, `#window`, `#sources`, `#spells`); Escape, the × or the backdrop closes it. Opening Hint before answering counts
as a hint in the score. Practice has no "Give me a hint" button or H key: Tutor mode is the one guided path (see ROADMAP).
The settings gear holds the Practice / Combat sim switch, the GCD timer and auto-advance; proc glows are always on.

**Practice and Combat sim.** `engine/simMode.ts` holds the saved mode (`simMode` in localStorage, shared by
every spec). The gear next to the Drill/Tutor toggle switches it and reloads the page, so each mode starts
clean. In Practice the engine hands specs zeroed event rates through `E.ev(rates)`: retail's `coreStep` and
every Forever fight model read their rates through it, so nothing moves, hits or casts, and the state the
page shows is forced to have those flags off. A new spec must pass its event rates through `E.ev` to
get the training dummy. Practice keeps its session, best streak and saved fight under `<ns>p.sess`, `<ns>p.life`
and `<ns>p.fight`; Combat sim keeps the original keys, so history from before the switch lives there.
`tests/modes.mjs` checks both modes on every spec.

**Saved progress.** `core/history.ts` keeps one record per session under `hist.v1.<spec>.<mode>` (Practice and
Combat sim apart). The engine writes it when a session finishes (`showResults`) or is restarted after at least
five answers (`saveRun` in `trainer.ts`). At most 200 records are kept and only the newest 20 keep their
timeline, so storage stays small; full storage drops timelines first. Records hold no free text and no player
identity, so the run review (timeline, top mistakes) and an opt-in leaderboard can read them later;
`summarize()` gives the accuracy trend and most repeated mistakes, `exportRecords`/`importRecords` move them
between devices. Nothing is sent anywhere. `tests/history.test.ts` covers it; the replay test ignores `hist.*`
keys because the reference page never wrote them.

**Feedback.** The Feedback pop-out (`#feedback`) builds one bundle (`core/feedback.ts`) and offers three routes that all carry the same
`RT1:` code, so one importer can read them all: copy the code (Discord; a note-only code is kept under 1,500 characters, the
note is cut to fit and the UI says so), post to Jeff when the page has the artifact database, or save as a file. Saved progress is
attached only if the player ticks the box (off by default), newest sessions first, with no free text. The preview shows exactly
what the code holds. The post route writes `feedback/<account id>` as `{ v: 1, items: [{ t, code }] }`, newest 10 notes. The
board import is a later thread. Reading codes: `npm run feedback` (scripts/feedback/read.ts, outside the page; see docs/leaderboard.md).

## Where planned features go

| Goal | Where |
|---|---|
| Keybind customization | Done: Quick Keybind Mode in `input/keybindMode.ts`. |
| Better spell animations, player avatar | Spell animations: done (`render/particles.ts`, `render/spells.ts`). An avatar can draw on the same canvas and listen to `bus` events. |
| More combat-like sim | `engine/trainer.ts` loop (`simNext`/`coreStep`) plus each spec's `simStep`. |
| Retail and Forever for everyone | Each spec has a `game` in `specs/registry.ts`; both games run on `engine/trainer.ts`. |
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
render.worldofwarcraft.com URL. It also saves each image to `src/assets/icons/`
as a 56 px WebP (quality 85): the largest size the page draws an icon, at about
60% of the original JPEG's bytes. The published page can't load images from other sites, so
the build stores each image inside its class's compressed pack (see Page size;
not in the stylesheet, because the artifact host refuses to share a file that
embeds hundreds of data: URIs). When a spec is picked, `core/gameIcons.ts` adds
a `.gi-<file id>` rule per image through the CSS object model, and draws an
`<i class="gi">` on top of the drawn SVG icon. The layer is transparent until its image paints,
so if an image is blocked the drawn icon shows, and a name with no icon keeps
the SVG.

Run it after adding a spell or buff (credentials in an untracked `.env.local`:
`BLIZZARD_CLIENT_ID`, `BLIZZARD_CLIENT_SECRET`):

```
NODE_USE_ENV_PROXY=1 node scripts/fetch-icons.ts   # add --refresh to redo every entry
```

Blizzard's spell search misses many spells, so pin `"id"` in icons.json when a
name isn't found or picks the wrong icon. When Blizzard's media API has no icon
for a spell at all (it shares an icon with another spell or item), pin the icon
file itself: `{ "file": <id>, "url": ".../icons/56/<id>.jpg", "pinned": true }`.
Get the icon name from Wowhead's Quick Facts and its file id from wago.tools
(ManifestInterfaceData). Pinned entries need no credentials and survive `--refresh`.

The same script runs in GitHub Actions: Actions > **fetch icons** > Run workflow
(`.github/workflows/fetch-icons.yml`). It reads the repository secrets
`BLIZZARD_CLIENT_ID` and `BLIZZARD_CLIENT_SECRET`, runs the tests and opens a pull
request with the new images.

## Page size

Everything ships in one file, so `npm test` checks its size first
(`tests/size.mjs`). Going over a budget fails the test; raising it is a
deliberate change with a reason in the commit message. The page is a shell
(engine, styles, fonts, the LZMA decoder: `SHELL_BUDGET`) plus one blob per
class group (`SPEC_BUDGET` per spec), with `BUDGET` capping the total. What
keeps the page small:

- **Fonts** (`src/styles/fonts.css`, Cinzel and IBM Plex Sans) are cut down at
  build time to the characters the page uses: printable ASCII plus every
  character written anywhere in `src` (`subsetFonts` in `vite.config.ts`). A
  new symbol in page text is picked up on the next build.
- **Icons** are 56 px WebP (see Game icons), stored once per class group.
- **Forever page markup** is shared (`forever-template.html`), with only the
  text per spec.
- **Class packs.** Each `src/specs/<folder>` with a `spec.ts` (its spec.ts,
  learn.ts, content.html and the JSON they import) is built on its own as a
  CommonJS module (`specPacks` in `vite.config.ts`). `src/specs/groups.json` maps
  each folder to a group: currently one per game, `retail` and `forever`. Class
  groups (`retail-mage`, ...) also work; the two games never mix. The modules of a group, plus the icon images they use
  (each image once), are laid out as one blob (a header with offsets, then the
  bytes) and compressed solid with LZMA, because specs of one class share much
  of their code and text (and so do the specs of one game). `core/specPack.ts` unpacks only the picked spec's
  group (the `lzma1` decoder, about 14 kB, MIT/Apache), registers its icons,
  then runs its module with `new Function`, all synchronously, so the page
  starts exactly as before. Anything a spec imports from outside its folder
  (`core/util`, `core/gameIcons`, `core/talentBuild`, `render/domFx`) is left
  out of the pack and handed over from the page's own copy, so there is one
  instance of each. A new spec needs its folder, a line in `groups.json` and a
  line in `registry.ts`. The dev server skips packing. The build writes
  `dist/spec-packs.json` (sizes per pack and group) for `tests/size.mjs`, and
  `tests/icons-page.mjs` checks that every spec's icons decode and the first
  screen shows quickly on a 4x slower CPU.
- **Hosted build (Cloudflare).** `npm run build` makes two outputs: `dist/index.html`, the single file (everything above, what
  tests replay and what the artifact link serves), and `dist-host/`, the same page with each group blob written as
  `packs/<group>.<hash>.bin` (raw LZMA, hash in the name so caches never go stale) instead of stored in the page
  (`--mode host` in `specPacks`). `main.ts` calls `preloadPack` (core/specPack.ts) to download the picked spec's group file,
  then starts the spec as before, so `loadPack` stays synchronous; the single-file build has nothing to download and starts
  at once. A visitor downloads the page (about 358 kB) plus one group file (Forever 187 kB, retail 162 kB). Smaller groups
  (e.g. one per class, in `groups.json`) cost a little compression but make a visit lighter. `tests/host-page.mjs` serves
  `dist-host/`, starts every spec, checks it asks for only its own group file, loads nothing from elsewhere, and keeps a visit
  under its budget. `wrangler.jsonc` publishes `dist-host/`; see docs/cloudflare.md.
- **Grouping is a knob.** Compression only finds repeats inside a group, so
  fewer, larger groups are smaller but unpack more at startup. Measured on
  2026-12-04, before icons: separate packs 218 kB, per class about 203 kB (only
  the two Rogue specs share a class), per game (retail, Forever) 154 kB, all in
  one 148 kB. Jeff chose per game: page 799 kB, and unpacking the biggest group
  (Forever, about 590 kB) takes about 45 ms in Node. If a group ever unpacks too
  slowly (`tests/icons-page.mjs` times startup on a 4x slower CPU), split it by
  class in `groups.json`.
- Fonts stay in the stylesheet (already compressed). Icons are WebP, so their
  bytes don't shrink further, only get stored once.

If the page ever outgrows this, the reserve plan is one page per game version.

## Still to do

- **Forever still has its own HUD look.** The engine keeps Forever's action
  buttons, nameplates and resource bars next to retail's (`slotF`, `renderPlatesF`,
  `paintBarsF`), and Forever has no proc overlays, combat text, DPS meter or
  sound. Giving Forever the retail look means dropping the `F` versions.
- **The ported code is only loosely typed.** Everything is TypeScript, but the
  engine (`trainer.ts`, `tabs-*.ts`), the specs, `registry.ts` and `main.ts` are
  checked by `tsconfig.ported.json`, which allows implicit `any` and skips null
  checks; every other module is checked strictly by `tsconfig.json`
  (`npm run typecheck` runs both). Shared shapes live in `engine/types.ts`
  (`Fight`, `FightState`, `Mob`, `Spell`, `SpecModule`, ...) and are open on
  purpose. To tighten a file: give its functions real parameter types, narrow the
  open shapes it uses, then move it out of the ported list in `tsconfig.json`.

## Talents

A talent string lists every node of the class's whole tree in node-id order (all specs, not
just yours), so each retail spec folder carries `talents.json`: the full node list, with names
only for the spec's own nodes. `scripts/talents/build.mjs` writes it from SimulationCraft's
`trait_data.inc` (dev-time only). SimC lacks a few nodes Blizzard's tree has; `MISSING` in that
script lists the placeholders (found by decoding a real string against Talent Anvil). Each spec
also has `builds.json`, a snapshot of popular builds taken from Talent Anvil.

`tests/talents.test.ts` decodes the popular builds and compares them with Talent Anvil's own
decode; run it after every rebuild of the data (a new patch can move nodes).

A spec module calls `loadTalents(...)` (core/talentBuild.ts) and gets a `TalentSet`. With no saved
build, `has()` is true for everything and the page behaves exactly as before. With a build, the
spec gates its spells in a `GATES` table (spell key -> talents needed): the action bar drops
spells the build lacks, cooldowns of missing spells never come back, random practice states and
the tutor skip them, and the priority list falls back (Earth Shock for Elemental Blast, Consume
when Void Ray is missing, and so on). Hero-tree procs are gated by talent name (Arcane Soul needs
Memory of Al'ar, Voidfall needs Voidfall); a hero tree the spec doesn't model gets a warning.

Level: `pointsAt(level)` is an approximation of Blizzard's schedule (class and spec points every
other level from 10, hero points one a level from 71, ten extra points over 81 to 90). A level
build keeps the imported build's bought nodes in row order until each tree's points run out.

### Forever talent builds

Forever's hybrid trees use the Classic-style string the sim presets and the planners share (talentsforever.com
links end in it; Guild Order, Icy Veins and the in-game addon strings were not documented, so they are not read yet):
one group per tree in the spec's tree order, one digit per talent cell in reading order, trailing zeros trimmed,
groups joined by `-` (`250205203100311531-35-03303`). `core/foreverTalents.ts` reads that string, or a planner link
whose last path part is one, against the spec's `TREES` (so it needs each talent's max rank: Paladin has none yet and
shows no import card). A third group's extra suffix (`-12` on talentsforever links) is ignored. Errors are readable
(rank over max, too many points, wrong class). Tier-gate violations are warnings.

`loadForeverBuild(specKey, TREES)` returns the build in force: the saved import (localStorage `ftal.<NS>`), else the
trainer's own build. A spec's rules query it: `b.rank('Improved Scorch')`, `b.has('missile_barrage')`,
`b.points('Frost')`, or `b.matches(cond)` with the rule files' `{talent, min}`, `all`, `any`, `none` and
`<tree>PointsMin` conditions. Names ignore case, spaces and punctuation.

**Gates and tiers** (`core/foreverGate.ts`, shared by every Forever spec). `buildGate(NS, TREES)` returns the build in
force, re-read whenever the saved import changes (importing does not reload the page): `.has(t, min)`, `.rank(t)`,
`.open(gate)` and `.tier(rules)`. A rule line in a spec's rules file may carry a `gate`, a condition in the shape above;
`open(build, gate)` is true when the build allows it (no gate is open). A spec uses the gate three ways: spells the build
lacks drop out of the practice state (Frost: Ice Lance, Cold Snap, Ice Barrier), proc rates follow ranks (Frost: Winter's
Chill 20% a rank, Fingers of Frost 7.5% a rank), and the build gets a tier. A spec that wants tiers exports
`TIER()` built from `TierRules { verified, learnOnly }` (conditions; learn-only is checked first, then verified, else
approximate). The Build tab's card shows the tier, and `trainer.ts` stamps `approx: true` on a run record whose tier is
not verified; `statOf` skips those records, so they never reach the Friends board (they still count on the local Review
tab). Frost is the first user; Feral Druid, Survival Hunter (`forever-survival/tiers.ts`) and others adopt the same module.
With the default build every gate is open and nothing in the golden replay changes, which `tests/foreverGate.test.ts`
and the golden compare both check.
