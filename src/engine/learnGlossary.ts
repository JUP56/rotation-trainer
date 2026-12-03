/**
 * Words every new player meets, explained once for all specs. Spec files only add
 * what is particular to their own spec (see `terms` in learnTypes.ts).
 * The Learn page shows these as hover tooltips on the word wherever it appears.
 */
export const GLOSSARY: { term: string; meaning: string }[] = [
  { term: 'Global cooldown (GCD)', meaning: 'After most spells there is a short lockout, about 1.5 seconds at the start and shorter with Haste, before you can press the next one. Hitting a button the instant it unlocks is most of what a rotation is.' },
  { term: 'Cooldown', meaning: 'The wait before you can use a spell again. A button that is greyed with a clock is on cooldown.' },
  { term: 'Off the global cooldown', meaning: 'Some buttons (interrupts, many defensives, trinkets) can be pressed in the gap without waiting for the lockout, so they never cost you a cast.' },
  { term: 'Proc', meaning: 'A bonus that triggers by chance or by a condition, like a free cast or an instant cast. Games call it a proc; the trainer lights it up around your bars.' },
  { term: 'Resource', meaning: 'The bar a spec spends to cast: mana, Maelstrom, Fury, energy, combo points. Each spec builds one kind of resource with some spells and spends it with others.' },
  { term: 'Builder and spender', meaning: 'A builder adds to your resource, a spender uses it up. Most rotations are "build, then spend at the right moment".' },
  { term: 'Filler', meaning: 'The spell you cast when nothing better is available. It is the one you press most, so it should be cheap, safe and always usable.' },
  { term: 'Priority list', meaning: 'A list of "if this, press that" rules, read from the top after every cast. The first rule that applies wins.' },
  { term: 'Stack', meaning: 'A buff or debuff that builds up in steps, such as 3 stacks of something. The number sits in the corner of its icon.' },
  { term: 'Channel', meaning: 'A spell you hold down that keeps working for a few seconds. Moving or pressing another button stops it.' },
  { term: 'Cast time', meaning: 'How long you have to stand still while a spell finishes. Instant spells have none, which is why they are the ones you use while moving.' },
  { term: 'DoT and bleed', meaning: 'Damage over time. You apply it once and it ticks for several seconds; you refresh it before it runs out, not after.' },
  { term: 'AoE and single target', meaning: 'AoE means hitting several enemies at once. Many specs switch to different buttons at three or more enemies.' },
  { term: 'Interrupt', meaning: 'A short spell that stops an enemy cast. Use it when the enemy is casting something dangerous; it is usually off the global cooldown.' },
  { term: 'Burst window', meaning: 'A stretch when you have stacked your big cooldowns and potion so you do much more damage. You line your best spells up inside it.' },
  { term: 'Haste', meaning: 'A stat that makes casts, the global cooldown and often your resource gain faster.' },
  { term: 'Critical strike (crit)', meaning: 'A hit that lands for extra damage, by chance. Some spells are guaranteed to crit under the right conditions.' },
];
