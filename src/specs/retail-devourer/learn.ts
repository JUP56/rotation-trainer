import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for Devourer Demon Hunter (Annihilator). The rotation follows SimulationCraft's Annihilator lists
 * (demonhunter_devourer.simc, midnight branch: `annihilator_out` and `annihilator_meta`) and the trainer's `decide()`;
 * numbers come from the spec file, checked against top Warcraft Logs runs. `needs` lists the talents a line depends on.
 */
export const learn: LearnContent = {
  spec: 'retail-devourer',
  game: 'retail',
  title: 'Devourer Demon Hunter (Annihilator)',
  pitch: 'A demon caster who eats souls, turns into a void demon for about 45 seconds, and spends the souls on huge Collapsing Stars.',
  basics: [
    'Outside demon form: gather 50 souls with Consume, Reap and Void Ray.',
    'At 50 souls, press Void Metamorphosis to transform.',
    'In demon form every 30 souls is a Collapsing Star, your biggest hit.',
    'Keep Fury up: when it runs out you drop out of demon form.',
  ],
  resources: [
    { name: 'Fury', short: 'Your spender bar, up to 120. Void Ray costs 100 outside demon form.', more: 'In Void Metamorphosis it drains faster the longer you stay. Devour gives Fury back, Void Ray stops the drain while you channel. At 0 you drop out.' },
    { name: 'Souls', short: 'Fill to 50 for Void Metamorphosis; then every 30 is a Collapsing Star.', more: 'Outside demon form the counter fills to 50. Inside, it holds souls for Collapsing Star (30, marked on the counter) with a cap of 40.', needs: ['Void Metamorphosis', 'Collapsing Star'] },
    { name: 'Voidfall', short: '3 pips. At 3, your next Reap calls down meteors.', more: 'Consume has a 35% chance and every full Void Ray adds one. The meteors make the target take 25% more damage from you for 8 s.', needs: ['Voidfall', 'Catastrophe'] },
  ],
  spells: [
    { name: 'Consume', role: 'builder', key: 'CON', short: 'Your builder outside demon form. Works on the move.', more: 'Gives Fury and a soul, with a chance of a Voidfall stack. It turns into Devour in demon form on the same key.' },
    { name: 'Devour', role: 'filler', key: 'DEV', short: 'Consume in demon form. Faster, with more Fury against the drain.', more: 'It also shortens Cull\'s cooldown. Your filler while transformed.' },
    { name: 'Reap', role: 'spender', key: 'REAP', short: 'Instant. Gathers up to 4 souls near you. Wait for 4.', more: 'At 3 Voidfall stacks it also calls down meteors. It becomes Cull in demon form and Eradicate after a full Void Ray.' },
    { name: 'Cull', role: 'spender', key: 'CULL', short: 'Reap in demon form. Feeds your next Collapsing Star.' },
    { name: 'Eradicate', role: 'spender', key: 'ERAD', short: 'Reap after a full Void Ray. A cone that hits everything in front.', needs: ['Eradicate', 'Moment of Craving'] },
    { name: 'Void Ray', role: 'spender', key: 'VR', short: 'A 3 s channel. 100 Fury outside demon form; free inside.', more: 'A full channel gives Moment of Craving (Reap becomes Eradicate), a Voidfall stack and 10 Fury back. You need to stand still.', needs: ['Void Ray'] },
    { name: 'Collapsing Star', role: 'spender', key: 'CS', short: 'Demon form only, at 30 souls. Your biggest hit.', more: 'Each one makes the next 20% stronger, so the longer a form lasts the harder it hits.', needs: ['Collapsing Star'] },
    { name: 'Void Metamorphosis', role: 'cooldown', key: 'VM', short: 'At 50 souls. Full Fury, 3 Voidfall, and Reap resets.', more: 'Line up your potion and on-use trinkets with it. A macro puts them on the same key.', needs: ['Void Metamorphosis'] },
    { name: 'Soul Immolation', role: 'cooldown', key: 'IMM', short: 'Gives Fury and souls. Cast as demon form ends.', more: 'It is off the global cooldown. It also heals you.', needs: ['Soul Immolation'] },
    { name: 'Disrupt', role: 'interrupt', key: 'DIS', short: 'Interrupt an enemy cast. Off the global cooldown.' },
    { name: 'Blur', role: 'defensive', key: 'DEF', short: 'Takes 25% less damage for 10 s. Off the global cooldown.' },
    { name: 'Darkness', role: 'defensive', short: 'Group damage avoidance. Random, so not the best raid cooldown.' },
    { name: 'Shift', role: 'movement', short: 'Teleport to a spot.' },
    { name: 'Void Nova', role: 'utility', short: 'A 2 s stun on nearby enemies.' },
  ],
  auras: [
    { name: 'Soulburst', kind: 'proc', short: 'Your next Consume or Devour is instant and explodes.', more: 'From the tier set, after a Reap that gathered 4+ souls. With the 4-piece it also gives 2 souls and Moment of Craving.', where: 'Violet arcs on both sides.' },
    { name: 'Moment of Craving', kind: 'proc', short: 'Reap becomes Eradicate while it is up.', needs: ['Moment of Craving'], where: 'A dome on top, once a Void Ray finishes.' },
    { name: 'Void Metamorphosis (buff)', kind: 'buff', short: 'Demon form is active. Fury drains, your spells are stronger.', needs: ['Void Metamorphosis'] },
    { name: 'Emptiness', kind: 'buff', short: 'Extra haste while in demon form.', needs: ['Emptiness'] },
    { name: 'Catastrophe', kind: 'debuff', short: 'Your target takes 25% more damage from you for 8 s.', more: 'It is put on a target by Voidfall meteors.', needs: ['Catastrophe'], where: 'The target\'s nameplate.' },
    { name: 'Rolling Torment', kind: 'passive', short: 'Unused souls turn into Fury when your demon form is ending.', needs: ['Rolling Torment'] },
    { name: 'Mass Acceleration', kind: 'passive', short: 'Entering demon form resets Reap.', needs: ['Mass Acceleration'] },
  ],
  interactions: [
    { title: 'Void Ray, Moment of Craving and Eradicate', short: 'A full Void Ray turns your next Reap into Eradicate.', more: 'On packs, SimC fires Void Ray just before transforming so Eradicate is ready inside demon form, then repeats it in form.', involves: ['Void Ray', 'Moment of Craving', 'Eradicate', 'Void Metamorphosis'], needs: ['Void Ray', 'Eradicate'] },
    { title: 'Transform, Voidfall and meteors', short: 'Entering demon form gives 3 Voidfall, so Reap calls meteors early.', more: 'Cull or Eradicate comes early in every demon form for that reason. The third meteor is bigger and gives a soul.', involves: ['Void Metamorphosis (buff)', 'Voidfall', 'Reap', 'Catastrophe'], needs: ['Voidfall', 'Void Metamorphosis'] },
    { title: 'Keeping demon form alive', short: 'Devour refills Fury; Void Ray stops the drain; Collapsing Star slows it.', more: 'Cast Void Ray when it is ready. When Fury is nearly out, Soul Immolation as you leave starts the next build-up.', involves: ['Fury', 'Devour', 'Void Ray', 'Soul Immolation', 'Collapsing Star'] },
    { title: 'Soulburst, Reap and the tier set', short: 'A Reap with 4+ souls can give Soulburst, so wait for 4.', involves: ['Reap', 'Soulburst', 'Consume'] },
  ],
  rotation: {
    idea: 'Build 50 souls with Consume, Reap and Void Ray, then transform. Inside, press Void Ray when ready and Collapsing Star at 30 souls, with Devour as the filler. Always cast Soulburst first.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and you are being hit', press: 'Blur', why: 'It is off the global cooldown.', key: 'DEF' },
        { when: 'An enemy is casting and Disrupt is ready', press: 'Disrupt', why: 'Stop the cast.', key: 'DIS' },
      ] },
      { title: 'Outside demon form', steps: [
        { when: 'Soulburst is up', press: 'Consume', why: 'It is instant and explodes. Do it after transforming if that is ready.', key: 'CON' },
        { when: 'You have 50 souls', press: 'Void Metamorphosis', why: 'Fills your Fury, gives 3 Voidfall and resets Reap.', key: 'VM', needs: ['Void Metamorphosis'] },
        { when: '4+ souls are near you and Reap has a charge', press: 'Reap', why: 'It collects the souls, and gives Soulburst chances.', key: 'REAP' },
        { when: 'You have 100 Fury', press: 'Void Ray', why: 'A full channel gives Moment of Craving and a Voidfall stack.', key: 'VR', needs: ['Void Ray'] },
        { when: '3 Voidfall stacks', press: 'Reap', why: 'It calls the meteors.', key: 'REAP', needs: ['Voidfall'] },
        { when: 'Soul Immolation is ready', press: 'Soul Immolation', why: 'Gives Fury and souls.', key: 'IMM', needs: ['Soul Immolation'] },
        { when: 'Nothing else applies', press: 'Consume', why: 'Your builder. Works on the move.', key: 'CON' },
      ] },
      { title: 'In Void Metamorphosis', steps: [
        { when: 'Soulburst is up on one target', press: 'Devour', why: 'Instant and explodes.', key: 'DEV' },
        { when: '4+ souls are near you', press: 'Cull', why: 'Feeds the next Collapsing Star.', key: 'CULL' },
        { when: '30+ souls stored and Void Ray is on cooldown', press: 'Collapsing Star', why: 'Your biggest hit. Do it right after Void Ray as well.', key: 'CS', needs: ['Collapsing Star'] },
        { when: 'Void Ray is ready', press: 'Void Ray', why: 'It is free in demon form and stops your Fury drain.', key: 'VR', needs: ['Void Ray'] },
        { when: '3 Voidfall stacks', press: 'Cull', why: 'Calls the meteors. SimC does this after Void Ray.', key: 'CULL', needs: ['Voidfall'] },
        { when: 'Fury is under 40 and Soul Immolation is ready', press: 'Soul Immolation', why: 'It refills Fury, off the global cooldown.', key: 'IMM', needs: ['Soul Immolation'] },
        { when: 'Nothing else applies', press: 'Devour', why: 'Your filler. It gives Fury against the drain.', key: 'DEV' },
      ] },
      { title: 'Three or more enemies', steps: [
        { when: 'Before transforming, with 100 Fury', press: 'Void Ray', why: 'So Eradicate is ready inside demon form.', key: 'VR', needs: ['Void Ray'] },
        { when: 'In demon form, Eradicate is not ready', press: 'Void Ray', why: 'It gives Moment of Craving, so Reap becomes Eradicate.', key: 'VR', needs: ['Void Ray', 'Eradicate'] },
        { when: '30+ souls stored', press: 'Collapsing Star', why: 'It is your biggest hit.', key: 'CS', needs: ['Collapsing Star'] },
        { when: 'Moment of Craving is up and 4+ souls are near', press: 'Eradicate', why: 'The cone hits everything in front of you.', key: 'ERAD', needs: ['Eradicate'] },
      ] },
      { title: 'When you must move', steps: [
        { when: 'You must move', press: 'Consume (Devour in demon form)', why: 'Void Ray and Collapsing Star need you to stand still, but this does not.', key: 'CON' },
      ] },
    ],
  },
  whys: [
    { title: 'Why everything runs on souls', text: 'Outside demon form you gather 50 souls for Void Metamorphosis. Inside, every 30 is a Collapsing Star, and each Star makes the next 20% stronger. The longer a form lasts, the harder it hits. Top logs show about 45 s inside and 25 s outside.', needs: ['Void Metamorphosis', 'Collapsing Star'] },
    { title: 'Why Void Ray goes out on cooldown', text: 'In demon form it is free and stops the Fury drain while you channel. Casting it keeps you transformed longer.', needs: ['Void Ray'] },
    { title: 'Why Reap waits for 4 souls', text: 'A Reap that gathers 4+ souls has a 20% chance to give Soulburst, and the 4-piece tier bonus then gives souls and Moment of Craving. So Reap with fewer souls wastes that.' },
    { title: 'Why Voidfall comes early', text: 'Entering demon form hands you 3 Voidfall stacks and a fresh Reap. So Cull or Eradicate goes early in each form, calling the meteors.', needs: ['Voidfall', 'Void Metamorphosis'] },
    { title: 'Why trainer damage runs below SimC', text: 'SimC picks up soul fragments with perfect timing and position. A real player cannot match that, so real Devourer damage runs a little below the sim.' },
  ],
  terms: [
    { term: 'Annihilator', meaning: 'The pure-caster hero tree for Devourer. The other tree, Void-Scarred, adds melee combos.' },
    { term: 'Soul fragments', meaning: 'The souls lying on the ground. Reap collects the ones nearby.' },
  ],
  sources: [
    { name: 'SimulationCraft Devourer Demon Hunter action list', url: 'https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/demonhunter_devourer.simc', usedFor: 'Priority order for demon form and out of it' },
    { name: 'Icy Veins Devourer guide', url: 'https://www.icy-veins.com/wow/devourer-demon-hunter-pve-dps-rotation-cooldowns-abilities', usedFor: 'Rotation wording, hero tree notes' },
    { name: 'Warcraft Logs top Annihilator runs', url: 'https://www.warcraftlogs.com/zone/rankings/53', usedFor: 'Timing: demon form length, Collapsing Stars per form' },
  ],
  talentAssumption: 'The default Annihilator build: Void Metamorphosis, Void Ray, Collapsing Star, Eradicate, Soul Immolation, Voidfall. A build without one of these hides its lines. The Void-Scarred hero tree (Voidblade, Reaper\'s Toll, Pierce the Veil) needs its own rotation.',
};
