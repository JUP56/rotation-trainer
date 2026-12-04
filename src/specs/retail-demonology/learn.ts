import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for Demonology Warlock (Diabolist). The rotation follows SimulationCraft's Demonology list
 * (warlock_demonology.simc, midnight branch: the `diabolist` branch) and the trainer's `decide()`; costs, cast times and
 * cooldowns come from SimC's spell data. `needs` lists the talents a line depends on.
 */
export const learn: LearnContent = {
  spec: 'retail-demonology',
  game: 'retail',
  title: 'Demonology Warlock (Diabolist)',
  pitch: 'A summoner. You fill the screen with imps and demons, then call a huge Demonic Tyrant that makes all of them hit harder.',
  basics: [
    'Shadow Bolt and Demonbolt build Soul Shards. Hand of Gul\'dan spends 3 for imps.',
    'Call Dreadstalkers whenever it is ready. Its pair of hounds gives you Demonbolt Cores.',
    'Every minute, at 5 shards, summon Demonic Tyrant. More imps out means a bigger Tyrant.',
    'Two buttons change shape: Shadow Bolt and Hand of Gul\'dan, when Diabolic Ritual rewards you.',
  ],
  resources: [
    { name: 'Soul Shards', short: 'Five pips. Shadow Bolt gives 1, Demonbolt 2, Infernal Bolt 3; Hand of Gul\'dan costs 3.', more: 'Capping at 5 wastes shards, so spend at 5. Summon Demonic Tyrant wants all 5 so Hand of Gul\'dan can follow at once.' },
    { name: 'Wild Imps', short: 'Each Hand of Gul\'dan summons 3 of them. They fire a few Fel Firebolts and fade.', more: 'The imp counter on the trainer shows how many are out. Implosion uses 6 of them, and Demonic Tyrant is 10% stronger for each one out.' },
    { name: 'Demonic Core', short: 'Up to 4. Makes Demonbolt instant and gives it extra damage.', more: 'You get one when Dreadstalkers fade, and a 10% chance each time an imp fades or is imploded.', needs: ['Demoniac'] },
    { name: 'Diabolic Ritual', short: 'A 20 s countdown that every shard you spend shortens. At zero you get a Demonic Art.', more: 'The Art rotates through three demons: Overlord, Mother of Chaos, Pit Lord. The next Hand of Gul\'dan calls it, and your casts are faster until then.', needs: ['Diabolic Ritual'], basis: 'assumed' },
  ],
  spells: [
    { name: 'Shadow Bolt', role: 'filler', key: 'SB', short: 'Your filler. 1 Soul Shard.', more: 'It turns into Infernal Bolt when Mother of Chaos lights it up.' },
    { name: 'Infernal Bolt', role: 'builder', key: 'IB', short: 'Shadow Bolt after Mother of Chaos. Gives 3 Soul Shards.', needs: ['Secrets of the Coven'] },
    { name: 'Demonbolt', role: 'builder', key: 'DB', short: 'Instant with a Demonic Core. Gives 2 shards.', more: 'It needs a Core. Without one it is a 4.5 s cast, so do not press it then.', needs: ['Demoniac'] },
    { name: 'Hand of Gul\'dan', role: 'spender', key: 'HOG', short: 'Spends 3 shards: a meteor and 3 Wild Imps.', more: 'It turns into Ruination when a Pit Lord lights it up. Each shard spent also shortens Diabolic Ritual.' },
    { name: 'Ruination', role: 'spender', key: 'RUIN', short: 'Hand of Gul\'dan after a Pit Lord. No shards, a bigger meteor.', needs: ['Ruination'] },
    { name: 'Call Dreadstalkers', role: 'cooldown', key: 'DS', short: 'Two hounds for 12 s. Free and instant. 20 s cooldown.', more: 'They give a Demonic Core when they fade. Hold it a moment if it would leave Demonic Tyrant just out of reach.', needs: ['Call Dreadstalkers'] },
    { name: 'Implosion', role: 'spender', key: 'IMPL', short: 'Blows up 6 imps at the target. 15 s cooldown.', more: 'The trainer does it at 6+ imps, on packs or with To Hell and Back.', needs: ['Implosion'] },
    { name: 'Summon Demonic Tyrant', role: 'cooldown', key: 'TYR', short: 'Your big cooldown. 60 s. Cast it at 5 shards.', more: 'It lasts 20 s and gets 10% stronger for each imp and Dreadstalker out. Use your potion and trinkets with it.', needs: ['Summon Demonic Tyrant'] },
    { name: 'Grimoire: Imp Lord', role: 'cooldown', key: 'GRIM', short: 'One shard. A 20 s demon helper. 2 minute cooldown.', needs: ['Grimoire: Imp Lord'] },
    { name: 'Power Siphon', role: 'cooldown', key: 'PS', short: 'Turns 2 imps into 2 Demonic Cores. 30 s cooldown.', more: 'Only in builds that take it instead of Implosion.', needs: ['Power Siphon'] },
    { name: 'Summon Doomguard', role: 'cooldown', key: 'DG', short: 'A 12 s demon. Each Core you spend shortens its cooldown.', needs: ['Summon Doomguard'] },
    { name: 'Spell Lock', role: 'interrupt', key: 'SL', short: 'Your Felhunter interrupts a cast. Off the global cooldown.' },
    { name: 'Unending Resolve', role: 'defensive', key: 'UR', short: 'Takes 40% less damage for 8 s. Off the global cooldown.' },
    { name: 'Burning Rush', role: 'movement', short: 'Faster movement, and it costs you health. Cancel it when done.' },
    { name: 'Demonic Circle', role: 'movement', short: 'Teleport back to a circle you placed.' },
    { name: 'Shadowfury', role: 'utility', short: 'A short stun on nearby enemies.' },
  ],
  auras: [
    { name: 'Demonic Core (buff)', kind: 'proc', short: 'Your next Demonbolt is instant and stronger.', more: 'It stacks to 4. Keep spending them: they are your best builder.', needs: ['Demoniac'], where: 'Pink arcs beside your bars, with the stack count.' },
    { name: 'Demonic Tyrant (buff)', kind: 'buff', short: 'The Tyrant is out: 20 s. You also get 8% haste.', needs: ['Summon Demonic Tyrant'], where: 'The long bar under your resources.' },
    { name: 'Dominion of Argus', kind: 'buff', short: 'A 15 s portal after Tyrant. Hand of Gul\'dan gives a shard back.', more: 'Every second Hand of Gul\'dan also calls a demon to help for 10 s.', needs: ['Dominion of Argus'] },
    { name: 'Ruination (proc)', kind: 'proc', short: 'Your Hand of Gul\'dan button is now Ruination. Cast it.', needs: ['Ruination'], where: 'A dome on top of the bars.' },
    { name: 'Infernal Bolt (proc)', kind: 'proc', short: 'Your Shadow Bolt button is now Infernal Bolt.', needs: ['Secrets of the Coven'], where: 'Arcs on the outer edges of the bars.' },
    { name: 'Demonic Art', kind: 'proc', short: 'The next Hand of Gul\'dan or Ruination calls a Diabolic demon. Casts are faster.', needs: ['Diabolic Ritual'], basis: 'assumed' },
    { name: 'Doom', kind: 'debuff', short: 'A delayed hit on the target. Demonbolt with a Core puts it on.', needs: ['Doom'], where: 'The target\'s nameplate.' },
  ],
  interactions: [
    { title: 'Demonic Tyrant and your army', short: 'Tyrant is 10% stronger for every imp and Dreadstalker out. Fill the field first.', more: 'Call Dreadstalkers and some Hand of Gul\'dans just before it. Right after, spend shards on Hand of Gul\'dan to keep imps coming.', involves: ['Summon Demonic Tyrant', 'Wild Imps', 'Call Dreadstalkers', 'Hand of Gul\'dan'], needs: ['Summon Demonic Tyrant'] },
    { title: 'The Diabolic Ritual cycle', short: 'Spend shards, the ritual ends, a Demonic Art appears, the next Hand of Gul\'dan calls a demon.', more: 'Mother of Chaos gives Infernal Bolt, the Pit Lord gives Ruination, and the Overlord is a bonus hit. It runs in that order over and over.', involves: ['Diabolic Ritual', 'Demonic Art', 'Infernal Bolt (proc)', 'Ruination (proc)'], needs: ['Diabolic Ritual'], basis: 'assumed' },
    { title: 'Dreadstalkers and Demonic Cores', short: 'Every pair of hounds gives you a Demonic Core when it ends.', more: 'So Call Dreadstalkers every 20 s keeps Demonbolt supplied. Imps add a few more.', involves: ['Call Dreadstalkers', 'Demonic Core', 'Demonbolt'], needs: ['Demoniac'] },
    { title: 'Dreadstalker timing and Reign of Tyranny', short: 'Tyrant adds 15 s to the hounds, so cast them when Tyrant is close.', more: 'SimC holds Call Dreadstalkers when Tyrant is 12 to 20 s away, so the hounds are not wasted just before it.', involves: ['Call Dreadstalkers', 'Summon Demonic Tyrant'], needs: ['Reign of Tyranny'] },
  ],
  rotation: {
    idea: 'Keep Dreadstalkers and Grimoire up, build shards with Shadow Bolt and Demonbolt, spend them on Hand of Gul\'dan, and call Tyrant at 5 shards.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and you are being hit', press: 'Unending Resolve', why: 'It is off the global cooldown.', key: 'UR' },
        { when: 'An enemy is casting and Spell Lock is ready', press: 'Spell Lock', why: 'Stop the cast.', key: 'SL' },
      ] },
      { title: 'Cooldowns and big spells', steps: [
        { when: 'Power Siphon is ready, you have 0 or 1 Core and an imp', press: 'Power Siphon', why: 'Imps become Demonic Cores.', key: 'PS', needs: ['Power Siphon'] },
        { when: 'Dominion of Argus is open and you have 3 shards', press: 'Hand of Gul\'dan', why: 'A demon joins you and a shard comes back.', key: 'HOG', needs: ['Dominion of Argus'] },
        { when: 'Grimoire: Imp Lord is ready', press: 'Grimoire: Imp Lord', why: 'A 20 s demon for one shard.', key: 'GRIM', needs: ['Grimoire: Imp Lord'] },
        { when: 'Call Dreadstalkers is ready (and Tyrant is not 12 to 20 s away)', press: 'Call Dreadstalkers', why: 'Free and instant. Gives a Core later.', key: 'DS', needs: ['Call Dreadstalkers'] },
        { when: 'Demonic Tyrant is ready and you have 5 shards', press: 'Summon Demonic Tyrant', why: 'Then spend shards on Hand of Gul\'dan.', key: 'TYR', needs: ['Summon Demonic Tyrant'] },
        { when: '6+ imps and Implosion is ready, on 3+ enemies or with To Hell and Back', press: 'Implosion', why: 'Six imps explode at once.', key: 'IMPL', needs: ['Implosion'] },
      ] },
      { title: 'Spending and building', steps: [
        { when: 'Ruination is lit up', press: 'Ruination', why: 'Free, and it summons imps.', key: 'RUIN', needs: ['Ruination'] },
        { when: '3+ shards and Tyrant is more than 5 s away, or you have 5', press: 'Hand of Gul\'dan', why: 'Three imps and Diabolic Ritual progress.', key: 'HOG' },
        { when: 'Infernal Bolt is lit up and you have under 3 shards', press: 'Infernal Bolt', why: '3 shards in one cast.', key: 'IB', needs: ['Secrets of the Coven'] },
        { when: 'You have a Demonic Core and under 4 shards', press: 'Demonbolt', why: 'Instant, 2 shards.', key: 'DB', needs: ['Demoniac'] },
        { when: 'Nothing else applies', press: 'Shadow Bolt', why: 'Your filler.', key: 'SB' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'You must move', press: 'Demonbolt, Call Dreadstalkers or Implosion', why: 'These are instant. Shadow Bolt and Hand of Gul\'dan are not.', key: 'DB' },
        { when: 'None of those is available', press: 'Just move', why: 'There is no instant filler. Burning Rush helps.', key: 'MOVE' },
      ] },
    ],
  },
  whys: [
    { title: 'Why wait for 5 shards before Tyrant', text: 'SimC summons Demonic Tyrant only at 5 shards. Right after it you want to cast Hand of Gul\'dan several times in a row, with Dominion of Argus giving shards back. Casting it at 3 shards leaves you short in the strongest window.', needs: ['Summon Demonic Tyrant'] },
    { title: 'Why Hand of Gul\'dan is the main spender', text: 'It spends 3 shards for 3 imps, and every imp is a bit of damage plus a chance at a Core. During Tyrant each imp also makes it hit 10% harder. It is also what moves Diabolic Ritual along.' },
    { title: 'Why Call Dreadstalkers is held sometimes', text: 'With Reign of Tyranny, Tyrant extends the hounds by 15 s. If you cast them when Tyrant is 12 to 20 s away, they would fade just before it. Waiting a moment puts them inside the window.', needs: ['Reign of Tyranny', 'Call Dreadstalkers'] },
    { title: 'Why Demonic Core is worth spending fast', text: 'You can hold 4, but each Core is an instant Demonbolt with 2 shards, and a full stack wastes the next one. Spend them whenever you are under 4 shards.', needs: ['Demoniac'] },
    { title: 'Why trainer damage runs below SimC', text: 'SimC knows exactly how many imps are out and fires Implosion the moment it can. A real player has to read an imp counter, and that is slower. Real damage runs a little below the sim.' },
  ],
  terms: [
    { term: 'Diabolist', meaning: 'The hero tree this trainer teaches. The other tree, Soul Harvester, is not covered yet.' },
    { term: 'Wild Imp', meaning: 'A small demon from Hand of Gul\'dan. It casts a few Fel Firebolts and fades.' },
    { term: 'Dreadstalkers', meaning: 'Two hounds from Call Dreadstalkers that bite for 12 s.' },
  ],
  sources: [
    { name: 'SimulationCraft Demonology Warlock action list', url: 'https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/warlock_demonology.simc', usedFor: 'Priority order for the Diabolist branch' },
    { name: 'SimulationCraft spell data', url: 'https://github.com/simulationcraft/simc/tree/midnight/engine/dbc', usedFor: 'Shard costs, cast times, cooldowns, durations' },
    { name: 'Talent Anvil: popular Demonology builds', url: 'https://talentanvil.com', usedFor: 'The default build the text assumes' },
  ],
  talentAssumption: 'The popular Diabolist Mythic+ build: Implosion (not Power Siphon), Grimoire: Imp Lord, Dominion of Argus, Reign of Tyranny, To Hell and Back, Ruination and Secrets of the Coven. Power Siphon, Summon Doomguard and Doom lines appear when your imported build has them. Soul Harvester needs its own rotation.',
};
