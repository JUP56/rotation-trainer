import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Subtlety Rogue (12/8/31 Hemorrhage and Death Mark bleed build with daggers).
 * SimulationCraft does not support Forever; the rotation is the trainer's rules (spec.ts RULE) from Warcraft Tavern, Kami Labs
 * and ConquestCapped. Ghostly Strike, Death Mark and Premeditation are not yet checked against game files
 * (docs/audit-2026-12-03.md). Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-rogue',
  game: 'forever',
  title: 'Subtlety Rogue (WoW Forever)',
  pitch: 'A dagger rogue who keeps bleeds ticking, then cashes them in all at once with Death Mark.',
  basics: [
    'Open from Stealth with Premeditation and Garrote.',
    'Keep Slice and Dice on you; Rupture, Garrote and Hemorrhage on the target.',
    'Build points with Hemorrhage, Shank and Premeditation.',
    'At 5 points with everything ticking, pool energy and cast Death Mark.',
  ],
  resources: [
    { name: 'Energy', short: 'Up to 100 (110 with Vigor). Builders cost more than you earn per global cooldown.', more: 'About 10 per second, which haste does not speed up. Wait for the right press rather than filling, and never cap. The one time you sit near the cap is right before Death Mark.', basis: 'assumed' },
    { name: 'Combo points', short: 'Up to 5. Builders add them; Rupture, Slice and Dice, Eviscerate and Death Mark use them.', more: 'They vanish with the target, so spend them before it dies.' },
  ],
  spells: [
    { name: 'Hemorrhage', role: 'builder', key: 'HEM', short: 'Your filler and builder. Makes your bleeds hit 15% harder for 15 s.', more: 'It costs 30 energy with Efficient Strikes.', needs: ['Efficient Strikes'] },
    { name: 'Shank', role: 'builder', key: 'SHK', short: 'Costs 5, gives 25 energy back. Never at 4 or 5 points.', more: 'With Boot Knife it gives 2 combo points too. It is the best energy in the game.', needs: ['Boot Knife'] },
    { name: 'Premeditation', role: 'builder', key: 'PRE', short: '2 free combo points. Use it on cooldown at 3 points or fewer.', needs: ['Premeditation'], basis: 'unchecked' },
    { name: 'Garrote', role: 'upkeep', key: 'GAR', short: 'An opener bleed from Stealth. Lasts 27 s with Blood Splatter.', more: 'Dirty Deeds makes it cost 30 energy. Initiative gives 2 combo points.', needs: ['Blood Splatter', 'Dirty Deeds'] },
    { name: 'Ambush', role: 'spender', key: 'AMB', short: 'A big upfront hit. Opener on a short-lived target, or in a Ghostly window.', more: 'Improved Ambush adds +45% crit.', needs: ['Improved Ambush'] },
    { name: 'Slice and Dice', role: 'upkeep', key: 'SND', short: '+30% attack speed. Keep it on you at all times.', more: 'Your white hits are the biggest single slice of a Subtlety rogue\'s damage.' },
    { name: 'Rupture', role: 'upkeep', key: 'RUP', short: 'A 5-point bleed, 22 s with Blood Splatter. Keep it on the target.', needs: ['Blood Splatter'] },
    { name: 'Death Mark', role: 'cooldown', key: 'DM', short: 'Stores 60% of your damage for 6 s, then releases it. Bleeds count double.', more: 'Pool energy first, since it only stores what you do during its 6 s.', needs: ['Death Mark'], basis: 'unchecked' },
    { name: 'Ghostly Strike', role: 'cooldown', key: 'GS', short: 'Opens a 7 s window where Garrote or Ambush work without Stealth.', needs: ['Ghostly Strike'], basis: 'unchecked' },
    { name: 'Eviscerate', role: 'spender', key: 'EVI', short: 'A 5-point finisher. Spend points so none are wasted.' },
    { name: 'Thistle Tea', role: 'cooldown', key: 'TEA', short: '+100 energy, off the global cooldown. Use it mid Death Mark.' },
    { name: 'Kick', role: 'interrupt', key: 'KICK', short: 'Interrupt. 25 energy, off the global cooldown.' },
    { name: 'Evasion and Feint', role: 'defensive', key: 'DEF', short: '+50% dodge, then Feint to drop threat. Then a potion.' },
  ],
  auras: [
    { name: 'Slice and Dice (buff)', kind: 'buff', short: 'On you. Refresh at 5 points with under 5 s left.' },
    { name: 'Rupture (bleed)', kind: 'debuff', short: 'On the target. Reapply with under 4 s left.', where: 'The target\'s nameplate.' },
    { name: 'Garrote (bleed)', kind: 'debuff', short: 'On the target. Reapply with under 6 s in a Ghostly window.', where: 'The target\'s nameplate.' },
    { name: 'Hemorrhage (debuff)', kind: 'debuff', short: 'Boosts your Rupture and Garrote. Reapply with under 3 s.', where: 'The target\'s nameplate.' },
    { name: 'Death Mark (storing)', kind: 'buff', short: 'For 6 s everything you do is stored, then released.', needs: ['Death Mark'], basis: 'unchecked' },
    { name: 'Ghostly window', kind: 'buff', short: '7 s where Garrote and Ambush work without Stealth.', needs: ['Ghostly Strike'], basis: 'unchecked' },
    { name: 'Serrated Blades', kind: 'passive', short: 'Rupture gets +30%.', needs: ['Serrated Blades'] },
  ],
  interactions: [
    { title: 'Death Mark and bleeds', short: 'Bleed ticks inside Death Mark count double. Keep them rolling first.', involves: ['Death Mark (storing)', 'Rupture (bleed)', 'Garrote (bleed)'], needs: ['Death Mark'], basis: 'unchecked' },
    { title: 'Pooling before Death Mark', short: 'Go in near full energy so you can fit more presses inside.', more: 'Ghostly Strike, Shank, Ambush and Eviscerate all fit in the 6 s. Thistle Tea refills you halfway.', involves: ['Death Mark', 'Ghostly Strike', 'Shank', 'Thistle Tea'], basis: 'unchecked' },
    { title: 'Ghostly Strike opens Ambush', short: 'Ambush and Garrote work without Stealth for 7 s after it.', involves: ['Ghostly Strike', 'Ambush', 'Garrote'], needs: ['Ghostly Strike'], basis: 'unchecked' },
    { title: 'Hemorrhage boosts bleeds', short: 'Hemorrhage makes Rupture and Garrote hit 15% harder.', involves: ['Hemorrhage', 'Rupture', 'Garrote'] },
  ],
  rotation: {
    idea: 'Stealth opener, then keep Slice and Dice and the three debuffs rolling. Build with Hemorrhage, Shank and Premeditation. At 5 points with energy pooled, Death Mark and fill it.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while hit', press: 'Evasion, then Feint, then a potion', why: 'Damage can wait two seconds.', key: 'DEF' },
        { when: 'You are out of range', press: 'Move back (Sprint if far)', why: 'Energy keeps regenerating while you run.', key: 'MOVE' },
        { when: 'An enemy is casting and Kick is ready', press: 'Kick', why: 'It is off the global cooldown.', key: 'KICK' },
      ] },
      { title: 'From Stealth', steps: [
        { when: 'Premeditation is ready', press: 'Premeditation', why: '2 free combo points that do not break Stealth.', key: 'PRE', basis: 'unchecked' },
        { when: 'The target will live a while', press: 'Garrote', why: 'A long bleed at 4 combo points.', key: 'GAR' },
        { when: 'The target dies within about 9 s', press: 'Ambush', why: 'A bleed would not finish ticking.', key: 'AMB' },
      ] },
      { title: 'In the fight, from the top', steps: [
        { when: 'Death Mark is storing and you are low on energy', press: 'Thistle Tea', why: 'Every point of it is spent inside the Mark.', key: 'TEA' },
        { when: 'Slice and Dice is down and you have points', press: 'Slice and Dice', why: '+30% attack speed.', key: 'SND' },
        { when: 'Shank is ready and you are at 3 points or fewer', press: 'Shank', why: 'Net +20 energy.', key: 'SHK' },
        { when: 'Premeditation is ready and you are at 3 points or fewer', press: 'Premeditation', why: 'Free combo points.', key: 'PRE', basis: 'unchecked' },
        { when: '5 points and Rupture is missing or under 4 s', press: 'Rupture', why: 'Target must live 12 s+.', key: 'RUP' },
        { when: '5 points, all bleeds up, energy pooled', press: 'Death Mark', why: 'Stores 60% of your damage for 6 s.', key: 'DM', needs: ['Death Mark'], basis: 'unchecked' },
        { when: '5 points and Slice and Dice under 5 s', press: 'Slice and Dice', why: 'At full length, not later with fewer points.', key: 'SND' },
        { when: '5 points, all healthy, Death Mark unavailable', press: 'Eviscerate', why: 'Sitting at 5 points wastes the next points.', key: 'EVI' },
        { when: 'Ghostly window is open and Garrote is low', press: 'Garrote', why: 'Reapply without Stealth.', key: 'GAR', needs: ['Ghostly Strike'], basis: 'unchecked' },
        { when: 'Ghostly window is open and Garrote is healthy', press: 'Ambush', why: 'Your biggest single hit.', key: 'AMB', needs: ['Ghostly Strike'], basis: 'unchecked' },
        { when: 'Ghostly Strike is ready and you need the window', press: 'Ghostly Strike', why: 'Garrote is low or Death Mark is storing.', key: 'GS', needs: ['Ghostly Strike'], basis: 'unchecked' },
        { when: 'Hemorrhage debuff is under 3 s', press: 'Hemorrhage', why: 'Keeps the bleed boost rolling.', key: 'HEM' },
        { when: 'Nothing else applies', press: 'Hemorrhage', why: 'Your builder.', key: 'HEM' },
      ] },
      { title: 'Short fights', steps: [
        { when: '5 points on a target that dies in under 12 s', press: 'Eviscerate', why: 'Rupture would not finish.', key: 'EVI' },
      ] },
    ],
  },
  whys: [
    { title: 'Why bleeds come first', text: 'Slice and Dice and the bleeds are damage you get every second, and Death Mark stores bleed ticks twice, so you keep them rolling before you cash in.', needs: ['Death Mark'], basis: 'unchecked' },
    { title: 'Why Shank is special', text: 'It costs 5 and gives 25 back: +20 net, plus 2 combo points with Boot Knife, every 10 s. Never let it sit at 3 points or fewer.', needs: ['Boot Knife'] },
    { title: 'Why pool before Death Mark', text: 'The Mark only stores what you do during its 6 s, so go in with energy to spend. This is the one time you deliberately sit near the cap.', needs: ['Death Mark'], basis: 'unchecked' },
    { title: 'Why not just fill', text: 'If Ambush is right but you have 45 energy, a 30-energy Hemorrhage now delays the Ambush and can lose the Ghostly window. Waiting 2 s costs nothing.', basis: 'assumed' },
    { title: 'Where the damage comes from', text: 'Kami Labs\' simulation puts main-hand white hits at about 19%, Death Mark about 18%, Rupture about 10%, Hemorrhage about 9% and Garrote about 9%.', basis: 'unchecked' },
  ],
  terms: [
    { term: 'Stealth', meaning: 'A mode where enemies cannot see you. Openers like Garrote and Ambush are strongest from it.' },
    { term: 'White hits', meaning: 'Your normal melee swings, as opposed to ability damage.' },
  ],
  sources: [
    { name: 'Warcraft Tavern Subtlety Rogue guide', url: 'https://www.warcrafttavern.com/forever/guides/subtlety-rogue/', usedFor: 'Priority order for the build' },
    { name: 'ConquestCapped Subtlety Rogue rotation', url: 'https://conquestcapped.com/guides/wow-forever/wow-forever-subtlety-rogue-rotation/', usedFor: 'Energy regeneration notes' },
    { name: 'Overgear Subtlety Rogue guide', url: 'https://overgear.com/guides/wow-forever/subtlety-rogue-how-to-play/', usedFor: 'Opener' },
  ],
  talentAssumption: 'The 12/8/31 Hemorrhage and Death Mark bleed build with daggers, including Boot Knife, Blood Splatter, Improved Ambush and Ghostly Strike. Forever\'s hybrid trees cannot be imported yet.',
};
