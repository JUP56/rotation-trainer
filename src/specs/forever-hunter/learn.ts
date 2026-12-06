import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Beast Mastery Hunter (31/20/0 Summon Hawk and Bestial Wrath build).
 * SimulationCraft does not support Forever; the rotation is the trainer's rules (spec.ts RULE) from Icy Veins, Warcraft
 * Tavern and wowtbc.gg. Bestial Wrath, Volley and Summon Hawk are not yet checked against game files (docs/audit-2026-12-03.md).
 * Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-hunter',
  game: 'forever',
  title: 'Beast Mastery Hunter (WoW Forever)',
  pitch: 'A ranged hunter who shoots while a pet and two summoned hawks do much of the damage. With a two-hander you also weave: walk in for one swing, then back out. Without one you stand still.',
  basics: [
    'Stand still when Auto Shot is ready. With a two-hander, weave in between.',
    'Keep Hunter\'s Mark, Serpent Sting and two Summon Hawks up.',
    'Press Aimed Shot on cooldown (Multi-Shot instead if you weave); use Arcane Shot when the hawks are fine.',
    'Use Bestial Wrath and Rapid Fire when they are ready.',
  ],
  resources: [
    { name: 'Mana', short: 'Aimed Shot and Volley take big bites. Auto Shot costs nothing.', more: 'The waiting between cooldown windows is what lets mana recover.', basis: 'assumed' },
    { name: 'Pet health', short: 'Your pet is half your damage and your tank. Keep it alive.', more: 'A dead pet also ends Bestial Wrath, Unleashed Fury and Frenzy. Mend Pet heals it.' },
  ],
  spells: [
    { name: 'Hunter\'s Mark', role: 'upkeep', key: 'HM', short: 'First on every list. Lasts 2 minutes.' },
    { name: 'Pet: attack', role: 'upkeep', key: 'PET', short: 'Send your pet in first. Keep its abilities on auto-cast.' },
    { name: 'Serpent Sting', role: 'upkeep', key: 'SS', short: 'Keep it on the target. It is instant, so use it on the move.', more: 'Improved Stings adds 20% damage. If the target dies stung, you get Rapid Killing.', needs: ['Improved Stings'] },
    { name: 'Summon Hawk', role: 'upkeep', key: 'HAWK', short: 'Keep two hawks out. Each lasts 18 s.', more: 'It shares a 6 s cooldown with Arcane Shot. Hotfixes raised the hawks\' melee damage by about 80%.', needs: ['Summon Hawk'], basis: 'unchecked' },
    { name: 'Aimed Shot', role: 'spender', key: 'AIM', short: 'A 2 s cast on cooldown. Auto Shot keeps firing while it casts.', more: 'It shares its 6 s cooldown with Multi-Shot, so on a pack Multi-Shot replaces it.' },
    { name: 'Arcane Shot', role: 'filler', key: 'ARC', short: 'Instant. Press it when both hawks have 6+ s left.', more: 'It shares a cooldown with Summon Hawk, so it only gets a turn when the hawks do not need you.' },
    { name: 'Multi-Shot', role: 'spender', key: 'MUL', short: 'Hits 3 targets. Replaces Aimed Shot on packs. Instant.' },
    { name: 'Raptor Strike', role: 'spender', key: 'RS', short: 'Weaving only: in melee, press it as you swing. It goes off on your next swing.', more: 'The biggest melee press in the sim\'s weave list. Without a two-hander you never walk in, so you never press it.' },
    { name: 'Wing Clip', role: 'filler', key: 'WC', short: 'Weaving only: fills the global cooldown in melee while you wait for the swing.' },
    { name: 'Walk in / Walk out', role: 'utility', key: 'IN', short: 'Weaving only: walk in once an Auto Shot has fired since your last swing, walk out once the swing has landed.', more: 'This is the weave. Each trip costs a few Auto Shots and buys one swing, a Raptor Strike or Wing Clip, and sometimes a trap at your feet.' },
    { name: 'Immolation Trap', role: 'utility', key: 'IMM', short: 'Place it where the enemy will walk. Only one Fire trap at a time.', basis: 'unchecked' },
    { name: 'Explosive Trap', role: 'utility', key: 'EXP', short: 'Your AoE trap on 2+ enemies. Place it under the group.', basis: 'unchecked' },
    { name: 'Volley', role: 'spender', key: 'VOL', short: 'A 6 s channel on a group of 3 or more. Last on the AoE list.', basis: 'unchecked' },
    { name: 'Bestial Wrath', role: 'cooldown', key: 'BW', short: 'Your pet deals 50% more damage for 18 s. Use on cooldown.', more: 'It is on a 2 minute timer and is off the global cooldown. The pet cannot be stopped during it.', needs: ['Bestial Wrath'], basis: 'unchecked' },
    { name: 'Rapid Fire', role: 'cooldown', key: 'RF', short: '+40% attack speed for 15 s. Use if the target lives that long.', more: 'Rapid Killing (2/2) cuts its cooldown to about 3 minutes.', needs: ['Rapid Killing'] },
    { name: 'Mend Pet', role: 'utility', key: 'MEND', short: 'A 5 s channel that heals your pet. Use it under half health.' },
    { name: 'Feign Death', role: 'defensive', key: 'DEF', short: 'Drops you out of combat. Your pet keeps attacking.' },
    { name: 'Mana Potion', role: 'utility', key: 'MP', short: 'Drink under 20% mana. Off the global cooldown.' },
  ],
  auras: [
    { name: 'Hunter\'s Mark (debuff)', kind: 'debuff', short: 'On the target. A higher rank no longer stacks on a lower one.' },
    { name: 'Serpent Sting (debuff)', kind: 'debuff', short: 'The DoT on the target. Refresh when it falls off.', where: 'The target\'s nameplate.' },
    { name: 'Hawks', kind: 'buff', short: 'How many hawks are out and the seconds left on the older one.', needs: ['Summon Hawk'] },
    { name: 'Bestial Wrath (buff)', kind: 'buff', short: 'Your pet is empowered for 18 s.', needs: ['Bestial Wrath'] },
    { name: 'Unleashed Fury', kind: 'passive', short: '+15% pet and hawk damage.', needs: ['Unleashed Fury'] },
    { name: 'Frenzy and Focused Fire', kind: 'passive', short: 'More pet damage while it attacks.', needs: ['Frenzy', 'Focused Fire'] },
  ],
  interactions: [
    { title: 'Two shared cooldowns', short: 'Aimed Shot shares one with Multi-Shot, Summon Hawk with Arcane Shot.', more: 'Each is a 6 s window with one decision. A hawk lasts 18 s, so two hawks plus the window repeat on an 18 s cycle: hawk, hawk, Arcane Shot.', involves: ['Aimed Shot', 'Multi-Shot', 'Summon Hawk', 'Arcane Shot'] },
    { title: 'Stand still for Auto Shot', short: 'Auto Shot waits 0.5 s of standing still before it fires.', more: 'So only walk when you have to, and use instants (Serpent Sting, Arcane Shot, Multi-Shot) while you do.', involves: ['Serpent Sting', 'Arcane Shot', 'Multi-Shot', 'Aimed Shot'] },
    { title: 'The weave', short: 'Shoot, walk in for a swing, walk out. Only worth it with a slow two-hander and a bow.', more: 'In WoWSims Forever\'s tests, dropping the weave costs a Beast Mastery hunter about 10% and a Survival hunter 20 to 24%. The sim\'s list does it by the Auto Shot and swing timers, with a reaction time of 150 to 350 ms, so a real player will not match its numbers exactly.', involves: ['Raptor Strike', 'Wing Clip', 'Walk in / Walk out', 'Multi-Shot'] },
    { title: 'Pet-first openers', short: 'Send the pet before you shoot so its talents help from the start.', involves: ['Pet: attack', 'Bestial Wrath', 'Hunter\'s Mark'] },
    { title: 'Traps', short: 'Frost and Fire traps may share or have separate cooldowns; sources disagree.', more: 'Blizzard says Frost and Fire have separate cooldowns; Icy Veins says all traps share one. Only one Fire trap can be active anyway.', involves: ['Immolation Trap', 'Explosive Trap'], basis: 'unchecked' },
  ],
  rotation: {
    idea: 'Mark, pet, trap and a pre-cast Aimed Shot before the pull. Then keep Serpent Sting and two hawks up, Aimed Shot on cooldown, and Arcane Shot in the hawk window. Cooldowns when ready.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and Feign Death is ready', press: 'Feign Death', why: 'Your pet keeps attacking.', key: 'DEF' },
        { when: 'Pet is under half health and you can stand still', press: 'Mend Pet', why: 'A dead pet ends your pet buffs.', key: 'MEND' },
        { when: 'Mana is under 20% and a potion is ready', press: 'Mana Potion', why: 'Off the global cooldown.', key: 'MP' },
      ] },
      { title: 'Before the pull', steps: [
        { when: 'Hunter\'s Mark is missing', press: 'Hunter\'s Mark', why: 'It is step one of every list.', key: 'HM' },
        { when: 'Pet is not attacking', press: 'Send the pet', why: 'Damage before the pet is on the target misses its talents.', key: 'PET' },
        { when: 'Target will live a while', press: 'Place a trap', why: 'Immolation on one, Explosive on 2+.', key: 'IMM', basis: 'unchecked' },
        { when: 'Mark, pet and trap are set', press: 'Pre-cast Aimed Shot', why: 'It lands as the pull starts.', key: 'AIM' },
      ] },
      { title: 'In the fight, from the top', steps: [
        { when: 'Bestial Wrath is ready and the pet is on the target', press: 'Bestial Wrath', why: 'Your main cooldown, on a 2 minute timer.', key: 'BW', needs: ['Bestial Wrath'], basis: 'unchecked' },
        { when: 'Rapid Fire is ready and the target lives 15 s+', press: 'Rapid Fire', why: 'So all 15 s land.', key: 'RF' },
        { when: '2+ enemies and Multi-Shot is ready', press: 'Multi-Shot', why: 'It replaces Aimed Shot on a pack.', key: 'MUL' },
        { when: '2+ enemies and a trap is ready', press: 'Explosive Trap', why: 'On cooldown on a group.', key: 'EXP', basis: 'unchecked' },
        { when: 'Fewer than 2 hawks, or the older has under 6 s', press: 'Summon Hawk', why: 'Keep two out.', key: 'HAWK', needs: ['Summon Hawk'], basis: 'unchecked' },
        { when: 'Two hawks with 6+ s left on both', press: 'Arcane Shot', why: 'It uses the shared window.', key: 'ARC' },
        { when: '3+ enemies and nothing else ready', press: 'Volley', why: 'Last on the multi-target list.', key: 'VOL', basis: 'unchecked' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'Both guides say maintain it.', key: 'SS' },
        { when: 'Aimed Shot is ready', press: 'Aimed Shot', why: 'On cooldown; it costs you no Auto Shots.', key: 'AIM' },
        { when: 'Nothing is ready or worth the mana', press: 'Auto Shot (wait)', why: 'Stand still and keep Auto Shots going.', key: 'AA' },
      ] },
      { title: 'Weaving (a two-hander, the default)', steps: [
        { when: 'You are at range, an Auto Shot has fired since your last swing and nothing at range is ready', press: 'Walk in', why: 'One swing, one Raptor Strike.', key: 'IN' },
        { when: 'You are in melee and Raptor Strike is ready', press: 'Raptor Strike', why: 'It goes off on the swing.', key: 'RS' },
        { when: 'You are in melee and Immolation Trap is ready', press: 'Immolation Trap', why: 'At your feet; the weave list only presses it in melee.', key: 'IMM' },
        { when: 'You are in melee and waiting for the swing', press: 'Wing Clip', why: 'It fills the global cooldown.', key: 'WC' },
        { when: 'The swing has landed', press: 'Walk out', why: 'Auto Shot cannot fire in melee.', key: 'OUT' },
        { when: 'At range with the weave: Multi-Shot is ready', press: 'Multi-Shot', why: 'In the weave Multi-Shot replaces Aimed Shot, whose 2 s cast does not fit a walk.', key: 'MUL' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'Multi-Shot is ready on a pack', press: 'Multi-Shot', why: 'An instant.', key: 'MUL' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'An instant.', key: 'SS' },
        { when: 'Summon Hawk or Arcane Shot is ready', press: 'Whichever the hawk rule says', why: 'Both are instant; then stop and stand still.', key: 'HAWK' },
      ] },
    ],
  },
  whys: [
    { title: 'Why stand still', text: 'Icy Veins\' first goal is to maximize Auto Shots: stand still at least half a second whenever one is ready. Everything else is upkeep and two cooldown windows.' },
    { title: 'Why the hawks and pet matter so much', text: 'Unleashed Fury, Ferocity, Frenzy, Focused Fire and Bestial Wrath all make the pet and hawks hit harder, which is why the build puts 31 points in Beast Mastery.', basis: 'unchecked' },
    { title: 'Why the 18 s hawk cycle', text: 'A hawk lasts 18 s and the shared cooldown is 6 s, so two hawks plus the Arcane Shot window repeat every 18 s: hawk, hawk, Arcane Shot.' },
    { title: 'Why Bestial Wrath on cooldown', text: 'Warcraft Tavern says to use it on cooldown, and the pet deals 50% more damage for 18 s.', needs: ['Bestial Wrath'], basis: 'unchecked' },
    { title: 'Why Rapid Fire needs a living target', text: 'It lasts 15 s, so use it only if the target will live that long to get the full +40% attack speed.' },
  ],
  terms: [
    { term: 'Auto Shot', meaning: 'Your automatic ranged attack. It fires on its own while you stand still.' },
    { term: 'Pre-cast', meaning: 'Start a cast just before the enemy is pulled, so it lands the moment the fight starts.' },
  ],
  sources: [
    { name: 'Icy Veins Beast Mastery Hunter guide', url: 'https://www.icy-veins.com/wow-forever/beast-mastery-hunter-ranged-dps-pve-guide', usedFor: 'The order of the rotation, standing still' },
    { name: 'Warcraft Tavern Beast Mastery Hunter guide', url: 'https://www.warcrafttavern.com/forever/guides/beast-mastery-hunter/', usedFor: 'Opener, hawk rule' },
    { name: 'wowtbc.gg Beast Mastery Hunter guide', url: 'https://wowtbc.gg/warcraftforever/class-guides/beast-mastery-hunter/', usedFor: 'Second opinion' },
    { name: 'thott.bot', url: 'https://thott.bot', usedFor: 'Game-file spell data for Forever' },
  ],
  talentAssumption: 'The 31/20/0 Summon Hawk and Bestial Wrath build with Improved Stings, Rapid Killing and Unleashed Fury. Forever\'s hybrid trees cannot be imported yet.',
};
