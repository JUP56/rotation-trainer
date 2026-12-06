import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Assassination Rogue (31/19/1 Mutilate build with two daggers).
 * SimulationCraft does not support Forever; the rotation is the trainer's rules (spec.ts RULE) from Icy Veins, Method, Warcraft
 * Tavern and wowtbc.gg. Shank, Mutilate, Rupture and Slice and Dice are checked against thott.bot (docs/audit-2026-12-03.md).
 * Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-assassination',
  game: 'forever',
  title: 'Assassination Rogue (WoW Forever)',
  pitch: 'A poison-and-dagger rogue who stabs with Mutilate, keeps bleeds and Slice and Dice up, and finishes with a Cold Blood Eviscerate.',
  basics: [
    'Open from Stealth with Garrote. Keep Slice and Dice on you.',
    'Build with Mutilate. Use Sinister Strike at 4 points so none are wasted.',
    'At 5 points: Expose Armor if needed, Rupture if the target lives, then Cold Blood into Eviscerate.',
    'Energy is the limit, so pool for the right press and never cap.',
  ],
  resources: [
    { name: 'Energy', short: 'Your limit. A normal cycle costs about 180; regeneration is 10 per second.', more: 'Shank returns a net 20 every 10 s, and a 5-point finisher returns 25 with Relentless Strikes. Thistle Tea refills you when you run dry.', basis: 'assumed' },
    { name: 'Combo points', short: 'Up to 5. Mutilate gives 2. Finish at 5 almost always.', more: 'Combo points vanish with the target. Slice and Dice with 1 to 3 points is the exception, because letting it fall costs more.' },
  ],
  spells: [
    { name: 'Mutilate', role: 'builder', key: 'MUT', short: '60 energy, 2 combo points. Needs daggers. Your builder.', more: 'A third point on a crit with Seal Fate, and +20% against a poisoned target.', needs: ['Seal Fate'] },
    { name: 'Sinister Strike', role: 'builder', key: 'SS', short: 'Gives exactly 1 point. Use it at 4 points to reach 5.', more: '40 energy with Efficient Strikes. Mutilate\'s 2 points would waste one at 4.', needs: ['Efficient Strikes'] },
    { name: 'Shank', role: 'builder', key: 'SHK', short: 'Costs 5, gives 25 energy back. Use it when below 70 energy.', more: 'Venom makes your poisons hit 30% harder for 6 s. It gives no combo point in this build, so it is an energy button.', needs: ['Venom'] },
    { name: 'Garrote', role: 'upkeep', key: 'GAR', short: 'The Stealth opener on a long fight. A bleed lasting 27 s.', more: '50 energy, from behind, with Blood Splatter for the long duration.', needs: ['Blood Splatter'] },
    { name: 'Ambush', role: 'spender', key: 'AMB', short: 'The Stealth opener on a short-lived target. Needs a dagger.', more: 'A big upfront hit, 60 energy.' },
    { name: 'Slice and Dice', role: 'upkeep', key: 'SND', short: 'Keep it on you always. Refresh it with as few as 1 point.' },
    { name: 'Rupture', role: 'upkeep', key: 'RUP', short: 'A 5-point bleed, 22 s with Blood Splatter. Keep it up if the target lives.', needs: ['Blood Splatter'] },
    { name: 'Expose Armor', role: 'upkeep', key: 'EXP', short: '25 energy, 30 s. Skip it if a Warrior has already lowered armor.', more: 'It is about as strong as 5 Sunder Armors.' },
    { name: 'Cold Blood', role: 'cooldown', key: 'CB', short: 'Your next Eviscerate is a guaranteed crit. Off the global cooldown.', needs: ['Cold Blood'] },
    { name: 'Eviscerate', role: 'spender', key: 'EVI', short: 'Your 5-point finisher. 20 energy with Flawless Execution.', more: 'Relentless Strikes gives 25 energy back at 5 points, so it is nearly free.', needs: ['Flawless Execution', 'Relentless Strikes'] },
    { name: 'Thistle Tea', role: 'cooldown', key: 'TEA', short: '+100 energy, off the global cooldown. Use under 30 energy.', more: 'It has a 5 minute cooldown. The trainer\'s under-30 threshold is its own line.' },
    { name: 'Kick', role: 'interrupt', key: 'KICK', short: 'Interrupt. 25 energy, off the global cooldown.' },
    { name: 'Evasion and Feint', role: 'defensive', key: 'DEF', short: '+50% dodge, then Feint to drop threat. Then a potion.' },
  ],
  auras: [
    { name: 'Slice and Dice (buff)', kind: 'buff', short: 'On you. Refresh at 5 points with under 5 s left.' },
    { name: 'Rupture (bleed)', kind: 'debuff', short: 'On the target. Reapply with under 4 s left.', where: 'The target\'s nameplate.' },
    { name: 'Poisons', kind: 'debuff', short: 'On your daggers. Mutilate hits a poisoned target 20% harder.', where: 'The target\'s nameplate.' },
    { name: 'Venom', kind: 'buff', short: 'From Shank. Poisons hit 30% harder for 6 s.', needs: ['Venom'] },
    { name: 'Relentless Strikes', kind: 'passive', short: 'A 5-point finisher restores 25 energy.', more: '20% chance per combo point, so 100% at 5. A 3-point finisher only has 60%.', needs: ['Relentless Strikes'] },
    { name: 'Seal Fate', kind: 'passive', short: 'A Mutilate crit adds a third combo point.', needs: ['Seal Fate'] },
  ],
  interactions: [
    { title: 'What you wield decides your builder', short: 'Mutilate needs a dagger in both hands, Ambush one in your main hand. With a slow weapon, build with Sinister Strike.', more: 'Set your weapons on the Talent build tab. WoWSims has no Assassination list for non-dagger weapons, so the trainer\'s advice for them is approximate, not verified.', involves: ['Mutilate', 'Ambush', 'Sinister Strike'] },
    { title: 'Four points: Sinister Strike', short: 'Mutilate would waste a point, so Sinister Strike takes you to 5.', involves: ['Mutilate', 'Sinister Strike'] },
    { title: 'Cold Blood and Eviscerate', short: 'Press Cold Blood first, then Eviscerate for a guaranteed crit.', involves: ['Cold Blood', 'Eviscerate'], needs: ['Cold Blood'] },
    { title: 'Shank and Venom', short: 'Shank refunds energy and powers up your poisons.', involves: ['Shank', 'Venom', 'Poisons'], needs: ['Venom'] },
    { title: 'Finishing at 5 and Relentless Strikes', short: 'A 5-point finisher gives 25 energy back, so it is nearly free.', involves: ['Eviscerate', 'Relentless Strikes'], needs: ['Relentless Strikes'] },
  ],
  rotation: {
    idea: 'Stealth opener, keep Slice and Dice up, Mutilate to build and Sinister Strike at 4. At 5 points, Rupture if the target lives, then Cold Blood into Eviscerate. Pool energy when the right press costs more than you have.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while hit', press: 'Evasion, then Feint, then a potion', why: 'Damage can wait two seconds.', key: 'DEF' },
        { when: 'You are out of range', press: 'Move back (Sprint if far)', why: 'Energy keeps regenerating while you run.', key: 'MOVE' },
        { when: 'An enemy is casting and Kick is ready', press: 'Kick', why: 'It is off the global cooldown.', key: 'KICK' },
      ] },
      { title: 'From Stealth', steps: [
        { when: 'The target will live a while', press: 'Garrote', why: 'Icy Veins and wowtbc both open this way.', key: 'GAR' },
        { when: 'The target dies within about 9 s', press: 'Ambush', why: 'A bleed would not finish.', key: 'AMB' },
      ] },
      { title: 'In the fight, from the top', steps: [
        { when: 'Thistle Tea is ready and energy is under 30', press: 'Thistle Tea', why: 'A full bar is nearly two more Mutilates.', key: 'TEA', basis: 'assumed' },
        { when: 'Slice and Dice is down and you have a point', press: 'Slice and Dice', why: 'Every guide keeps it on at all times.', key: 'SND' },
        { when: 'Shank is ready and energy is under 70', press: 'Shank', why: 'Net +20 energy and Venom.', key: 'SHK' },
        { when: '5 points, no armor debuff, target lives 15 s+', press: 'Expose Armor', why: 'About 5 Sunder Armors.', key: 'EXP' },
        { when: '5 points and Slice and Dice under 5 s', press: 'Slice and Dice', why: 'Refresh at full length.', key: 'SND' },
        { when: '5 points and Rupture is missing, target lives 12 s+', press: 'Rupture', why: 'Keep it up if the target survives.', key: 'RUP' },
        { when: '5 points and Cold Blood is ready', press: 'Cold Blood, then Eviscerate', why: 'A guaranteed crit.', key: 'CB', needs: ['Cold Blood'] },
        { when: '5 points, Slice and Dice and Rupture healthy', press: 'Eviscerate', why: 'Nearly free with Relentless Strikes.', key: 'EVI' },
        { when: '4 points', press: 'Sinister Strike', why: 'Exactly 1 point, taking you to 5.', key: 'SS' },
        { when: 'Nothing else applies', press: 'Mutilate', why: 'Your builder. Needs daggers.', key: 'MUT' },
      ] },
      { title: 'Short fights', steps: [
        { when: '5 points on a target that dies in under 12 s', press: 'Eviscerate', why: 'Rupture would not finish.', key: 'EVI' },
      ] },
    ],
  },
  whys: [
    { title: 'Why energy is the limit', text: 'A 5-point cycle costs two Mutilates, a Sinister Strike and an Eviscerate: 180 energy. Regeneration is 10 per second, so every point of energy should go to what pays most and none should overflow.' },
    { title: 'Why Shank is special', text: 'It costs 5 and gives 25 back, a net 20 every 10 s. In this build it gives no combo point, so it is purely an energy button. Use it below 70 energy.', needs: ['Venom'] },
    { title: 'Why finish at 5', text: 'Finishers scale with points, and Relentless Strikes only guarantees its 25 energy at 5 points. A 3-point finisher has just a 60% chance.', needs: ['Relentless Strikes'] },
    { title: 'Why Sinister Strike at 4', text: 'Mutilate gives 2 points, so at 4 one would be wasted. Sinister Strike gives exactly 1. Warcraft Tavern\'s advice, and what Efficient Strikes is for.', needs: ['Efficient Strikes'] },
    { title: 'Why not fill with a weaker builder', text: 'If Mutilate is right and you have 45 energy, a 40-energy Sinister Strike gives half the points and delays the Mutilate. Waiting 1.5 s costs nothing.', basis: 'assumed' },
  ],
  terms: [
    { term: 'Poison', meaning: 'A coating on your daggers that applies damage or effects on hit.' },
    { term: 'Finisher', meaning: 'A spender that scales with combo points, such as Rupture and Eviscerate.' },
  ],
  sources: [
    { name: 'Warcraft Tavern Assassination Rogue guide', url: 'https://www.warcrafttavern.com/forever/guides/assassination-rogue/', usedFor: 'Sinister Strike at 4, Ambush opener' },
    { name: 'wowtbc.gg Assassination Rogue guide', url: 'https://wowtbc.gg/warcraftforever/class-guides/assassination-rogue/', usedFor: 'Shank threshold, Garrote opener' },
    { name: 'Mobalytics Assassination Rogue guide', url: 'https://mobalytics.gg/wow-forever/classes/assassination-rogue-guide', usedFor: 'Thistle Tea cooldown' },
    { name: 'thott.bot', url: 'https://thott.bot/', usedFor: 'Game-file spell data for Forever' },
  ],
  talentAssumption: 'The 31/19/1 Mutilate build with two daggers, including Seal Fate, Venom, Efficient Strikes, Relentless Strikes, Flawless Execution and Cold Blood. Forever\'s hybrid trees cannot be imported yet.',
};
