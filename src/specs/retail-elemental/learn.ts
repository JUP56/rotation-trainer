import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for Elemental Shaman (Farseer). The rotation follows SimulationCraft's Elemental action list
 * (shaman_elemental.simc, midnight branch, `single_target` and `aoe`), simplified to the rules the trainer's
 * `decide()` uses, with Method's Farseer notes for wording. `needs` lists the talents a line depends on.
 */
export const learn: LearnContent = {
  spec: 'retail-elemental',
  game: 'retail',
  title: 'Elemental Shaman (Farseer)',
  pitch: 'A caster who throws lightning and lava, saves up Maelstrom, then releases it in heavy hits while spirit Ancestors copy your spells.',
  basics: [
    'Lightning Bolt and Lava Burst build Maelstrom. Elemental Blast and Earthquake spend it.',
    'Keep Flame Shock on the target, so Lava Burst always crits.',
    'Use Stormkeeper, Ancestral Swiftness and Ascendance on cooldown.',
    'Check first: danger, interrupts, and whether you have to move.',
  ],
  resources: [
    { name: 'Maelstrom', short: 'Your spender bar. Builders fill it, spenders empty it.', more: 'Two marks on the bar show what you can afford: Earthquake at 60 and Elemental Blast at 90. The cap is 175 in Mythic+ and 125 in raid, so spend before you hit it.', needs: ['Primordial Capacity'] },
    { name: 'Lava Burst charges', short: 'Lava Burst holds more than one charge. Watch the corner of its icon.', more: 'With Elemental Reverb it holds three charges. A Lava Surge proc also gives you a free instant one.', needs: ['Elemental Reverb'] },
  ],
  spells: [
    { name: 'Lightning Bolt', role: 'filler', key: 'LB', short: 'Your filler on one or two targets. Builds Maelstrom.' },
    { name: 'Chain Lightning', role: 'filler', key: 'CL', short: 'Your filler on packs. Hits several enemies.', more: 'On two targets it replaces Lightning Bolt. On three or more it is your main builder.' },
    { name: 'Lava Burst', role: 'builder', key: 'LVB', short: 'Always crits on a Flame Shocked target. Never press it twice in a row.', more: 'It makes your next non-Fire spell 15% stronger (Master of the Elements), so follow it with a bigger spell, not another Lava Burst.', needs: ['Lava Burst', 'Master of the Elements'] },
    { name: 'Flame Shock', role: 'upkeep', key: 'FS', short: 'A damage-over-time you keep up. Refresh it with 6 s or less.', more: 'Without it Lava Burst loses its guaranteed crit. Its ticks can also proc Lava Surge.' },
    { name: 'Voltaic Blaze', role: 'upkeep', key: 'FS', short: 'On cooldown against two or more targets. Spreads Flame Shock.', more: 'More Flame Shocks means more Lava Surge procs. In the Mythic+ trainer it shares the Flame Shock button.', needs: ['Voltaic Blaze'] },
    { name: 'Elemental Blast', role: 'spender', key: 'EB', short: 'Single-target spender. Costs 90 Maelstrom.', more: 'Spend it right after Lava Burst so Master of the Elements lands on it, or when you are within 15 of the cap.', needs: ['Elemental Blast'] },
    { name: 'Earthquake', role: 'spender', key: 'EQ', short: 'Your AoE spender. Costs 60 Maelstrom. Instant.', more: 'Your Ancestors copy it, so with them out it beats Elemental Blast on packs.', needs: ['Earthquake'] },
    { name: 'Stormkeeper', role: 'cooldown', key: 'SK', short: 'Empowers your next two Lightning spells and calls an Ancestor.', more: 'Use it on cooldown. Hold it only for damage boosts or more targets, and never longer than about 10 s.', needs: ['Stormkeeper'] },
    { name: 'Ancestral Swiftness', role: 'cooldown', key: 'AS', short: 'Calls an Ancestor and makes your next cast instant.', more: 'Follow it with a spell that has a cast time, not Earth Shock, so you get the benefit.', needs: ['Ancestral Swiftness'] },
    { name: 'Ascendance', role: 'cooldown', key: 'ASC', short: 'Your burst cooldown. Use it with trinket, potion and Bloodlust.', needs: ['Ascendance'] },
    { name: 'Wind Shear', role: 'interrupt', key: 'WS', short: 'Interrupt an enemy cast. Off the global cooldown.' },
    { name: 'Astral Shift', role: 'defensive', key: 'DEF', short: 'Takes 40% less damage. Off the global cooldown.' },
    { name: 'Spiritwalker\'s Grace', role: 'movement', key: 'SWG', short: 'Lets you cast while moving for a few seconds.', more: 'Method pairs it with Ascendance. Use it when you have to run and have no instant spell ready.', needs: ['Spiritwalker\'s Grace'] },
    { name: 'Earth Shock', role: 'spender', key: 'ES', short: 'A single-target spender. Not used when you have Elemental Blast.' },
  ],
  auras: [
    { name: 'Lava Surge', kind: 'proc', short: 'Your next Lava Burst is instant.', more: 'It comes from Flame Shock ticking. Orange arcs light up on both sides of your bars.', where: 'Orange arcs on both sides of the bars.' },
    { name: 'Master of the Elements', kind: 'buff', short: 'Your next non-Fire spell hits 15% harder.', more: 'Lava Burst grants it. That is why you never cast two Lava Bursts in a row.', needs: ['Master of the Elements'], where: 'A buff icon above your health bar.' },
    { name: 'Ancestors', kind: 'buff', short: 'Spirit helpers that copy your spells for a while.', more: 'They turn single-target spells into a guaranteed-crit Lava Burst, and your AoE spells into a 5-target Chain Lightning. Stormkeeper and Ancestral Swiftness both call one.', needs: ['Call of the Ancestors'], where: 'A buff icon with a timer.' },
    { name: 'Stormkeeper charges', kind: 'buff', short: 'Your next two Lightning spells are stronger. A glow shows it.', needs: ['Stormkeeper'], where: 'A glow on Lightning spells.' },
    { name: 'Free spender', kind: 'proc', short: 'The 4-piece tier set makes your next spender cost nothing.', more: 'After Stormkeeper or Lava Burst fades, your next 2 Lightning spells and Lava Burst hit harder too. Method says to alternate builders and spenders even when you lack the Maelstrom.', where: 'A gold dome on top.' },
    { name: 'Ascendance (buff)', kind: 'buff', short: 'Your burst window is open. Line up everything inside it.', needs: ['Ascendance'] },
    { name: 'Flame Shock (debuff)', kind: 'debuff', short: 'The DoT on your target. Watch its timer on the nameplate.', where: 'The target\'s nameplate.' },
    { name: 'Routine Communication', kind: 'passive', short: 'Gives you random extra Ancestors during the fight.', needs: ['Routine Communication'] },
    { name: 'Eye of the Storm', kind: 'passive', short: 'Lowers the Maelstrom needed for your spenders.', needs: ['Eye of the Storm'] },
  ],
  interactions: [
    { title: 'Lava Burst then a spender', short: 'Lava Burst gives Master of the Elements; the next spell is bigger.', more: 'Cast Lava Burst, then press Elemental Blast (or Earthquake on packs) so the 15% lands on your biggest hit. Never Lava Burst twice.', involves: ['Lava Burst', 'Master of the Elements', 'Elemental Blast', 'Earthquake'], needs: ['Master of the Elements'] },
    { title: 'Flame Shock feeds Lava Burst', short: 'Flame Shock makes Lava Burst always crit and procs Lava Surge.', involves: ['Flame Shock', 'Lava Burst', 'Lava Surge'] },
    { title: 'Ancestors copy your spells', short: 'Single target: a Lava Burst copy. AoE: a Chain Lightning copy.', more: 'This is why every cooldown goes out on cooldown. It is also why packs prefer Earthquake while Ancestors are out, and Elemental Blast when they are not.', involves: ['Ancestors', 'Stormkeeper charges', 'Ancestral Swiftness', 'Earthquake'], needs: ['Call of the Ancestors'] },
    { title: 'Cooldown order', short: 'Stormkeeper, then Ancestral Swiftness, then Ascendance.', involves: ['Stormkeeper', 'Ancestral Swiftness', 'Ascendance'], needs: ['Stormkeeper', 'Ancestral Swiftness', 'Ascendance'] },
    { title: 'Moving', short: 'Use instants: Lava Surge Lava Burst, Earthquake, Flame Shock.', more: 'Or press Spiritwalker\'s Grace and keep casting. Everything with a cast time fails otherwise.', involves: ['Lava Surge', 'Earthquake', 'Flame Shock', 'Spiritwalker\'s Grace'] },
  ],
  rotation: {
    idea: 'Keep Flame Shock up. Press Lava Burst, then a spender while Master of the Elements is active. Fill with Lightning Bolt (Chain Lightning on packs). Cooldowns go out on cooldown.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% and you are being hit', press: 'Astral Shift', why: 'It is off the global cooldown, so keep casting after.', key: 'DEF' },
        { when: 'An enemy is casting and Wind Shear is ready', press: 'Wind Shear', why: 'Stopping a cast beats a spell of damage.', key: 'WS' },
        { when: 'You must move and have no instant', press: 'Spiritwalker\'s Grace', why: 'It lets you keep casting while moving.', key: 'SWG', needs: ['Spiritwalker\'s Grace'] },
      ] },
      { title: 'Cooldowns', note: 'On cooldown, in this order.', steps: [
        { when: 'Stormkeeper is ready', press: 'Stormkeeper', why: 'Empowers your Lightning and calls an Ancestor.', key: 'SK', needs: ['Stormkeeper'] },
        { when: 'Ancestral Swiftness is ready', press: 'Ancestral Swiftness', why: 'Its Ancestor is a big share of Farseer damage.', key: 'AS', needs: ['Ancestral Swiftness'] },
        { when: 'Ascendance is ready', press: 'Ascendance', why: 'Use it with your trinket, potion and Bloodlust.', key: 'ASC', needs: ['Ascendance'] },
      ] },
      { title: 'One or two enemies', steps: [
        { when: 'Flame Shock has 6 s or less left', press: 'Flame Shock', why: 'Lava Burst only always crits on a Flame Shocked target.', key: 'FS' },
        { when: 'You are within 15 Maelstrom of the cap', press: 'Elemental Blast', why: 'So the next builder is not wasted.', key: 'EB', needs: ['Elemental Blast'] },
        { when: 'Master of the Elements is not up and Lava Burst is ready', press: 'Lava Burst', why: 'It gives the 15% bonus for your next spell.', key: 'LVB', needs: ['Master of the Elements'] },
        { when: 'Master of the Elements is up and you can afford it', press: 'Elemental Blast', why: 'Put the 15% on your biggest hit.', key: 'EB', needs: ['Master of the Elements', 'Elemental Blast'] },
        { when: 'Nothing else applies', press: 'Lightning Bolt (Chain Lightning on two)', why: 'Your filler. It builds Maelstrom.', key: 'LB' },
      ] },
      { title: 'Three or more enemies', steps: [
        { when: 'Voltaic Blaze is ready (Mythic+ build)', press: 'Voltaic Blaze', why: 'It spreads Flame Shock, which feeds Lava Surge.', key: 'FS', needs: ['Voltaic Blaze'] },
        { when: 'Lava Surge has procced', press: 'Lava Burst', why: 'An instant Lava Burst, ideally on a proc.', key: 'LVB' },
        { when: 'Ancestors are up and you can afford it', press: 'Earthquake', why: 'They copy it, so it beats Elemental Blast.', key: 'EQ', needs: ['Earthquake', 'Call of the Ancestors'] },
        { when: '5+ enemies and you can afford it', press: 'Earthquake', why: 'Whether or not Ancestors are up.', key: 'EQ', needs: ['Earthquake'] },
        { when: '3 to 5 enemies, no Ancestors, can afford it', press: 'Elemental Blast', why: 'A single big hit is worth more.', key: 'EB', needs: ['Elemental Blast'] },
        { when: 'Nothing else applies', press: 'Chain Lightning', why: 'Your AoE builder.', key: 'CL' },
      ] },
      { title: 'When you must move', steps: [
        { when: 'Lava Surge has procced', press: 'Lava Burst', why: 'An instant, and the best use of the proc.', key: 'LVB' },
        { when: '3+ enemies and you have the Maelstrom', press: 'Earthquake', why: 'It is instant.', key: 'EQ', needs: ['Earthquake'] },
        { when: 'Flame Shock is low', press: 'Flame Shock', why: 'Instant, and it keeps Lava Burst critting.', key: 'FS' },
      ] },
    ],
  },
  whys: [
    { title: 'Why alternate Lava Burst and a spender', text: 'Lava Burst makes your next non-Fire spell 15% stronger. A second Lava Burst does not benefit, so the pattern is: Lava Burst, then something bigger, then back.', needs: ['Master of the Elements'] },
    { title: 'Why Farseer wants every cooldown on cooldown', text: 'Stormkeeper and Ancestral Swiftness each call an Ancestor, and Ancestors copy your spells. Holding the cooldown means fewer Ancestors, which is lost damage.', needs: ['Call of the Ancestors'] },
    { title: 'Why not cap Maelstrom', text: 'Any builder that lands while you are full wastes its Maelstrom. Within 15 of the cap, Elemental Blast comes first.', needs: ['Primordial Capacity'] },
    { title: 'Why Ancestral Swiftness goes before a long cast', text: 'Its cooldown only starts after the instant cast it grants. Follow it with a spell that has a cast time so you use the instant well, not on Earth Shock.', needs: ['Ancestral Swiftness'] },
    { title: 'Why the tier set changes spenders', text: 'The 2-piece makes Earth Shock, Earthquake and Elemental Blast hit 25% harder. The 4-piece makes the next spender free after Stormkeeper or Lava Burst fades. So Method says alternate builders and spenders even when short on Maelstrom.' },
    { title: 'Why movement is the weak spot', text: 'Elemental has no quiet movement spell. Use Spiritwalker\'s Grace and Nature\'s Swiftness, ask an Evoker for Time Spiral, and fall back to instants.', needs: ['Spiritwalker\'s Grace'] },
  ],
  terms: [
    { term: 'Farseer', meaning: 'The hero talent tree whose power comes from spirit Ancestors copying your spells.' },
    { term: 'Lava Surge', meaning: 'The proc from Flame Shock that makes your next Lava Burst instant.' },
  ],
  sources: [
    { name: 'SimulationCraft Elemental Shaman action list', url: 'https://github.com/simulationcraft/simc/blob/midnight/ActionPriorityLists/default/shaman_elemental.simc', usedFor: 'Priority order, AoE thresholds, cooldown order' },
    { name: 'Method Elemental Shaman guide', url: 'https://www.method.gg/guides/elemental-shaman/playstyle-and-rotation', usedFor: 'Farseer wording, cooldown tips, tier set tips' },
    { name: 'Wowhead Elemental Shaman guide', url: 'https://www.wowhead.com/guide/classes/shaman/elemental/abilities-talents-pve-dps', usedFor: 'Movement notes' },
  ],
  talentAssumption: 'The default Farseer build: Master of the Elements, Elemental Blast, Earthquake, Stormkeeper, Ancestral Swiftness, Ascendance, Primordial Capacity, Call of the Ancestors; Voltaic Blaze in the Mythic+ build. Other builds (for example without Master of the Elements) change the Lava Burst lines.',
};
