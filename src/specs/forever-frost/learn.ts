import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Frost Mage (the 18/0/33 build, the most common Frost build in thott.bot's 2026-12-05 count).
 * SimulationCraft does not support Forever. The rotation is WoWSims Forever's Frost list as checked on 120 census-weighted
 * Frost builds (docs/forever-mage-frost/README.md); `basis: 'unchecked'` marks lines from a guide that no sim confirmed,
 * and `basis: 'assumed'` the trainer's own rules (movement, AoE and mana thresholds). Forever's hybrid talent trees cannot be
 * imported yet, so `needs` names are as written in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-frost',
  game: 'forever',
  title: 'Frost Mage (WoW Forever)',
  pitch: 'A caster that spams Frostbolt to stack Winter\'s Chill, then spends the stacks on Cone of Cold, with an instant Ice Lance in between.',
  basics: [
    'Spam Frostbolt. Each one adds a Winter\'s Chill stack, up to 5.',
    'At 5 stacks, cast Cone of Cold: it hits harder for every stack.',
    'When Fingers of Frost procs, press Ice Lance while a Frostbolt is casting.',
    'Keep Ice Barrier up: it adds Frost damage for a minute.',
  ],
  resources: [
    { name: 'Mana', short: 'Your fuel. Frostbolt is cheap, but you cast it constantly.', more: 'Arcane Meditation and Frost Channeling slow the drain. Use a Mana Gem and Evocation when it runs low.', basis: 'assumed' },
    { name: 'Winter\'s Chill', short: 'Up to 5 stacks on the target. Each Frostbolt adds one.', more: 'Cone of Cold uses all stacks at once, and each stack adds damage to that Cone. At 5 stacks more Frostbolts add nothing.', needs: ['Winter\'s Chill'] },
    { name: 'Fingers of Frost', short: 'Up to 2 charges. They make your next spells hit as if the target were frozen.', more: 'A Frostbolt hit has a 15% chance to give them. Ice Lance does triple damage to a frozen target, and Shatter makes crits far likelier.', needs: ['Fingers of Frost'] },
  ],
  spells: [
    { name: 'Frostbolt', role: 'filler', key: 'FB', short: 'Your main spell: a 2.5 s cast that adds a Winter\'s Chill stack.', more: 'Everything else is a gap in the Frostbolt spam. It is about two thirds of your damage.' },
    { name: 'Ice Lance', role: 'spender', key: 'IL', short: 'Instant. Triple damage on a Fingers of Frost target.', more: 'In the simulator the best moment is while a Frostbolt is casting with a Fingers of Frost charge. Pressing it any time Fingers is up was about 2% worse.', needs: ['Ice Lance', 'Fingers of Frost'] },
    { name: 'Cone of Cold', role: 'spender', key: 'CC', short: 'Instant. Cast it at 5 Winter\'s Chill stacks.', more: 'About a quarter of your single-target damage. With fewer than 5 stacks you are better off waiting for the 5th, even with Winter\'s Chill below 5/5.', needs: ['Winter\'s Chill'] },
    { name: 'Ice Barrier', role: 'upkeep', key: 'IB', short: 'A shield, plus +15% Frost damage for a minute.', more: 'Recast it when it has 3 s or less left. Without it you lose about 15% of your damage.', needs: ['Ice Barrier'] },
    { name: 'Cold Snap', role: 'cooldown', key: 'CS', short: 'Resets Cone of Cold once per fight.', more: 'The simulator casts it when Cone has 7+ s left. It is worth under 1% of damage, so do not lose a Frostbolt cast to it.', needs: ['Cold Snap'] },
    { name: 'Blizzard', role: 'filler', key: 'BZ', short: 'Your AoE filler on 3+ enemies.', basis: 'assumed' },
    { name: 'Evocation', role: 'utility', key: 'EV', short: 'Refill mana. Cast it when mana is nearly empty.', basis: 'unchecked' },
    { name: 'Mana Gem', role: 'utility', key: 'GEM', short: 'Mana on its own cooldown, off the GCD. Use it early.', basis: 'unchecked' },
    { name: 'Frost Nova and Blink', role: 'defensive', key: 'DEF', short: 'Get out of danger: Nova, Blink, then Mana Shield or a potion.' },
  ],
  auras: [
    { name: 'Winter\'s Chill (debuff)', kind: 'debuff', short: 'Stacks on the target, up to 5. Cone of Cold spends them.', needs: ['Winter\'s Chill'], where: 'A snowflake icon with a count.' },
    { name: 'Fingers of Frost (proc)', kind: 'proc', short: 'Your next 2 spells count as hitting a frozen target.', more: 'Use one charge with Ice Lance while a Frostbolt is casting. The Frostbolt cast uses the other.', needs: ['Fingers of Frost'], where: 'A hand icon with a count, and a glow on your bar.' },
    { name: 'Ice Barrier (buff)', kind: 'buff', short: 'A shield and +15% Frost damage for a minute.', needs: ['Ice Barrier'], where: 'A shield icon with seconds left.' },
    { name: 'Shatter and Ice Shards', kind: 'passive', short: 'Frozen targets crit much more, and Frost crits hit harder.', more: 'Together with Fingers of Frost they are why the lance and the next bolt hit so hard.', needs: ['Shatter', 'Ice Shards'] },
  ],
  interactions: [
    { title: 'Winter\'s Chill and Cone of Cold', short: 'Each Frostbolt adds a stack. Cone spends them all, so wait for 5.', more: 'A Cone at 3 stacks wastes the two stacks you did not get to add. Fewer Winter\'s Chill ranks never beat waiting for the full 5 in the simulator.', involves: ['Winter\'s Chill (debuff)', 'Cone of Cold', 'Frostbolt'], needs: ['Winter\'s Chill'] },
    { title: 'Fingers of Frost and Ice Lance', short: 'A proc lasts 15 s, but the lance goes in during a Frostbolt cast.', more: 'Ice Lance also adds a Winter\'s Chill stack when it is empowered, so it speeds up the next Cone.', involves: ['Fingers of Frost (proc)', 'Ice Lance', 'Winter\'s Chill (debuff)'], needs: ['Fingers of Frost', 'Ice Lance'] },
    { title: 'Cold Snap and Cone of Cold', short: 'Cold Snap resets Cone, but you still need 5 new stacks to make the second Cone worth it.', involves: ['Cold Snap', 'Cone of Cold'], needs: ['Cold Snap'] },
  ],
  rotation: {
    idea: 'Frostbolt until Winter\'s Chill is at 5, then Cone of Cold. Press Ice Lance when Fingers of Frost is up and a Frostbolt is casting. Keep Ice Barrier up.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while you are hit', press: 'Frost Nova, Blink, Mana Shield, potion', why: 'Staying alive comes first.', key: 'DEF' },
        { when: 'You must move and have a Fingers of Frost charge', press: 'Ice Lance', why: 'It is instant.', key: 'IL', basis: 'assumed' },
        { when: 'You must move, Winter\'s Chill is at 5 and Cone is ready', press: 'Cone of Cold', why: 'It is instant too.', key: 'CC', basis: 'assumed' },
        { when: 'Mana is under 20% and Evocation is ready', press: 'Evocation', why: 'Do not cast on fumes.', key: 'EV', basis: 'unchecked' },
        { when: 'Under 60% mana and a Mana Gem is ready', press: 'Mana Gem', why: 'Use it early so its cooldown starts.', key: 'GEM', basis: 'unchecked' },
      ] },
      { title: 'Three or more enemies', note: 'The trainer\'s own rules, not from a simulator.', steps: [
        { when: 'Winter\'s Chill is up and Cone is ready', press: 'Cone of Cold', why: 'It hits every target.', key: 'CC' },
        { when: 'You have a Fingers of Frost charge', press: 'Ice Lance', why: 'A triple-damage hit on one target.', key: 'IL' },
        { when: 'Cone has 5+ s left and Cold Snap is ready', press: 'Cold Snap', why: 'Cast Cone again.', key: 'CS' },
        { when: 'Ice Barrier is down', press: 'Ice Barrier', why: 'Shield and damage.', key: 'IB' },
        { when: 'Otherwise', press: 'Blizzard', why: 'AoE filler.', key: 'BZ' },
      ] },
      { title: 'Single target', steps: [
        { when: 'Cone has 7+ s left and Cold Snap is ready', press: 'Cold Snap', why: 'Resets Cone so you can cast it again.', key: 'CS', needs: ['Cold Snap'] },
        { when: 'Winter\'s Chill is at 5 stacks and Cone is ready', press: 'Cone of Cold', why: 'Spend all five stacks at once.', key: 'CC', needs: ['Winter\'s Chill'] },
        { when: 'Fingers of Frost is up and a Frostbolt is casting', press: 'Ice Lance', why: 'A triple-damage hit, off the GCD.', key: 'IL', needs: ['Ice Lance', 'Fingers of Frost'] },
        { when: 'Ice Barrier has 3 s or less left', press: 'Ice Barrier', why: 'Keeps +15% Frost damage up.', key: 'IB', needs: ['Ice Barrier'] },
        { when: 'Nothing else', press: 'Frostbolt', why: 'It builds Winter\'s Chill and rolls for Fingers of Frost.', key: 'FB' },
      ] },
    ],
  },
  whys: [
    { title: 'Why wait for 5 stacks', text: 'In the simulator, casting Cone of Cold at the stack count a build can reach (even with Winter\'s Chill at 1 to 4 ranks) lost 3 to 7% against waiting for 5. Frostbolt fills the stacks fast enough.' },
    { title: 'Why Ice Lance goes in during a Frostbolt cast', text: 'The lance is off the GCD and the Frostbolt that is casting also benefits from the charge. Pressing the lance any time Fingers is up was about 2% worse than this timing.' },
    { title: 'Why the build barely matters', text: 'All of the top Frost builds carry Ice Lance, Fingers of Frost, Winter\'s Chill, Ice Barrier and Cold Snap. They differ in utility talents only, so they share this rotation. On 120 builds picked in proportion to what players run, the list was never more than 3.6% from the best variant I could build.' },
    { title: 'Missile Barrage in a Frost build', text: 'Frostbolt can proc it. Method\'s guide says to cast Arcane Missiles on every proc. In the simulator that loses 4 to 5% when mana is comfortable, and gains 8 to 14% on a 6-minute fight when mana is short. The trainer does not require it: if you use it, do it at 60% mana or lower.', basis: 'unchecked', needs: ['Missile Barrage'] },
  ],
  terms: [
    { term: 'Chill', meaning: 'A slow from a Frost spell. Chill hits can give you Fingers of Frost.' },
    { term: 'Frozen', meaning: 'A target Fingers of Frost treats as frozen: it takes triple damage from Ice Lance and crits far more often.' },
  ],
  sources: [
    { name: 'thott.bot', url: 'https://thott.bot', usedFor: 'Game-file spell data and Frost build pick rates (see docs/forever-mage-frost/README.md)' },
    { name: 'Method Frost Mage guide', url: 'https://www.method.gg/wow-forever/class-guides/frost-mage/rotation-and-playstyle', usedFor: 'Priority order and build notes' },
    { name: 'WoWSims Forever', url: 'https://github.com/wowsims/forever', usedFor: 'The Frost action list and the build-spread check' },
  ],
  talentAssumption: 'The 18/0/33 Frost build (Improved Frostbolt, Ice Shards, Shatter, Fingers of Frost, Winter\'s Chill, Ice Barrier, Ice Lance, Cold Snap, Improved Cone of Cold, Arcane Meditation). Forever\'s hybrid trees cannot be imported yet, so other builds are not checked, though the rotation is the same for the other common Frost builds.',
};
