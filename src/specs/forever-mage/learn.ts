import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Arcane/Fire Mage (32/16/3 build with Pyroblast and Heating Up).
 * SimulationCraft does not support Forever, so the rotation is the trainer's own rules (spec.ts RULE) as checked
 * against thott.bot's game files and the guides on the Sources tab (docs/audit-2026-12-03.md lists what is verified).
 * Forever's hybrid talent trees cannot be imported yet, so `needs` names are as written in game and are not
 * checked by the test. `basis: 'unchecked'` marks lines from a guide that no game file or sim has confirmed.
 */
export const learn: LearnContent = {
  spec: 'forever-mage',
  game: 'forever',
  title: 'Arcane/Fire Mage (WoW Forever)',
  pitch: 'A caster who stacks Arcane Blast for a bonus that boosts every spell, then fires off your biggest hits while it lasts.',
  basics: [
    'Open an 18 second "window" by casting Arcane Blast, up to 4 stacks.',
    'Spend the window on your biggest hits: Missiles, Arcane Wrath and Pyroblast.',
    'Weave Fire Blast to bank Heating Up for a cheaper Pyroblast.',
    'Watch your mana: each Blast costs more than the last.',
  ],
  resources: [
    { name: 'Mana', short: 'Your fuel. Mana is the real limit, so you aim to spend it all.', more: 'Each Arcane Blast stack makes the next Blast cost much more. Ending a boss fight near 0 mana is the goal, unless another pull follows.', basis: 'unchecked' },
    { name: 'Arcane Blast stacks', short: 'Up to 4. Each adds about 12% of your Intellect as spell damage.', more: 'The bonus helps every spell, Fire included. The window lasts 18 s from the first Blast, and later Blasts do not extend it.' },
    { name: 'Heating Up', short: 'Up to 3. Each stack makes Pyroblast 25% quicker to cast.', more: 'Fire Blast always gives 1 stack, and 2 on a crit. Stacks last 20 s, so you can bank them between windows.', needs: ['Pyroblast', 'Heating Up'] },
  ],
  spells: [
    { name: 'Arcane Blast', role: 'builder', key: 'AB', short: 'Casts in 1.5 s. Starts the window and adds a stack.', more: 'It also has a chance to give Missile Barrage. A fifth Blast adds nothing, so stop at 4.' },
    { name: 'Arcane Missiles', role: 'spender', key: 'AM', short: 'Free, half-length Missiles when Missile Barrage procs.', more: 'Fire them at 2+ stacks. They do not use up Clearcasting, so you keep both procs.', needs: ['Missile Barrage'] },
    { name: 'Arcane Wrath', role: 'spender', key: 'AW', short: 'A big hit on a 6 s cooldown. Scales with your max mana.', more: 'With Accelerant it casts in 3 s. About two casts fit in a window.', needs: ['Arcane Wrath'] },
    { name: 'Pyroblast', role: 'spender', key: 'PY', short: 'The build\'s biggest hit. 1.5 s cast with 3 Heating Up.', more: 'Its normal cast is 6 s; each Heating Up cuts 25%. Only Fire crits ignite, so a Pyroblast crit is the big one.', needs: ['Pyroblast'] },
    { name: 'Presence of Mind', role: 'cooldown', key: 'POM', short: 'Makes your next spell instant. Use it on Pyroblast.', more: 'It saves the full cast time, so it is worth most on a 6 s Pyroblast with no Heating Up. Use it at 4 stacks.', needs: ['Presence of Mind'] },
    { name: 'Arcane Power', role: 'cooldown', key: 'AP', short: '+30% damage for 15 s, at +30% mana cost. Use at 4 stacks.', more: 'Press it after the 4th stack, so your expensive Blasts are not taxed, and only with 6+ s of window left.', needs: ['Arcane Power'] },
    { name: 'Fire Blast', role: 'builder', key: 'FB', short: 'Instant. Always gives Heating Up. Your move-while-casting button.', more: 'Fire it whenever it is ready and Heating Up is not full. Incineration gives it extra crit chance.', needs: ['Incineration'] },
    { name: 'Scorch', role: 'filler', key: 'SC', short: 'A cheap filler, also fishing for Heating Up crits.', more: 'The trainer uses it late in a window, when another Blast would be wasted.' },
    { name: 'Arcane Explosion', role: 'filler', key: 'AE', short: 'Your AoE button on 3+ enemies. Instant, so spam it.' },
    { name: 'Flamestrike', role: 'utility', key: 'FS', short: 'A burning patch for 5+ stacked enemies. One per target.' },
    { name: 'Evocation', role: 'utility', key: 'EV', short: 'Refill mana. Cast it between windows, never in one.' },
    { name: 'Mana Gem', role: 'utility', key: 'GEM', short: 'Mana on its own cooldown. Use it early, below 40% mana.', basis: 'unchecked' },
    { name: 'Frostbolt (rank 1)', role: 'filler', key: 'FBR', short: 'Nearly free. Use it when mana is low and you cannot afford more.', more: 'It can proc Missile Barrage. Do not expect Clearcasting from it.', basis: 'unchecked' },
    { name: 'Frost Nova and Blink', role: 'defensive', key: 'DEF', short: 'Get out of danger: Nova, Blink, then Mana Shield or a potion.' },
  ],
  auras: [
    { name: 'Arcane Blast window', kind: 'buff', short: 'Your stacks, with seconds left. Empty means no window.', where: 'A bright orb icon with a stack count.' },
    { name: 'Clearcasting', kind: 'proc', short: 'Your next cast costs no mana. Spend it on the priciest cast.', more: 'Usually that is the 3rd or 4th Blast, or Arcane Wrath. A free cast on a 1st-stack Blast saves almost nothing.', needs: ['Arcane Concentration'], where: 'A crystal icon.' },
    { name: 'Missile Barrage', kind: 'proc', short: 'Free, half-length Arcane Missiles ready to cast.', more: 'Arcane Blast gives it a 40% chance. If you already hold one, a second proc is lost, so fire it before the next Blast.', needs: ['Missile Barrage'], where: 'Arrow icons.' },
    { name: 'Heating Up (buff)', kind: 'buff', short: 'Stacks that speed up Pyroblast. Lasts 20 s.', needs: ['Heating Up'], where: 'A flame icon with a count.' },
    { name: 'Arcane Mind', kind: 'passive', short: 'Arcane crits hit for about double, not 1.5 times.', needs: ['Arcane Mind'] },
    { name: 'Arcane Meditation and Mage Armor', kind: 'passive', short: 'Let some mana regeneration continue while casting.', more: 'Wear Mage Armor in every fight.', basis: 'unchecked' },
  ],
  interactions: [
    { title: 'Stacks boost every spell', short: 'Arcane stacks buff Fire spells too, so Pyroblast gains from them.', more: 'Build the stacks fast, then land your biggest-coefficient spells while the bonus is maxed.', involves: ['Arcane Blast window', 'Pyroblast', 'Arcane Wrath', 'Arcane Missiles'] },
    { title: 'Two procs at once', short: 'Fire the Missiles first, and keep Clearcasting for the next Blast.', more: 'Missile Barrage does not use up Clearcasting. Blasting first risks a second Barrage proc that would be lost.', involves: ['Missile Barrage', 'Clearcasting', 'Arcane Blast'] },
    { title: 'Heating Up and Pyroblast', short: 'Bank 3 Heating Up in the gap, then Pyroblast early in the window.', involves: ['Heating Up (buff)', 'Pyroblast', 'Fire Blast'], needs: ['Pyroblast'] },
    { title: 'Presence of Mind or Heating Up', short: 'Use PoM at 4 stacks on a Pyroblast; let Heating Up cover the rest.', more: 'PoM on a 1.5 s Pyroblast saves only 1.5 s, but on a 6 s one it saves 6.', involves: ['Presence of Mind', 'Pyroblast', 'Heating Up (buff)'], needs: ['Presence of Mind'] },
    { title: 'Arcane Power and mana', short: 'It raises mana costs by 30%, so press it after your Blasts.', involves: ['Arcane Power', 'Arcane Blast'], needs: ['Arcane Power'] },
  ],
  rotation: {
    idea: 'Open a window with Arcane Blast. Build to 4 stacks, spend the window on your biggest hits, and let it drop. If mana is low, fish with cheap spells instead of opening one.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while you are hit', press: 'Frost Nova, Blink, Mana Shield, potion', why: 'Staying alive comes first.', key: 'DEF' },
        { when: 'You must move', press: 'Fire Blast (or Arcane Explosion on a pack)', why: 'They are instant.', key: 'FB' },
      ] },
      { title: 'Three or more enemies', steps: [
        { when: 'Clearcasting is up', press: 'Arcane Explosion', why: 'Spend it on the spell you spam anyway.', key: 'AE' },
        { when: '5+ stacked enemies, no Flamestrike burning', press: 'Flamestrike', why: 'Only one can tick per target.', key: 'FS' },
        { when: 'Otherwise', press: 'Arcane Explosion', why: 'Do not spend mana building Blast stacks on a pack.', key: 'AE' },
      ] },
      { title: 'Low on mana', steps: [
        { when: 'Mana is nearly empty and no window is running', press: 'Evocation', why: 'So the next window starts full.', key: 'EV' },
        { when: 'Under 40% mana and a Mana Gem is ready', press: 'Mana Gem', why: 'Use it early so its cooldown starts.', key: 'GEM', basis: 'unchecked' },
        { when: 'Missile Barrage is up', press: 'Arcane Missiles', why: 'It costs nothing.', key: 'AM' },
        { when: 'Under 30% mana and nothing else', press: 'Frostbolt rank 1', why: 'It is nearly free and can proc Missile Barrage.', key: 'FBR', basis: 'unchecked' },
      ] },
      { title: 'Single target, no window', steps: [
        { when: 'You can afford a window', press: 'Arcane Blast', why: 'The first Blast starts the 18 s window.', key: 'AB' },
      ] },
      { title: 'Single target, window running', steps: [
        { when: '4 stacks, 6+ s left, and Arcane Power is ready', press: 'Arcane Power', why: '+30% damage on top of maxed spell damage.', key: 'AP', needs: ['Arcane Power'] },
        { when: '2+ stacks and Missile Barrage is up', press: 'Arcane Missiles', why: 'They get the stack bonus, and Clearcasting stays.', key: 'AM', needs: ['Missile Barrage'] },
        { when: '3 Heating Up and 3+ stacks', press: 'Pyroblast', why: 'A 1.5 s cast: your biggest hit.', key: 'PY', needs: ['Pyroblast'] },
        { when: '4 stacks and Presence of Mind is ready', press: 'Presence of Mind then Pyroblast', why: 'An instant full Pyroblast at max damage.', key: 'POM', needs: ['Presence of Mind'] },
        { when: 'Fire Blast is ready and Heating Up is not full', press: 'Fire Blast', why: 'It always gives Heating Up.', key: 'FB' },
        { when: '3+ stacks, Arcane Wrath is ready, 3+ s left', press: 'Arcane Wrath', why: 'It scales with your max mana and stacks.', key: 'AW', needs: ['Arcane Wrath'] },
        { when: 'Under 4 stacks and time for one more cast', press: 'Arcane Blast', why: 'Keep building. Clearcasting is best spent here.', key: 'AB' },
        { when: 'Late in the window', press: 'Scorch', why: 'A Blast would raise the bonus for nothing.', key: 'SC' },
      ] },
    ],
  },
  whys: [
    { title: 'Why 4 stacks and then stop', text: 'The 4th stack costs one cast and your priciest Blast, and pays back about 12% of your Intellect on every cast after it. Take it if 2 or more spenders will land after it. A 5th Blast adds nothing.' },
    { title: 'Why Clearcasting goes on the expensive cast', text: 'Each Blast costs more than the last, so a free 3rd or 4th Blast saves far more mana than a free 1st one.', basis: 'unchecked' },
    { title: 'Why bank Heating Up in the gap', text: 'Heating Up lasts 20 s, longer than the gap between windows, so you can bank 3 and spend them early in the next window.' },
    { title: 'Why Arcane Power comes after the Blasts', text: 'It raises mana costs by 30%. Pressing it after the 4th stack means the expensive building Blasts are not taxed and all 15 s go to spenders.' },
    { title: 'Why not open a window on low mana', text: 'A window you cannot afford gets stuck at low stacks. Fishing with cheap spells until mana recovers beats it.', basis: 'assumed' },
    { title: 'Why Evocation in the gap', text: 'Channeling at 3 stacks throws away the rest of the window. So it is only suggested when no window is running.' },
  ],
  terms: [
    { term: 'Window', meaning: 'The 18 seconds that start with your first Arcane Blast, while its stacks boost your spells.' },
    { term: 'Fishing', meaning: 'Casting cheap spells hoping for a proc, instead of expensive ones.' },
  ],
  sources: [
    { name: 'thott.bot', url: 'https://thott.bot', usedFor: 'Game-file spell data for Forever (see docs/audit-2026-12-03.md)' },
    { name: 'Wowhead Forever Arcane Mage talent builds', url: 'https://www.wowhead.com/forever/guide/classes/mage/arcane/talent-builds-pve-dps', usedFor: 'Priorities and stat notes' },
    { name: 'Warcraft Tavern Arcane Mage guide', url: 'https://www.warcrafttavern.com/forever/guides/arcane-mage/', usedFor: 'Priority order for the build' },
  ],
  talentAssumption: 'The 32/16/3 Arcane-Fire build with Pyroblast, Heating Up, Presence of Mind, Arcane Power, Accelerant and Missile Barrage. Forever\'s hybrid trees cannot be imported yet, so other builds are not covered.',
};
