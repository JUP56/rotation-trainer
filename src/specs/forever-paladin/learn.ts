import type { LearnContent } from '../../engine/learnTypes';

/**
 * Learn page text for WoW Forever Retribution Paladin (two-handed Seal of Command + Unsealed Wrath build).
 * SimulationCraft does not support Forever; the rotation is the trainer's rules (spec.ts RULE) from Warcraft Tavern and
 * wowtbc.gg, with spell data checked against thott.bot where docs/audit-2026-12-03.md says so. Seals, Holy Light and
 * Unsealed Wrath's stacking are not yet checked. Talent names are as in game and are not checked by the test.
 */
export const learn: LearnContent = {
  spec: 'forever-paladin',
  game: 'forever',
  title: 'Retribution Paladin (WoW Forever)',
  pitch: 'A melee paladin who keeps a Seal on every swing of a big two-handed weapon and presses whatever Holy button is ready.',
  basics: [
    'Keep a Seal up so every swing carries a Holy bonus.',
    'Press Judgement on cooldown, then Holy Strike, then Consecration when it falls off.',
    'At 3 Unsealed Wrath stacks, swap to Seal of Righteousness for one swing.',
    'If nothing is ready or affordable, just swing. Mana is your limit.',
  ],
  resources: [
    { name: 'Mana', short: 'Your limit. Retribution has no builder resource, so mana decides what you can press.', more: 'When the right button costs more than you have, let your swings work. Real mana costs are not in any guide, so the trainer\'s numbers are estimates.', basis: 'assumed' },
    { name: 'Unsealed Wrath stacks', short: 'Up to 3. At 3, swap Seals for one swing.', more: 'The sources do not say how stacks are gained and spent, so the trainer assumes one per swing under Seal of Command, spent by the Righteousness swing.', needs: ['Unsealed Wrath'], basis: 'assumed' },
  ],
  spells: [
    { name: 'Seal of Command', role: 'upkeep', key: 'SOC', short: 'Your main Seal. Its swing proc scales with spell power and weapon damage.', more: 'Judgement no longer uses it up in Forever, so you only recast it when it has gone.', needs: ['Seal of Command'], basis: 'unchecked' },
    { name: 'Seal of Righteousness', role: 'upkeep', key: 'SOR', short: 'Use it for one swing when Unsealed Wrath is at 3, then put Command back.', needs: ['Unsealed Wrath'], basis: 'unchecked' },
    { name: 'Seal of the Crusader', role: 'upkeep', key: 'SOTC', short: 'Before a long fight only. Its Judgement raises your Holy damage on the target.', more: 'It is weak alone. Only one Judgement per Paladin can sit on an enemy.', basis: 'unchecked' },
    { name: 'Judgement', role: 'builder', key: 'JUD', short: 'Instant, on cooldown. No longer uses up your Seal.', more: 'Sanctified Judgement can refund part of the Seal\'s mana cost, so it pays for itself.', needs: ['Sanctified Judgement'] },
    { name: 'Holy Strike', role: 'builder', key: 'HS', short: 'Instant Holy damage. Your button between Judgements.', more: 'It deals about 50% of weapon damage plus a bonus per rank. Sacred Arbiter adds 20% and refreshes every Judgement on the target.', needs: ['Sacred Arbiter'] },
    { name: 'Consecration', role: 'filler', key: 'CON', short: 'A patch of Holy damage on the ground. Best on groups.', more: 'It hits the first 4 enemies for moderate damage and the rest for very little, so it stops scaling past 4. Baseline at level 20.' },
    { name: 'Hammer of Wrath', role: 'spender', key: 'HOW', short: 'Only on a target under 20% health.', needs: ['Champion of the Light'] },
    { name: 'Exorcism', role: 'utility', key: 'EXO', short: 'Only on Undead (and Demons, per one guide). The last button on the list.' },
    { name: 'Hammer of Justice', role: 'interrupt', key: 'HOJ', short: 'A stun. Use it to stop an enemy cast.' },
    { name: 'Holy Light', role: 'defensive', key: 'HL', short: 'A heal. While leveling, mana is an extension of your health.', basis: 'unchecked' },
    { name: 'Divine Shield', role: 'defensive', key: 'DEF', short: 'Your priority defensive. Causes Forbearance, so it is long.', more: 'Divine Protection and Blessing of Protection stop you attacking, and all three cause Forbearance.' },
    { name: 'Mana Potion', role: 'utility', key: 'MP', short: 'Drink under 20% mana. Off the global cooldown.' },
  ],
  auras: [
    { name: 'Seal of Command (buff)', kind: 'buff', short: 'Your Seal is up. If no Seal is up, put one up first.', where: 'A buff icon above your health bar.' },
    { name: 'Unsealed Wrath (buff)', kind: 'buff', short: 'Stacks toward your Seal swap. They glow at 3.', needs: ['Unsealed Wrath'], where: 'Pips under your mana bar.' },
    { name: 'Judgement of the Crusader', kind: 'debuff', short: 'Put on the target before a long fight. Raises your Holy damage.', basis: 'unchecked' },
    { name: 'Consecration (debuff)', kind: 'debuff', short: 'Burning under the target. Shows seconds left on the nameplate.', where: 'The target\'s nameplate.' },
    { name: 'Champion of the Light', kind: 'passive', short: 'Turns up to 30% of your Intellect into spell power.', needs: ['Champion of the Light'] },
    { name: 'Twist of Light', kind: 'passive', short: 'A talent that replaces baseline seal twisting. Not in this build.', needs: ['Twist of Light'] },
  ],
  interactions: [
    { title: 'Unsealed Wrath and the Seal swap', short: 'Command builds stacks; at 3, swap to Righteousness for one swing.', more: 'Then Command goes back up. Warcraft Tavern calls it the burst step; wowtbc.gg calls the same trick "twisting".', involves: ['Seal of Command', 'Seal of Righteousness', 'Unsealed Wrath (buff)'], needs: ['Unsealed Wrath'], basis: 'assumed' },
    { title: 'Judgement and Holy Strike', short: 'Sacred Arbiter lets Holy Strike refresh your Judgement on the target.', involves: ['Judgement', 'Holy Strike'], needs: ['Sacred Arbiter'] },
    { title: 'Crusader first on long fights', short: 'Crusader\'s Judgement first, then Command keeps the debuff.', more: 'Judgement no longer uses up the Seal, so Command goes back up without losing the debuff.', involves: ['Seal of the Crusader', 'Judgement of the Crusader', 'Seal of Command', 'Judgement'], basis: 'unchecked' },
    { title: 'Consecration on groups', short: 'With 2+ enemies, Consecration moves up to right after Judgement.', involves: ['Consecration', 'Judgement'] },
  ],
  rotation: {
    idea: 'Keep a Seal on. Press Judgement on cooldown, then Holy Strike, then Consecration when it has fallen off. At 3 Unsealed Wrath, swap for one swing. Swing when nothing else is ready.',
    blocks: [
      { title: 'Always check first', steps: [
        { when: 'Health is under 35% while you are hit', press: 'Divine Shield', why: 'The priority defensive. If it is down, heal through with Holy Light.', key: 'DEF' },
        { when: 'You are out of melee range', press: 'Move back to the target', why: 'Your swings and Seals do nothing while you are away.', key: 'MOVE' },
        { when: 'An enemy is casting and Hammer of Justice is ready', press: 'Hammer of Justice', why: 'A landed cast costs the group more than a global cooldown.', key: 'HOJ' },
        { when: 'Mana is under 20% and a potion is ready', press: 'Mana Potion', why: 'Off the global cooldown.', key: 'MP' },
      ] },
      { title: 'Before the pull', steps: [
        { when: 'A boss that lives 40 s or more', press: 'Seal of the Crusader, then Judgement', why: 'Its Judgement raises your Holy damage for the whole fight.', key: 'SOTC', basis: 'assumed' },
        { when: 'A short fight', press: 'Seal of Command, then Judgement', why: 'Skip Crusader and go straight to your main Seal.', key: 'SOC' },
      ] },
      { title: 'Otherwise, from the top', steps: [
        { when: 'No Seal of Command or Righteousness is up', press: 'Seal of Command', why: 'Your default. Judgement no longer uses it up.', key: 'SOC', basis: 'unchecked' },
        { when: 'Unsealed Wrath is at 3', press: 'Seal of Righteousness', why: 'For one swing, then put Command back.', key: 'SOR', needs: ['Unsealed Wrath'], basis: 'assumed' },
        { when: '2+ enemies and no Consecration', press: 'Consecration', why: 'It is your AoE button.', key: 'CON' },
        { when: 'Judgement is ready', press: 'Judgement', why: 'On cooldown. It pays for itself.', key: 'JUD' },
        { when: 'Hammer of Wrath is ready and the target is under 20%', press: 'Hammer of Wrath', why: 'Both guides cast it only in the last 20%.', key: 'HOW' },
        { when: 'Holy Strike is ready', press: 'Holy Strike', why: 'Your button between Judgements.', key: 'HS' },
        { when: 'Consecration has fallen off and mana is fine', press: 'Consecration', why: 'Maintain it, after Holy Strike.', key: 'CON', basis: 'assumed' },
        { when: 'The target is Undead and Exorcism is ready', press: 'Exorcism', why: 'The last button; only works on those types.', key: 'EXO' },
        { when: 'Nothing is ready or worth the mana', press: 'Auto-attack (wait)', why: 'Swings with the Seal riding are most of your damage.', key: 'AA' },
      ] },
    ],
  },
  whys: [
    { title: 'Why Judgement is free value', text: 'In Forever, Judgement no longer uses up your Seal, so there is no choice between judging and keeping the Seal up. Sanctified Judgement can also refund mana.', needs: ['Sanctified Judgement'] },
    { title: 'Why Consecration stops at 4 enemies', text: 'It deals moderate damage to the first 4 enemies that enter it and very low damage to the rest, so it stops scaling on bigger packs. Everything else stays single-target.' },
    { title: 'Why Hammer of Wrath is last 20% only', text: 'Both Warcraft Tavern\'s list and wowtbc.gg cast it only in the last 20% of health. Champion of the Light makes it worth a button.', needs: ['Champion of the Light'] },
    { title: 'Why swing instead of casting', text: 'Retribution has no builder resource, so when the right button costs more than you have, waiting is better than a weaker press. Swings with the Seal riding are most of the damage.', basis: 'assumed' },
    { title: 'Why Divine Shield first', text: 'Divine Protection and Blessing of Protection stop you attacking, and all three cause Forbearance. Divine Shield is the one Warcraft Tavern prioritizes.' },
  ],
  terms: [
    { term: 'Seal twisting', meaning: 'Swapping Seals around a swing to get both bonuses. In this build it happens through Unsealed Wrath.' },
    { term: 'Forbearance', meaning: 'A debuff that stops you using another invulnerability for a while.' },
  ],
  sources: [
    { name: 'Warcraft Tavern Retribution Paladin guide', url: 'https://www.warcrafttavern.com/forever/guides/retribution-paladin/', usedFor: 'The priority order the page follows' },
    { name: 'wowtbc.gg Retribution Paladin guide', url: 'https://wowtbc.gg/warcraftforever/class-guides/retribution-paladin/', usedFor: 'Second opinion, seal twisting wording' },
    { name: 'Icy Veins Retribution Paladin guide', url: 'https://www.icy-veins.com/wow-forever/retribution-paladin-melee-dps-pve-guide', usedFor: 'Leveling and mana advice' },
  ],
  talentAssumption: 'The two-handed Seal of Command + Unsealed Wrath build, roughly 12 Holy / 8 Protection / 31 Retribution. The exact point split is not in any source. Forever\'s hybrid trees cannot be imported yet.',
};
