import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for Arcane Mage (Sunfury). The rotation follows SimulationCraft's `sunfury` action list
 * (mage_arcane.simc, midnight branch) and the same rules the trainer's `decide()` uses; spell facts come from the
 * spec file and the game's talent data (talents.json). `needs` lists the talents a line depends on.
 */
export const learn: LearnContent = {
  spec: 'retail-arcane',
  game: 'retail',
  title: 'Arcane Mage (Sunfury)',
  pitch: 'A caster who stacks up a pile of Arcane power, then spends it in one big Barrage, over and over.',
  basics: [
    'Build "Arcane Salvo" with Arcane Blast and Arcane Missiles.',
    'Spend it with Arcane Barrage at the right moment.',
    'Every 90 seconds, line up Arcane Surge and Touch of the Magi for your burst.',
    'Always check first: are you in danger, and is something casting that you can interrupt?',
  ],
  resources: [
    { name: 'Mana', short: 'Your cast bar fuel. Arcane Blast gets pricier with charges.', more: 'Arcane Surge spends it all and then refills it quickly. Barrage costs nothing, so if you ever run dry, press that.' },
    { name: 'Arcane Charges', short: 'Up to 4. Blast and Orb build them, Barrage spends them.', more: 'More charges make your Barrage hit harder and cost you more mana per Blast. The Touch of the Magi macro gives you 4 at once.' },
    { name: 'Arcane Salvo', short: 'Up to 25 stacks. Missiles and Blast build it, Barrage cashes it in.', more: 'Each stack makes your next Barrage hit harder. 12 is the number the rotation watches; 25 is the cap.', needs: ['Arcane Salvo'] },
  ],
  spells: [
    { name: 'Arcane Blast', role: 'filler', key: 'AB', short: 'Your filler. Adds a charge and 2 Salvo.', more: 'You press this most of the time. It costs more mana the more charges you have, but Arcane Surge pays that back.' },
    { name: 'Arcane Missiles', role: 'builder', key: 'AM', short: 'Channel on a Clearcasting proc. Adds lots of Salvo.', more: 'A single cast adds roughly 10 to 13 Salvo. It hits several targets at once. With Slipstream you can channel it while moving.', needs: ['Arcane Missiles'] },
    { name: 'Arcane Barrage', role: 'spender', key: 'BAR', short: 'Instant. Spends your charges and Salvo for a big hit.', more: 'Cast it at the right moment, not on cooldown. Each Salvo stack spent has a chance to proc Prismatic Bolt. Resets your charges and Salvo to 0, except in Arcane Soul.' },
    { name: 'Prismatic Bolt', role: 'filler', key: 'PB', short: 'A proc that turns your Blast button into a stronger spell.', more: 'Cast it right away when it appears. It hits the target and nearby enemies, gives you 4 charges and Clearcasting.', needs: ['Prismatic Bolt'] },
    { name: 'Arcane Orb', role: 'builder', key: 'ORB', short: 'Instant. Quickly rebuilds charges when you are low.', more: 'Use it below 3 charges, but not right before the Touch macro, since that gives you 4 charges anyway.', needs: ['Arcane Orb'] },
    { name: 'Touch of the Magi', role: 'cooldown', key: 'TOUCH', short: 'Every 45 s. Stores damage, then explodes. Gives 4 charges.', more: 'Most players macro it after Barrage so it lands while Barrage is in the air. The trainer button is that macro. It always gives you a Clearcasting.', needs: ['Touch of the Magi'] },
    { name: 'Arcane Surge', role: 'cooldown', key: 'SURGE', short: 'Your big burst button, about every 90 s.', more: 'Spends all your mana for a big hit, then gives 15 s of extra spell damage and fast mana regeneration. Always gives Clearcasting.', needs: ['Arcane Surge'] },
    { name: 'Counterspell', role: 'interrupt', key: 'CS', short: 'Interrupt an enemy cast. Off the global cooldown.' },
    { name: 'Prismatic Barrier', role: 'defensive', key: 'DEF', short: 'Your shield. Press it when your health is getting low.', more: 'Ice Block and Mirror Image are your other defensives. Use one when your health drops under about a third and you are being hit.' },
    { name: 'Shimmer / Blink', role: 'movement', key: 'MOVE', short: 'A short teleport when you need to get out of something.' },
    { name: 'Time Warp', role: 'utility', key: 'TW', short: 'Group haste. Only when your group calls for it.' },
    { name: 'Arcane Explosion', role: 'utility', key: 'AE', short: 'Not in the rotation. Blast is better even on packs.' },
  ],
  auras: [
    { name: 'Clearcasting', kind: 'proc', short: 'Your next Missiles is free. Stacks up to 3.', more: 'Surge, the Touch macro, Prismatic Bolt and Arcane Soul all give one for sure. Spells that use it also deal 20% more.', where: 'A glowing arc around your bars.' },
    { name: 'Prismatic Bolt proc', kind: 'proc', short: 'Your Blast button became Prismatic Bolt.', more: 'It procs from spending Salvo with Barrage. Press it before you do anything else, except Soul (see below).', needs: ['Prismatic Bolt'], where: 'The Blast button changes.' },
    { name: 'Cumulative Power', kind: 'buff', short: 'Missiles adds to your next Blast or Prismatic Bolt. Aim for 8.', more: 'From the 4-piece tier set. SimC waits for 8 stacks before casting Prismatic Bolt.' },
    { name: 'Arcane Soul', kind: 'proc', short: '4 seconds where every GCD is Arcane Barrage.', more: 'It starts when your Phoenix leaves after Arcane Surge. Barrage keeps your Salvo, adds 5, and gives Clearcasting and 4 charges.', needs: ['Memory of Al\'ar'], where: 'A buff with a short timer.' },
    { name: 'Arcane Phoenix', kind: 'buff', short: 'A pet that joins you for Arcane Surge and casts spells for you.', needs: ['Invocation: Arcane Phoenix'] },
    { name: 'Spellfire Spheres', kind: 'passive', short: 'Spells sometimes conjure a Sphere. Each adds spell damage.', more: 'They are all consumed when Arcane Surge summons the Phoenix, so no work for you.', needs: ['Spellfire Spheres'] },
    { name: 'Slipstream', kind: 'passive', short: 'Lets you channel Arcane Missiles while moving.', needs: ['Slipstream'] },
    { name: 'High Voltage', kind: 'passive', short: 'Missiles often gives you an Arcane Charge.', more: 'With this, one Missiles cast usually fills your charges. All of the top-rated Mythic+ Arcane Mages take it.', needs: ['High Voltage'] },
    { name: 'Overpowered Missiles', kind: 'proc', short: 'A Clearcasting can make your next Missiles hit extra hard.', more: 'It deals double damage and hits more targets, and fills your Salvo. Just keep casting Missiles on Clearcasting.', needs: ['Overpowered Missiles'] },
  ],
  interactions: [
    { title: 'Salvo, Barrage and Prismatic Bolt', short: 'Barrage spends Salvo; each stack spent can proc Prismatic Bolt.', more: 'Build Salvo with Blast and Missiles, then Barrage it. Each Salvo stack you spend can give a Prismatic Bolt, which gives charges and Clearcasting back. So the loop feeds itself.', involves: ['Arcane Barrage', 'Arcane Missiles', 'Prismatic Bolt', 'Arcane Salvo'], needs: ['Prismatic Bolt', 'Arcane Salvo'] },
    { title: 'Surge and Touch', short: 'Press Surge first, then the Touch macro, then Missiles.', more: 'Both give Clearcasting, so you will have two Missiles ready. Touch is on a 45 s cooldown and Surge on 90 s, so every second Touch comes with a Surge.', involves: ['Arcane Surge', 'Touch of the Magi', 'Clearcasting', 'Arcane Missiles'], needs: ['Arcane Surge', 'Touch of the Magi'] },
    { title: 'Phoenix, Soul and pooling', short: 'Come into Arcane Soul with Salvo near 25.', more: 'Barrage is cast every GCD in Soul and each Salvo stack adds to it. The trainer builds toward 25 in the last 6 s of Surge. That is the trainer\'s habit, not a guide rule.', involves: ['Arcane Soul', 'Arcane Surge', 'Arcane Phoenix', 'Arcane Salvo'], needs: ['Memory of Al\'ar'], basis: 'assumed' },
    { title: 'Moving', short: 'Barrage, Orb and (with Slipstream) Missiles still work.', more: 'Blast, Prismatic Bolt and Surge need you standing still, so they wait until you stop moving.', involves: ['Arcane Barrage', 'Arcane Orb', 'Slipstream', 'Arcane Missiles'] },
  ],
  rotation: {
    idea: 'After every cast, read the list from the top and press the first line that applies. Opener: Arcane Surge, then the Touch macro, then Missiles on the Clearcasting.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and you are being hit', press: 'Prismatic Barrier plus a defensive', why: 'Staying alive beats damage.', key: 'DEF' },
        { when: 'An enemy is casting and Counterspell is ready', press: 'Counterspell', why: 'It is off the global cooldown, and a landed cast in a key costs more than a Blast.', key: 'CS' },
      ] },
      { title: 'Cooldowns', steps: [
        { when: 'Arcane Surge is ready and you can stand still', press: 'Arcane Surge', why: 'Use it on cooldown so it stays lined up with every second Touch.', key: 'SURGE', needs: ['Arcane Surge'] },
        { when: 'Touch of the Magi is ready and Surge is up, or Surge is 12+ s away', press: 'Barrage → Touch macro', why: 'It gives 4 charges and Clearcasting. Hold it if Surge is under 12 s away so they stay lined up.', key: 'TOUCH', needs: ['Touch of the Magi'], basis: 'assumed' },
      ] },
      { title: 'Priority list', note: 'The same order as SimulationCraft\'s Sunfury list.', steps: [
        { when: 'Arcane Soul is active', press: 'Arcane Barrage', why: 'Every Barrage in Soul keeps your Salvo and adds more.', key: 'BAR', needs: ['Memory of Al\'ar'] },
        { when: 'You have Clearcasting and under 12 Salvo', press: 'Arcane Missiles', why: 'Missiles adds a lot of Salvo, so you want room for it.', key: 'AM', needs: ['Arcane Missiles'] },
        { when: 'A Prismatic Bolt proc is up and Cumulative Power is 8', press: 'Prismatic Bolt', why: 'Gives you 4 charges and Clearcasting at the best damage.', key: 'PB', needs: ['Prismatic Bolt'] },
        { when: '4 charges, 12+ Salvo and Clearcasting', press: 'Arcane Barrage', why: 'Cash in the Salvo before Missiles pushes you into the 25 cap.', key: 'BAR' },
        { when: '4 charges and 25 Salvo', press: 'Arcane Barrage', why: 'Anything you build now would be wasted.', key: 'BAR' },
        { when: '5+ enemies, 4 charges, 12+ Salvo, Orb ready', press: 'Arcane Barrage', why: 'Rebuild the charges with Orb right after.', key: 'BAR', needs: ['Arcane Orb'] },
        { when: 'A Prismatic Bolt proc is up', press: 'Prismatic Bolt', why: 'It is stronger than your filler.', key: 'PB', needs: ['Prismatic Bolt'] },
        { when: 'Under 3 charges and Orb is ready (not right before Touch)', press: 'Arcane Orb', why: 'It rebuilds charges instantly.', key: 'ORB', needs: ['Arcane Orb'] },
        { when: 'Nothing else applies', press: 'Arcane Blast', why: 'Your filler. 12+ Salvo alone is not a reason to Barrage.', key: 'AB' },
        { when: 'You are out of mana', press: 'Arcane Barrage', why: 'It costs nothing.', key: 'BAR' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'You have Clearcasting and Slipstream', press: 'Arcane Missiles', why: 'Slipstream lets you channel while walking.', key: 'AM', needs: ['Slipstream'] },
        { when: '12+ Salvo or 4 charges', press: 'Arcane Barrage', why: 'It is instant, and worth it with that much stored.', key: 'BAR' },
        { when: 'Under 4 charges and Orb is ready', press: 'Arcane Orb', why: 'An instant that rebuilds charges.', key: 'ORB', needs: ['Arcane Orb'] },
      ] },
    ],
  },
  whys: [
    { title: 'Why 12 Salvo is the magic number', text: 'One Missiles adds roughly 10 to 13 Salvo. Under 12 there is room for it; at 12 or more the next Missiles would run into the 25 cap. That is why the list spends Salvo with Barrage first and casts Missiles afterwards.', needs: ['Arcane Salvo'] },
    { title: 'Why Surge and Touch go together', text: 'Surge is your burst and your mana. Touch stores 20% of your damage for 12 s and mostly lands when it ends, so you want your biggest hits inside that window. Both always give Clearcasting.', needs: ['Arcane Surge', 'Touch of the Magi'] },
    { title: 'Why Surge before Touch', text: 'In the top Warcraft Logs runs, Touch lands about 2 seconds after Surge. Pressing Surge on cooldown (90 s) and Touch on its 45 s timer keeps them lined up every second cycle.', basis: 'unchecked' },
    { title: 'Why mana does not matter much', text: 'Surge refills your mana fast and Barrage costs nothing. The build skips the Evocation refill, so Surge is your refill.', needs: ['Arcane Surge'] },
    { title: 'Why Blast, even on packs', text: 'Icy Veins and SimC both keep Arcane Blast as the AoE filler too. Arcane Orb and Barrage handle the extra targets.' },
  ],
  terms: [
    { term: 'Arcane Soul', meaning: 'The Sunfury 4 second window after Arcane Surge where Barrage is free to cast over and over.' },
    { term: 'The Touch macro', meaning: 'One key that presses Arcane Barrage and Touch of the Magi together, so Touch lands while Barrage flies.' },
  ],
  sources: [
    { name: 'SimulationCraft Arcane Mage action list', url: 'https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/mage_arcane.simc', usedFor: 'Priority order and conditions' },
    { name: 'Wowhead Arcane Mage rotation', url: 'https://www.wowhead.com/ptr/guide/classes/mage/arcane/rotation-cooldowns-pve-dps', usedFor: 'Opener and cooldown timing' },
    { name: 'Icy Veins Arcane Mage easy mode', url: 'https://www.icy-veins.com/wow/arcane-mage-pve-dps-easy-mode', usedFor: 'Beginner wording, Blast in AoE' },
    { name: 'Murlok.io top 50 Arcane Mages (Season 2 Mythic+)', url: 'https://murlok.io/mage/arcane/m+', usedFor: 'Which talents top players take' },
  ],
  talentAssumption: 'The default Mythic+ Sunfury build: Slipstream, High Voltage, Orb Barrage, Aegwynn\'s Technique, Arcane Soul (Memory of Al\'ar), Prismatic Bolt at 4 ranks; no Evocation, no Presence of Mind, no Arcane Pulse. A "Spellslinger" build would need its own rotation block.',
};
