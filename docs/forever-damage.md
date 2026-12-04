# Forever DPS meter numbers

The DPS meter in the six Forever specs uses damage per press measured in WoWSims Forever
(<https://github.com/wowsims/forever>, release v1.0.23, MIT licence), not guesses. Dev-time only: the page
loads nothing from it.

## How the numbers were made

1. Built the sim from the repository with the committed item database (`go test -tags with_db`).
2. Ran each spec's own level 60 preset (gear set, talents and rotation from `ui/specs/*`) for 2000
   iterations of a 180 s single-target fight. `scripts/wowsims/` holds the small harness (`*.go.txt`: copy
   into the sim repository, drop the `.txt`, and run `go test -tags with_db ./sim/<class> -run TestZZ -v`).
3. For every action: damage divided by casts, with damage-over-time and triggered rows (Rip, Rake,
   Serpent Sting, Pyroblast's burn, Immolation Trap, Consecration, Mutilate's two hits) added to the cast
   that causes them.
4. Spells a preset never casts (Aimed Shot, Volley, Flamestrike, Arcane Explosion, Frostbolt rank 1,
   Hammer of Wrath) were measured by a one-spell rotation on the same gear.
5. Per-press values are in thousands, rounded to one decimal; finishers use five combo points.

## Values (thousands of damage per press)

| Spec | Values |
| --- | --- |
| Mage | Arcane Blast 1.0, Arcane Missiles 3.2, Arcane Wrath 2.5, Fire Blast 1.3, Pyroblast 2.8, Scorch 0.8, Arcane Explosion 0.5, Flamestrike 1.0, Frostbolt R1 0.4 |
| Druid | Rake 1.3, Rip 3.3, Claw 0.7, Shred 0.9, Ferocious Bite 1.7 |
| Hunter | Serpent Sting 2.0, Aimed Shot 1.3, Arcane Shot 1.0, Multi-Shot 0.9, Immolation Trap 0.9, Volley 2.0, Auto Shot 0.8 |
| Paladin | Judgement 1.0, Holy Strike 1.0, Consecration 0.8, Hammer of Wrath 1.3, auto-attack 0.7 |
| Rogue | Hemorrhage 0.3, Shank 0.1, Garrote 1.9, Ghostly Strike 0.4, Rupture 1.8, Death Mark 2.4, Eviscerate 1.8 |
| Assassination | Mutilate 0.7, Sinister Strike 0.4, Shank 0.1, Garrote 1.9, Rupture 1.8, Eviscerate 1.7 |

## Still estimates

Scaled from the old teaching values by the spec's own measured-to-old ratio, because the sims never cast
them on a stationary target or they only work in special cases: Faerie Fire (0.3), Pet attack (0.6),
Explosive Trap (1.0; traps need a moving target), Exorcism (1.3; needs an undead or demon target), Ambush
(1.9; stealth opener). The spec's `DMGSRC` text says so on the end-of-fight line.

## Limits

The numbers are for the sim's level 60 preset gear. Lower levels in the leveling filter hit less hard, but
the trainer scores right and wrong presses against each other at the same level, so only relative sizes
matter there. Redo the run after a big WoWSims balance patch (the monthly Forever patch watch).
