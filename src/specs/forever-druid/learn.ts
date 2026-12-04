import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Feral Druid (Cat), the 9/32/10 Shifting Power build.
 * SimulationCraft does not support Forever; the rotation is the trainer's rules (spec.ts RULE) from Icy Veins and Warcraft
 * Tavern. Shifting Power, Rake, Claw and Ferocious Bite are not yet checked against game files (docs/audit-2026-12-03.md),
 * and the energy numbers are the trainer's assumptions. Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-druid',
  game: 'forever',
  title: 'Feral Druid, Cat (WoW Forever)',
  pitch: 'A cat-form melee druid who keeps two bleeds rolling, builds combo points, and ends with a Ferocious Bite.',
  basics: [
    'Put Faerie Fire on the target. Keep Rake and Rip rolling.',
    'Build combo points with Shred from behind, or Claw from the front.',
    'At 5 points with Rip healthy and 70 energy: Ferocious Bite.',
    'Energy is your budget. Press Shifting Power when it falls to 50 or less.',
  ],
  resources: [
    { name: 'Energy', short: 'Your budget, up to 100. It comes back steadily.', more: 'The trainer assumes about 10 per second. Pool for the right press rather than filling with a weaker one, and never sit at the cap.', basis: 'assumed' },
    { name: 'Combo points', short: 'Up to 5. Builders add them, Rip and Ferocious Bite spend them.', more: 'They vanish with the target, so spend them before it dies.' },
    { name: 'Mana', short: 'Only for Shifting Power. It costs 55% of your base mana.', more: 'Icy Veins warns you will run out without a plan, so keep a mana potion ready.', needs: ['Shifting Power'] },
  ],
  spells: [
    { name: 'Faerie Fire', role: 'upkeep', key: 'FF', short: 'Lowers armor for 40 s. Free in Cat Form, with 30 yard range.', more: 'It no longer resets your swing timer. Cast it while you walk into range.' },
    { name: 'Rake', role: 'upkeep', key: 'RAKE', short: 'A 9 s bleed that also gives a combo point. Do not refresh early.', basis: 'unchecked' },
    { name: 'Rip', role: 'upkeep', key: 'RIP', short: 'A 12 s bleed, stronger with more combo points. Apply at 5.', basis: 'unchecked' },
    { name: 'Shred', role: 'builder', key: 'SHRED', short: 'Builds a combo point. Needs you behind the target.', more: 'It costs 60 energy, 18 less with Shredding Attacks.', needs: ['Shredding Attacks'] },
    { name: 'Claw', role: 'builder', key: 'CLAW', short: 'Builds a combo point from the front, when you cannot get behind.', basis: 'unchecked' },
    { name: 'Ferocious Bite', role: 'spender', key: 'BITE', short: 'Your 5-point finisher. Deals extra for energy above its cost.', more: 'Predatory Discipline makes the extra energy count, so pool for it.', needs: ['Predatory Discipline'], basis: 'unchecked' },
    { name: 'Shifting Power', role: 'cooldown', key: 'POW', short: 'Turns mana into energy, instantly. Every 8 s, at 50 energy or less.', more: 'It cannot be used at full energy. The trainer assumes it gives 40 energy.', needs: ['Shifting Power'], basis: 'unchecked' },
    { name: 'Healing Potion', role: 'defensive', key: 'DEF', short: 'Under 35% health. Potions work while shapeshifted, off the GCD.' },
    { name: 'Mana Potion', role: 'utility', key: 'MP', short: 'Drink under 25% mana. Off the global cooldown.' },
  ],
  auras: [
    { name: 'Omen of Clarity', kind: 'proc', short: 'Your next damaging ability costs no energy. Spend it on Shred.', more: 'It can trigger at most once every 10 s, so do not sit on it. Do not use it at 5 combo points.', needs: ['Omen of Clarity'], basis: 'assumed' },
    { name: 'Rake (bleed)', kind: 'debuff', short: 'On the target. Watch its seconds left.', where: 'The target\'s nameplate.' },
    { name: 'Rip (bleed)', kind: 'debuff', short: 'On the target. Watch its seconds left.', where: 'The target\'s nameplate.' },
    { name: 'Faerie Fire (debuff)', kind: 'debuff', short: 'Armor is lowered on the target.' },
    { name: 'Rend and Tear', kind: 'passive', short: 'Makes your bleeds 15% stronger on every melee hit.', needs: ['Rend and Tear'], basis: 'unchecked' },
    { name: 'Shredding Attacks', kind: 'passive', short: 'Shred costs 18 less energy.', needs: ['Shredding Attacks'] },
  ],
  interactions: [
    { title: 'Bleeds and Rend and Tear', short: 'Rake and Rip get stronger from your melee hits.', involves: ['Rake', 'Rip', 'Rend and Tear'], needs: ['Rend and Tear'], basis: 'unchecked' },
    { title: 'Shifting Power and mana', short: 'Mana becomes energy, so mana decides how long you can keep up.', involves: ['Shifting Power', 'Mana', 'Energy'], needs: ['Shifting Power'] },
    { title: 'Omen of Clarity and Shred', short: 'A free Shred saves 60 energy (42 with Shredding Attacks).', involves: ['Omen of Clarity', 'Shred', 'Energy'] },
    { title: 'Behind the target', short: 'Shred needs you behind it. In front, use Claw.', involves: ['Shred', 'Claw'] },
  ],
  rotation: {
    idea: 'Faerie Fire before the pull. Keep Rake and Rip up. Build with Shred (Claw from the front). At 5 points with Rip healthy and 70 energy, Ferocious Bite. Wait when the right press is unaffordable.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while hit', press: 'Healing Potion', why: 'It is off the global cooldown and keeps your form.', key: 'DEF' },
        { when: 'You are out of melee range', press: 'Faerie Fire if missing, and move back', why: 'It is free and instant at range; every cat attack would fail.', key: 'FF' },
        { when: 'Mana is under 25% and a potion is ready', press: 'Mana Potion', why: 'Shifting Power eats mana.', key: 'MP' },
      ] },
      { title: 'In the fight, from the top', steps: [
        { when: 'Faerie Fire is off the target and it lives 10 s+', press: 'Faerie Fire', why: 'Both guides say keep it up. It is free in Cat Form.', key: 'FF' },
        { when: '5 points, Rip has 3+ s, 70+ energy', press: 'Ferocious Bite', why: 'Pool the extra energy for the bigger bite.', key: 'BITE', basis: 'unchecked' },
        { when: 'Energy is 50 or less and Shifting Power is ready', press: 'Shifting Power', why: 'It gives energy without capping.', key: 'POW', needs: ['Shifting Power'], basis: 'unchecked' },
        { when: 'Omen of Clarity gave a free cast', press: 'Shred (Claw if not behind)', why: 'Free energy. Not at 5 points.', key: 'SHRED', needs: ['Omen of Clarity'], basis: 'assumed' },
        { when: '5 points and Rip is missing, target lives 10 s+', press: 'Rip', why: 'Its damage grows with points.', key: 'RIP', basis: 'unchecked' },
        { when: 'Rake is missing and the target lives 6 s+', press: 'Rake', why: 'A bleed that also gives a point.', key: 'RAKE', basis: 'unchecked' },
        { when: '5 points and Rip is under 3 s', press: 'Wait', why: 'A builder would waste the point; Rip comes back soon.', key: 'AA', basis: 'assumed' },
        { when: 'Nothing else applies and you are behind', press: 'Shred', why: 'Your builder.', key: 'SHRED' },
        { when: 'Nothing else applies and you are in front', press: 'Claw', why: 'Shred would fail.', key: 'CLAW', basis: 'unchecked' },
      ] },
      { title: 'Short fights', steps: [
        { when: '5 points on a target that dies in under 10 s', press: 'Ferocious Bite', why: 'Rip would not finish, and points vanish with the target.', key: 'BITE', basis: 'assumed' },
      ] },
    ],
  },
  whys: [
    { title: 'Why pool energy', text: 'If Shred is right and you have 30 energy, a weaker builder now delays the better one. Waiting a second or two costs nothing because energy keeps coming.', basis: 'assumed' },
    { title: 'Why never cap energy', text: 'At 100 energy every second of waiting throws away about 10. The trainer\'s log tells you when it happens.', basis: 'assumed' },
    { title: 'Why Faerie Fire is free value', text: 'It costs nothing in Cat Form and no longer resets your swing timer, so cast it while you walk back into range.' },
    { title: 'Why Shifting Power at 50 or less', text: 'A press that starts at 50 or below never wastes energy, because there is room for 40. Icy Veins says about 50 or less; Warcraft Tavern says below 50.', needs: ['Shifting Power'], basis: 'unchecked' },
    { title: 'Why skip bleeds on short targets', text: 'Combo points vanish with the target, so on enemies that die quickly Warcraft Tavern says skip the bleeds and bite.' },
  ],
  terms: [
    { term: 'Pooling', meaning: 'Saving energy for a better press instead of spending it on a weaker one.' },
    { term: 'Behind the target', meaning: 'Some attacks only work from behind. If the enemy faces you, use the front-facing builder.' },
  ],
  sources: [
    { name: 'Icy Veins Feral Druid rotation and cooldowns', url: 'https://www.icy-veins.com/wow-forever/feral-druid-melee-dps-and-tank-pve-rotation-cooldowns-abilities', usedFor: 'The order of the cat rotation' },
    { name: 'Warcraft Tavern Feral Druid guide', url: 'https://www.warcrafttavern.com/forever/guides/feral-druid/', usedFor: 'Claw from the front, Shifting Power threshold' },
  ],
  talentAssumption: 'The 9/32/10 Shifting Power build in Cat Form with Shredding Attacks, Omen of Clarity, Predatory Discipline and Rend and Tear. Bear-form tanking is not covered. Forever\'s hybrid trees cannot be imported yet.',
};
