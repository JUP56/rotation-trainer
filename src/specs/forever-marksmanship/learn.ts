import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Marksmanship Hunter (5/41/5 Sniper Shot build, no pet).
 * SimulationCraft does not support Forever; the rotation is WoWSims Forever's `turret` list (spec.ts RULE), checked
 * in docs/forever-marksmanship-research/README.md. Cast times, cooldowns and costs are from the game files via thott.bot.
 * Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-marksmanship',
  game: 'forever',
  title: 'Marksmanship Hunter (WoW Forever)',
  pitch: 'A ranged hunter who stands still and shoots, with no pet. Auto Shot is about 40% of your damage, and you fit Arcane Shot, Aimed Shot and a long Sniper Shot cast around it.',
  basics: [
    'Stand still. Auto Shot fires only when you do, and it keeps firing while you cast Aimed Shot or Sniper Shot.',
    'Keep Hunter\'s Mark and Serpent Sting up.',
    'Press from the top of the list each time: Arcane Shot, then Aimed Shot, then Sniper Shot when nothing else is ready.',
    'Use Rapid Fire when it is ready and the target will live 15 s.',
  ],
  resources: [
    { name: 'Mana', short: 'Sniper Shot and Aimed Shot are the big costs. Auto Shot costs nothing.', more: 'Efficiency makes shots and stings 15% cheaper and Rapid Recuperation lets half your regeneration run while you cast. The waits between cooldowns are what let mana recover.', basis: 'assumed' },
  ],
  spells: [
    { name: 'Hunter\'s Mark', role: 'upkeep', key: 'HM', short: 'First on the list. Lasts 2 minutes.' },
    { name: 'Serpent Sting', role: 'upkeep', key: 'SS', short: 'Put it back the moment it expires. It is instant, so use it on the move.', more: 'Improved Stings adds 20% damage. If the target dies stung you get Rapid Killing.', needs: ['Improved Stings'] },
    { name: 'Arcane Shot', role: 'filler', key: 'ARC', short: 'Instant, 4.5 s cooldown. The first shot in the list.', more: 'Improved Arcane Shot takes 1.5 s off its 6 s cooldown, which is why you press it about 37 times in a 3 minute fight.', needs: ['Improved Arcane Shot'] },
    { name: 'Aimed Shot', role: 'spender', key: 'AIM', short: 'A 2 s cast, 6 s cooldown. Auto Shot keeps firing while it casts.', more: 'It shares its cooldown with Multi-Shot, so on a pack Multi-Shot replaces it.' },
    { name: 'Sniper Shot', role: 'filler', key: 'SNP', short: 'A 4 s cast, 15 s cooldown. Start it only when no other shot is ready.', more: 'It has the least damage per second of casting, so it fills the gaps. It also adds 10 yards of range to your next 3 shots. Switching it off costs about 6.5% in the sims.', needs: ['Sniper Shot'] },
    { name: 'Multi-Shot', role: 'spender', key: 'MUL', short: 'Hits 3 targets. Off for one target; first in the list from two. Instant.' },
    { name: 'Volley', role: 'spender', key: 'VOL', short: 'A 6 s channel on a group of five or more.', basis: 'unchecked' },
    { name: 'Rapid Fire', role: 'cooldown', key: 'RF', short: '+40% attack speed for 15 s. Use if the target lives that long.', more: 'Rapid Killing (2/2) cuts its cooldown to about 3 minutes. Treat an on-use trinket as macroed into it.', needs: ['Rapid Killing'] },
    { name: 'Feign Death', role: 'defensive', key: 'DEF', short: 'Drops you out of combat when you are low and being hit.' },
    { name: 'Mana Potion', role: 'utility', key: 'MP', short: 'Drink under 20% mana. Off the global cooldown.' },
  ],
  auras: [
    { name: 'Hunter\'s Mark (debuff)', kind: 'debuff', short: 'On the target. A higher rank no longer stacks on a lower one.' },
    { name: 'Serpent Sting (debuff)', kind: 'debuff', short: 'The DoT on the target. Refresh it when it falls off.', where: 'The target\'s nameplate.' },
    { name: 'Deadly Aspects', kind: 'passive', short: 'Auto Shot sometimes raises your ranged attack speed by 30% for 12 s, while Aspect of the Hawk is on.', needs: ['Deadly Aspects'] },
    { name: 'Lone Wolf', kind: 'passive', short: '+20% damage while you have no pet.', needs: ['Lone Wolf'] },
  ],
  interactions: [
    { title: 'Two shared cooldowns', short: 'Aimed Shot shares its 6 s with Multi-Shot. Arcane Shot has its own 4.5 s.', more: 'Because Arcane Shot comes back sooner, it is pressed about twice as often as Aimed Shot in the sim (37 against 19 times in a 3 minute fight).', involves: ['Aimed Shot', 'Multi-Shot', 'Arcane Shot'] },
    { title: 'Casting while Auto Shot fires', short: 'Auto Shot keeps firing while Aimed Shot or Sniper Shot casts.', more: 'Blizzard\'s developer notes say so. It is why the 2 s and 4 s casts cost you nothing, and why you must stand still through them: moving cancels both the cast and the Auto Shot.', involves: ['Aimed Shot', 'Sniper Shot'] },
    { title: 'Why no pet', short: 'Lone Wolf gives +20% damage with no pet, and a pet adds about 1% to this build.', more: 'In WoWSims Forever the popular build does 870 DPS with a pet and 863 without. The sim\'s own preset keeps a pet and skips Lone Wolf (898); the trainer follows the popular build.', involves: ['Lone Wolf', 'Arcane Shot'] },
    { title: 'Stand still or weave', short: 'For this build, standing still is best for every weapon setup.', more: 'In the sims the stand-still list beat the weaving list by 3 to 5% with a two-hander.', involves: ['Aimed Shot', 'Sniper Shot'] },
  ],
  rotation: {
    idea: 'Mark and a pre-cast Sniper Shot before the pull. Then, from the top each time: Hunter\'s Mark, Serpent Sting, Arcane Shot, Aimed Shot, Sniper Shot. Rapid Fire when ready.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and Feign Death is ready', press: 'Feign Death', why: 'It drops you out of combat.', key: 'DEF' },
        { when: 'Mana is under 20% and a potion is ready', press: 'Mana Potion', why: 'Off the global cooldown.', key: 'MP' },
      ] },
      { title: 'Before the pull', steps: [
        { when: 'Hunter\'s Mark is missing', press: 'Hunter\'s Mark', why: 'It is the first line of the list.', key: 'HM' },
        { when: 'The mark is on and Sniper Shot is ready', press: 'Sniper Shot', why: 'Start it one cast early so it lands as the fight starts.', key: 'SNP' },
      ] },
      { title: 'In the fight, from the top', steps: [
        { when: 'Hunter\'s Mark has fallen off and the target lives 15 s+', press: 'Hunter\'s Mark', why: 'Check it before everything else.', key: 'HM' },
        { when: 'Rapid Fire is ready and the target lives 15 s+', press: 'Rapid Fire', why: 'So all 15 s land.', key: 'RF' },
        { when: 'Five or more enemies', press: 'Volley', why: 'The first line for a big group.', key: 'VOL', basis: 'unchecked' },
        { when: 'Two or more enemies and Multi-Shot is ready', press: 'Multi-Shot', why: 'It replaces Aimed Shot on a pack.', key: 'MUL' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'Put it back the moment it expires.', key: 'SS' },
        { when: 'Arcane Shot is ready', press: 'Arcane Shot', why: 'The first shot in the list.', key: 'ARC' },
        { when: 'Aimed Shot is ready', press: 'Aimed Shot', why: 'On cooldown; it costs you no Auto Shots.', key: 'AIM' },
        { when: 'Nothing else is ready', press: 'Sniper Shot', why: 'The least damage per second of casting, so it fills the gap.', key: 'SNP', needs: ['Sniper Shot'] },
        { when: 'Nothing is ready or worth the mana', press: 'Auto Shot (wait)', why: 'Stand still and keep Auto Shots going.', key: 'AA' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'Multi-Shot is ready on a pack', press: 'Multi-Shot', why: 'An instant.', key: 'MUL' },
        { when: 'Serpent Sting has fallen off', press: 'Serpent Sting', why: 'An instant.', key: 'SS' },
        { when: 'Arcane Shot is ready', press: 'Arcane Shot', why: 'An instant; then stop and stand still.', key: 'ARC' },
      ] },
    ],
  },
  whys: [
    { title: 'Why stand still', text: 'Auto Shot is about 40% of this build\'s damage in the sims, and it fires only while you stand still. Everything else on the list is an upkeep or a cooldown window.' },
    { title: 'Why Arcane Shot before Aimed Shot', text: 'The sim\'s list presses Arcane Shot first whenever both are ready. It is cheaper, instant and comes back every 4.5 s, so it is pressed about twice as often.' },
    { title: 'Why Sniper Shot is last', text: 'It does the least damage per second of casting among your shots, so the list starts it only when no other shot is ready. Its 4 s cast is the one that costs you the most if a better shot comes off cooldown in the middle.' },
    { title: 'Why Rapid Fire needs a living target', text: 'It lasts 15 s, so use it only if the target will live that long to get the full +40% attack speed.' },
  ],
  terms: [
    { term: 'Auto Shot', meaning: 'Your automatic ranged attack. It fires on its own while you stand still, and keeps firing while you cast.' },
    { term: 'Pre-cast', meaning: 'Start a cast just before the enemy is pulled, so it lands the moment the fight starts.' },
  ],
  sources: [
    { name: 'WoWSims Forever Hunter rotations', url: 'https://github.com/wowsims/forever', usedFor: 'The priority list (turret) and what each switch is worth' },
    { name: 'thott.bot', url: 'https://thott.bot', usedFor: 'Game-file spell data and the popular Marksmanship builds' },
    { name: 'Blizzard: Forever class deep dive, Hunter and Druid', url: 'https://worldofwarcraft.blizzard.com/en-us/news/24301515/world-of-warcraft-forever-class-deep-dives-hunter-and-druid', usedFor: 'The Marksmanship talent changes' },
  ],
  talentAssumption: 'The 5/41/5 Sniper Shot build with Improved Arcane Shot, Efficiency and Lone Wolf (no pet). Forever\'s hybrid trees cannot be imported yet.',
};
