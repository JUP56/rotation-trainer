import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Survival Hunter (0/20/31: Strider Kick, Expose Prey, Lacerating Strikes).
 * SimulationCraft does not support Forever; the rotation is WoWSims Forever's Hunter lists (ui/specs/hunter/dps/apls, commit
 * 8feaa09: default, normal_weave, melee) as the research in docs/forever-hunter-research picks between them. Talent names are as
 * in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-survival',
  game: 'forever',
  title: 'Survival Hunter (WoW Forever)',
  pitch: 'A hunter who shoots and fights in melee. With a two-hander you weave: shoot, walk in for one swing and a few melee presses, walk back out. Two one-handers and the right talents keep you in melee for most of the fight.',
  basics: [
    'Keep Hunter\'s Mark and Serpent Sting up: Expose Prey only works on a marked target.',
    'Shoot Arcane Shot and Multi-Shot at range, then walk in once an Auto Shot has fired.',
    'In melee press Raptor Strike first, then Strider Kick, Mongoose Bite when its window is open, and a trap.',
    'Walk out as soon as the swing has landed, unless a melee press is about to come up (normal_weave and melee lists).',
  ],
  resources: [
    { name: 'Mana', short: 'Shots and traps take big bites; Raptor Strike, Strider Kick and Mongoose Bite are cheap. Auto Shot costs nothing.', more: 'Resourcefulness makes melee presses 60% cheaper.', basis: 'assumed' },
    { name: 'Pet health', short: 'Your pet does a share of the damage and tanks. Keep it alive.', more: 'Mend Pet heals it, but only while you stand still, so not mid-weave.' },
  ],
  spells: [
    { name: 'Hunter\'s Mark', role: 'upkeep', key: 'HM', short: 'First on every list. Expose Prey needs it.' },
    { name: 'Pet: attack', role: 'upkeep', key: 'PET', short: 'Send your pet in first and keep it attacking.' },
    { name: 'Serpent Sting', role: 'upkeep', key: 'SS', short: 'Keep it on the target. It is an instant, so it also works on the move.', more: 'Improved Stings adds 20% damage. The lists recast it as soon as it is missing.', needs: ['Improved Stings'] },
    { name: 'Arcane Shot', role: 'filler', key: 'ARC', short: 'An instant on a 6 s cooldown. At range it is pressed whenever it is ready.', more: 'It shares its cooldown with Summon Hawk, but this build has no hawks. In normal_weave it waits until Aimed Shot is on cooldown.' },
    { name: 'Multi-Shot', role: 'filler', key: 'MUL', short: 'Hits 3 targets. In the weave it is the filler, in place of Aimed Shot.', more: 'It shares its 6 s cooldown with Aimed Shot and with Strider Kick, so a Multi-Shot you press holds your next kick back.' },
    { name: 'Aimed Shot', role: 'spender', key: 'AIM', short: 'A 2 s cast. Off in the weave list (the cast does not fit a walk); the first shot of normal_weave.', more: 'Shares its cooldown with Multi-Shot and Strider Kick.' },
    { name: 'Raptor Strike', role: 'spender', key: 'RS', short: 'The first melee press in every list. It goes off on your next swing.', more: 'Predator\'s Edge makes your melee crits hit 30% harder.' },
    { name: 'Strider Kick', role: 'spender', key: 'SK', short: 'Right after Raptor Strike: a 100% weapon damage kick and +30% movement speed for 3 s.', more: '8 s cooldown, shared with Aimed Shot and Multi-Shot since a December 5 hotfix. Without the talent the lists press Wing Clip in its place.', needs: ['Strider Kick'] },
    { name: 'Mongoose Bite', role: 'spender', key: 'MB', short: 'Only usable in the 10 s window after a dodge or an Expose Prey proc. 5 s cooldown.', more: 'An attack on your Hunter\'s Mark target has a 10% chance (rank 2) to open the window. With Lacerating Strikes the bite also bleeds for 40% of its damage over 21 s.', needs: ['Expose Prey'] },
    { name: 'Wing Clip', role: 'filler', key: 'WC', short: 'Fills the global cooldown in melee while the swing is pending, if Strider Kick is not about to come up.' },
    { name: 'Walk in / Walk out', role: 'utility', key: 'IN', short: 'Walk in once an Auto Shot has fired since your last swing; walk out once the swing has landed.', more: 'This is the weave. Each trip costs a few Auto Shots and buys one swing, a Raptor Strike and a kick, bite or trap. WoWSims reports dropping the weave costs a Survival hunter 20 to 24%.' },
    { name: 'Immolation Trap', role: 'utility', key: 'IMM', short: 'Dropped at your feet in melee. The lists press it only in melee.' },
    { name: 'Explosive Trap', role: 'utility', key: 'EXP', short: 'On two or more enemies, at your feet in melee.' },
    { name: 'Volley', role: 'spender', key: 'VOL', short: 'A 6 s channel on a group of five or more.' },
    { name: 'Summon Hawk', role: 'upkeep', key: 'HAWK', short: 'Only with the Beast Mastery talent. Hawk, hawk, Arcane Shot; the melee list also casts it in melee.', more: 'The research found "Use Summon Hawk" worth 3 to 4% for any build that knows it, though it is off in the default list.', needs: ['Summon Hawk'], basis: 'unchecked' },
    { name: 'Rapid Fire', role: 'cooldown', key: 'RF', short: '+40% attack speed for 15 s. Use at range after the first 5 s, if the target lives that long.' },
    { name: 'Mend Pet', role: 'utility', key: 'MEND', short: 'A 5 s channel that heals your pet. Use it under half health.' },
    { name: 'Feign Death', role: 'defensive', key: 'DEF', short: 'Drops you out of combat. Your pet keeps attacking.' },
    { name: 'Mana Potion', role: 'utility', key: 'MP', short: 'Drink under 20% mana. Off the global cooldown.' },
  ],
  auras: [
    { name: 'Hunter\'s Mark (debuff)', kind: 'debuff', short: 'On the target. Expose Prey procs only on a marked target.' },
    { name: 'Serpent Sting (debuff)', kind: 'debuff', short: 'The DoT on the target. Refresh when it falls off.', where: 'The target\'s nameplate.' },
    { name: 'Mongoose Bite (window)', kind: 'buff', short: 'Open for 10 s after an Expose Prey proc, or 5 s after a dodge. The glow on the button.', needs: ['Expose Prey'] },
    { name: 'Rapid Fire (buff)', kind: 'buff', short: '+40% attack speed for 15 s.' },
    { name: 'Hawks', kind: 'buff', short: 'How many hawks are out and the seconds left on the older one.', needs: ['Summon Hawk'] },
    { name: 'Lacerating Strikes (bleed)', kind: 'debuff', short: 'A bleed Mongoose Bite starts. Not drawn on the target; it is counted in the bite.', needs: ['Lacerating Strikes'] },
  ],
  interactions: [
    { title: 'One shared cooldown', short: 'Multi-Shot, Aimed Shot and Strider Kick all use one.', more: 'A Multi-Shot you press at range holds your next Strider Kick back (6 s), and a kick holds Multi-Shot back (8 s). So the weave\'s filler and its melee press compete: the second walk in often presses the kick because the first walk skipped Multi-Shot.', involves: ['Multi-Shot', 'Strider Kick', 'Aimed Shot'] },
    { title: 'Mark, then bite', short: 'Expose Prey only works on a marked target.', more: 'Each attack on the Hunter\'s Mark target has a 10% chance (rank 2) to open a 10 s Mongoose Bite window, so the Mark going down costs you the bites too.', involves: ['Hunter\'s Mark', 'Mongoose Bite'] },
    { title: 'Which list you play', short: 'Your weapons and talents pick one of three WoWSims lists.', more: 'Two-hander: the default weave. Two one-handers with Strider Kick and Expose Prey: normal_weave, or the melee list if you also know Summon Hawk. Anything else uses the default list. The Build tab\'s weapons card sets the first part, the talent import the second.', involves: ['Raptor Strike', 'Strider Kick'] },
    { title: 'The weave', short: 'Shoot, walk in for a swing, walk out. The biggest button in the spec.', more: 'In WoWSims Forever\'s tests, dropping the weave costs a Survival hunter 20 to 24% and the sim\'s list does it by Auto Shot and swing timing. The trainer simplifies this to two states, "an Auto Shot fired since your swing" and "the swing landed", so it can show the idea; precise timing is part of why player DPS will not match the sim.', involves: ['Raptor Strike', 'Multi-Shot', 'Arcane Shot'] },
  ],
  rotation: {
    idea: 'Mark and Sting at range, Arcane Shot and Multi-Shot while Auto Shot fires, then walk in once a shot has gone off: Raptor Strike, Strider Kick, Mongoose Bite on a window, a trap, then walk out.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and Feign Death is ready', press: 'Feign Death', why: 'Your pet keeps attacking.', key: 'DEF' },
        { when: 'Pet is under half health and you can stand still', press: 'Mend Pet', why: 'A dead pet ends your pet buffs.', key: 'MEND' },
        { when: 'Mana is under 20% and a potion is ready', press: 'Mana Potion', why: 'Off the global cooldown.', key: 'MP' },
      ] },
      { title: 'Before the pull', steps: [
        { when: 'Hunter\'s Mark is missing', press: 'Hunter\'s Mark', why: 'Step one of every list; Expose Prey needs it.', key: 'HM' },
        { when: 'Pet is not attacking', press: 'Send the pet', why: 'It attacks from the start.', key: 'PET' },
        { when: 'Weave or melee list, one target', press: 'Serpent Sting', why: 'An instant: the lists do not pre-cast Aimed Shot.', key: 'SS' },
        { when: 'Two or more enemies', press: 'Multi-Shot', why: 'It goes ahead of the sting on a pack.', key: 'MUL' },
        { when: 'normal_weave list', press: 'Pre-cast Aimed Shot', why: 'It is that list\'s first shot.', key: 'AIM' },
      ] },
      { title: 'At range, from the top', steps: [
        { when: 'Rapid Fire is ready and the target lives 15 s+', press: 'Rapid Fire', why: 'At range, after the first 5 s.', key: 'RF' },
        { when: 'Five or more enemies', press: 'Volley', why: 'Ahead of the single-target presses.', key: 'VOL' },
        { when: 'Two or more enemies and Multi-Shot is ready', press: 'Multi-Shot', why: 'It goes first on a pack.', key: 'MUL' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'Recast as soon as it is missing.', key: 'SS' },
        { when: 'Arcane Shot is ready (hawks first, if you have them)', press: 'Arcane Shot', why: 'An instant on its own cooldown.', key: 'ARC' },
        { when: 'Multi-Shot is ready', press: 'Multi-Shot', why: 'The weave\'s filler instead of Aimed Shot.', key: 'MUL' },
        { when: 'An Auto Shot fired since your last swing and nothing at range is ready', press: 'Walk in', why: 'One swing and a few melee presses.', key: 'IN' },
      ] },
      { title: 'In melee', steps: [
        { when: 'Two or more enemies and a trap is ready', press: 'Explosive Trap', why: 'At your feet.', key: 'EXP' },
        { when: 'Raptor Strike is ready', press: 'Raptor Strike', why: 'It goes off on the swing.', key: 'RS' },
        { when: 'Strider Kick is ready', press: 'Strider Kick', why: 'Right after Raptor Strike. Shares a cooldown with Multi-Shot.', key: 'SK', needs: ['Strider Kick'] },
        { when: 'A Mongoose Bite window is open', press: 'Mongoose Bite', why: 'Before the 10 s window closes.', key: 'MB', needs: ['Expose Prey'] },
        { when: 'Immolation Trap is ready', press: 'Immolation Trap', why: 'At your feet; only pressed in melee.', key: 'IMM' },
        { when: 'The swing has not landed and Strider Kick is not about to come up', press: 'Wing Clip', why: 'It fills the global cooldown.', key: 'WC' },
        { when: 'The swing has landed (default list)', press: 'Walk out', why: 'Auto Shot cannot fire in melee.', key: 'OUT' },
      ] },
      { title: 'With two one-handers and Strider Kick plus Expose Prey', steps: [
        { when: 'normal_weave: both shots are cooling and an Auto Shot just fired', press: 'Walk in', why: 'It weaves less than the default list.', key: 'IN' },
        { when: 'normal_weave: no melee cooldown is about to come up', press: 'Walk out', why: 'Otherwise stay and let the swing work.', key: 'OUT' },
        { when: 'melee list: you are not in melee', press: 'Serpent Sting, Arcane Shot, Multi-Shot, then Walk in', why: 'You shoot only on the way in and then stay.', key: 'IN' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'Multi-Shot is ready on a pack', press: 'Multi-Shot', why: 'An instant.', key: 'MUL' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'An instant.', key: 'SS' },
        { when: 'Arcane Shot is ready', press: 'Arcane Shot', why: 'An instant; then stop and stand still.', key: 'ARC' },
      ] },
    ],
  },
  whys: [
    { title: 'Why weave', text: 'A two-hander swings for a lot, and Raptor Strike goes on that swing. WoWSims Forever\'s tests: switching the weave off costs a Survival hunter 20 to 24%.' },
    { title: 'Why Raptor Strike first, then the kick', text: 'The sim\'s lists press Raptor Strike, then Strider Kick, then Mongoose Bite. Raptor Strike has the longest cooldown, so skipping it wastes a swing.' },
    { title: 'Why keep the Mark up', text: 'Expose Prey only fires on attacks against the Hunter\'s Mark target, and each bite is a free melee press worth about 6% of your damage in the sim (removing Expose Prey costs 6.6%).', needs: ['Expose Prey'] },
    { title: 'Why Multi-Shot instead of Aimed Shot', text: 'Aimed Shot has a 2 s cast. In the weave that would cost you the walk, so the list leaves it out and uses Multi-Shot, which is an instant.' },
  ],
  terms: [
    { term: 'Weave', meaning: 'Shoot at range, walk in for one swing and a few melee presses, walk back out.' },
    { term: 'Auto Shot', meaning: 'Your automatic ranged attack. It fires on its own while you stand still, and not at all in melee.' },
    { term: 'Pre-cast', meaning: 'Start a cast just before the enemy is pulled, so it lands the moment the fight starts.' },
  ],
  sources: [
    { name: 'WoWSims Forever Hunter lists', url: 'https://github.com/wowsims/forever/tree/master/ui/specs/hunter/dps/apls', usedFor: 'The default, normal_weave and melee priority lists' },
    { name: 'thott.bot', url: 'https://thott.bot', usedFor: 'Game-file spell data for Forever and the popular builds' },
    { name: 'Blizzard: hotfixes, December 5, 2026', url: 'https://worldofwarcraft.blizzard.com/en-us/news/31190252', usedFor: 'Strider Kick shares a cooldown with Aimed Shot and Multi-Shot' },
  ],
  talentAssumption: 'The 0/20/31 build with Strider Kick, Expose Prey and Lacerating Strikes, the most common level 60 Survival build (23%). Import another build on the Talent build tab and the lines for talents it lacks grey out.',
};
