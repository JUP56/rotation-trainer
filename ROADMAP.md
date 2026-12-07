# Rotation Trainer roadmap

A WoW rotation trainer for Jeff and a few friends: private, non-commercial, one lightweight static page.
This is the plan in plain language. It changes as we learn; the order below is the current order.

## Done

- One shared engine for every spec, retail and Forever, with real spell icons embedded at build time (the page loads nothing from game sites)
- Custom keybinds, Quick Keybind Mode, and a tutor mode that walks through each decision
- Retail specs: Arcane Mage (Sunfury), Elemental Shaman (Farseer), Devourer Demon Hunter (Annihilator), Demonology Warlock (Diabolist; added for a friend tester who mains it. Rotation from SimC's Diabolist list, cast shares checked with `npm run simc`; Soul Harvester and spell icons are still to do, see below)
- WoW Forever specs: Arcane/Fire Mage, Frost Mage (18/0/33), Subtlety Rogue, Retribution Paladin, Beast Mastery Hunter (weaves with a two-hander, stands still otherwise), Marksmanship Hunter (stands still, no pet, WoWSims `turret` list), Survival Hunter (0/20/31: weaves with a two-hander; with two one-handers, Strider Kick and Expose Prey it plays WoWSims' normal_weave or melee list), Feral Druid, Assassination Rogue
- Visual overhaul, stages 1 to 4
- Talent import (retail): paste a talent string or pick a popular build on the Build tab, set a level, and practice only the spells that build has (Arcane, Elemental, Devourer). The original build stays the default
- SimulationCraft check (`npm run simc`, see `scripts/simc/README.md`): Devourer and Arcane rules now follow SimC's action lists

## In progress

- Engine cleanup (phase 1): every spec runs on one engine, the Forever pages share one template, all code is TypeScript, CI runs the tests on every pull request, and `npm test` enforces a page-size budget (fonts subset to the characters used, icons as small WebP)
- Forever specs share the retail look: unit frames, proc overlays, game-style tooltips, sound, DPS meter, callout hints and the retail HUD layout
- Waiting on friends' availability for a first round of testing (already planned)

## Next, in order

Patch-day fixes for rotation-breaking changes jump the queue at any point.

1. **Engine cleanup.** Merge the Forever templates onto the retail engine, add CI tests, move code to TypeScript. New classes and specs wait until this is done. Also page size: a size-budget check in `npm test`, subsetting the embedded fonts, and WebP icons at displayed size. Per-spec data is now stored compressed and unpacked when a spec is picked (done 2026-12-04: page 1,212 kB to 925 kB). Then packs grouped by game with LZMA, icons moved out of the stylesheet into the packs and made at run time (page 799 kB; DRAFT wording, Jeff to approve); splitting into one page per game version is held in reserve. Hosted on Cloudflare (2026-12-06): a second build, `dist-host/`, keeps each game's pack as its own file fetched when a spec is picked, so a visit downloads about 545 kB instead of 823 kB and the page-size ceiling stops limiting new specs; the single-file build stays.
2. **Forever fact-checks and patch watch.** (Second pass done: every spell the first pass left open now matches the files except a few seals and the mana/energy bars, see `docs/audit-2026-12-03.md`. First pass done, see `docs/audit-2026-12-03.md`: SimC spell audit script, Elemental AoE matched to SimC, Forever spell data checked against thott.bot, weekly SimC and monthly Forever watch scheduled.) Still to do: the Forever specs' remaining spells, per-spell damage from WoWSims' measured shares, and SimC proc and aura audits.
3. **Talent import and level filtering.** (First pass done, plus Forever string import (Build tab card, queryable by rules; Paladin done 2026-12-06): strings decode in the page against embedded tree data, spells follow the build, level trims the build by an approximate point schedule. Still to do: rotation rules that change with talents beyond spell availability, a visual tree, and more specs as they are added.)
4. **Training dummy and Combat sim.** (Done: a mode switch in the settings gear next to Drill/Tutor, remembered between visits. Practice is the default training dummy: no interrupts, movement or damage taken. Combat sim keeps the fight with all of them. Each mode has its own session history and best streak. Practice also hides the movement, damage and cast situations and skips those tutor checks. Still to do: fold the other toggles into the gear in phase 5.)
5. **Learn page and tab cleanup.** (Done: one Learn page per spec merges Tutorial, Rotation and Spellbook; the Stats, Consumables and Min-Max Theory tabs are gone; Sources is a footer link; the spell map and example window are "Hint" and "Review" pop-outs on Practice; the GCD timer, auto-advance and proc glows moved into the settings gear (glows always on); history and the mini map are folded. Practice keeps Tutor mode and drops "Give me a hint", because Tutor already walks the same checks.) A test round with friends follows.
6. **Saved progress, leaderboard, run review.** (Done: every finished or restarted session is saved on this device per spec and mode. The Review pop-out on Practice has three tabs: My runs (accuracy trend, top repeated mistakes, scores by skill, every saved session with your presses against the rotation's, export/import/clear), Friends (an opt-in leaderboard in the artifact database, ranked by accuracy over your last five sessions per spec and mode; off by default, shares totals only) and the Example opener. Publishing the leaderboard needs the page's database declared once when this is released, see `docs/leaderboard.md`.)
7. **Spell animations and stylized 2D enemies.** Done: enemy art (original SVGs per enemy type, cast glow) and spell animations (a small canvas particle layer: trails, impacts, lightning, beams, meteors, ground effects, cooldown bursts, per spec).
8. **Avatar and movement, then UI customization.**

## Execution plan (approved by Jeff, 2026-12-03)

Work runs in waves of parallel threads, one branch each, each testable on its own.

- **Wave A (running):** phase 4 Practice and Combat sim modes; phase 7 part 1 enemy art; phase 5 part 1 Learn page writing; phase 2 leftovers (Forever spell checks, done).
- **Wave B (after phase 4 merges):** phase 5 part 2 Learn page build and tab cleanup, using the finished writing; phase 6 part 1 saved progress and accuracy history, storage layer only; Forever DPS meter numbers from WoWSims' measured damage shares (done, see `docs/forever-damage.md`).
- **Wave C:** phase 6 part 2 friends leaderboard and run review (replaces the Window tab); phase 7 part 2 spell animations (Opus).
- **Then:** add retail Demonology Warlock (one thread; Jeff's change 2026-12-04, so a friend tester has a familiar spec; done in this PR, with the Soul Harvester hero tree and the Blizzard-API icons as follow-ups), before the friend test round.
- **Then:** friend test round of the Learn page (needs friends); phase 8 part 1 player avatar with movement, built on Combat sim, as one thread; phase 8 part 2 UI customization, as one thread.
- **Visual polish:** first pass merged (PR 50, 2026-12-06; core budget raised to 366 kB). Next: a second pass for the remaining Cinzel headings and page-by-page density, after the Forever packs land (Jeff's choice). Held: the optional cast timeline under the action bar (Practice and Combat sim, off by default); see the Trello backlog.
- **Later, in parallel:** more classes and specs (one thread per spec; on-demand spec data is done); research tracks, starting with B.
- **Small follow-ups:** the six placeholder icons (Spell Lock, Demonic Core, Shank, Seal of Righteousness, Holy Strike, Cumulative Power) now use pinned icon files (done 2026-12-04; Holy Strike has only the generic paladin class icon in Forever's data); icon fetching can run in GitHub Actions once the Blizzard secrets are added. Progress backup/restore is done (Review > My runs).

**Merge rule:** one branch at a time. Foundational and riskiest branch first. Every later branch merges the updated main in, reruns `npm test` (updating `tests/reference.html` only for a deliberate change to what the page shows), and merges only once it passes. Within a wave, a data-only branch can go in any order.

## Long term

- All classes and specs, retail and Forever
- "What would you do here" drills
- A tactics trainer built from top logs
- Boss mechanic drills
- Role trainers
- A Mythic+ trainer
- A raid leader trainer

## Research (on hold)

What holds players back from top play, starting with retail Mythic+.

## Idea bank

- Gear and stat comparison (the Stats tab's item calculator and stat cards, removed in phase 5)
- Consumables with real effects (the Consumables tab, removed in phase 5)
- Min-max theory and resource charts (the Min-Max Theory tab, removed in phase 5; its useful "why" lines live on the Learn page's "Why it works")
- Spells-by-level on the Learn page for Forever as a real level slider inside Learn, not a pop-out
- Progressive hints (1 to 4, general to specific) inside Tutor mode, if friends miss them

## Release plan (draft, to be refined)

We refine this before acting on it.

- **Friend testing:** anytime, through the shared live link or the single-file build.
- **Wider availability:** after the Learn page and the friend test round, through the public artifact link or GitHub Pages.
- **Before going public:**
  - Follow Blizzard's fan content policy: non-commercial, with the required disclaimer.
  - Confirm the page contains no keys or private data.
  - Make any data collection opt-in and clearly explained.

## Ground rules

- A lightweight, portable page: one built HTML file, no game engine, few small dependencies.
- It should look and feel as close to the real game as possible.
- Rotations follow SimulationCraft's action lists for retail and WoWSims where it covers a Forever spec. Sims are used at dev time only.
- `npm test` must pass before every commit.
