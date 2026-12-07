# Rotation Trainer

A WoW rotation trainer for WoW Forever (Arcane/Fire and Frost Mage, Subtlety and Assassination Rogue, Retribution Paladin, Beast Mastery and Marksmanship Hunter, Feral Druid) and
Retail Midnight (Arcane Mage, Elemental Shaman, Devourer Demon Hunter, Demonology Warlock). It's a plain webpage: the build
makes **one self-contained `dist/index.html`** you can open from disk, host
anywhere, or publish as the trainer's artifact page. There's no server and no
game engine.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
npm install
npm run dev        # live-reloading dev server: open the URL it prints
npm run build      # writes dist/index.html (the single page to share or publish)
npm test           # build, then replay every spec and compare with the baseline
```

`npm test` drives the built page in Chrome (via `playwright-core`; it uses your
installed Google Chrome, or set `PW_CHROME_PATH` to a Chrome/Chromium binary).
It plays 45 practice answers, a hint, several tutor steps and a tutor guess, and rebinds keys in Quick Keybind Mode on every spec,
using seeded randomness and a fake clock, It also clicks every control on the reference tabs, and checks every screen
against `tests/reference.html`, the page as it should behave. If a change is
meant to alter what the page shows, look over the diff, then copy the new
`dist/index.html` over `tests/reference.html` in the same commit.

See [ARCHITECTURE.md](ARCHITECTURE.md) for how the code is laid out and where
new features go.

## Disclaimer

This is a free, non-commercial fan project. It is not affiliated with, endorsed by or sponsored by Blizzard
Entertainment. World of Warcraft and its names, spells and artwork are trademarks or registered trademarks of
Blizzard Entertainment, Inc. Spell icons come from Blizzard's official Game Data API and stay Blizzard's property.
See Blizzard's [fan content policy](https://www.blizzard.com/en-us/legal/fan-content-policy).
