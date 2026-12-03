/**
 * Learn page content: the shape of the structured text each spec provides.
 * Plain data, no HTML, no code: the Learn page renders it later (phase 5), so the same
 * text can appear as a card line, a hover tooltip or a pop-out window.
 *
 * Layers of detail, shortest first (the page shows one layer at a time to avoid overload):
 *   name / short  one line you can read at a glance        -> card or list row
 *   more          two or three sentences                    -> hover tooltip or pop-out
 *   interactions  how two or more things combine            -> "How it fits together"
 *   rotation      when to press what, each step with a why  -> "The rotation"
 *   whys          one-paragraph reasons from the old Min-Max Theory tab -> "Why it works"
 */

/** What a button is for. */
export type SpellRole = 'builder' | 'spender' | 'filler' | 'cooldown' | 'defensive' | 'interrupt' | 'utility' | 'movement' | 'upkeep';

/** What kind of thing a status is. Procs are random or conditional bonuses; passives are always on. */
export type AuraKind = 'proc' | 'passive' | 'buff' | 'debuff' | 'resource';

/**
 * How well a statement is backed. Left out means it comes straight from SimulationCraft's action list
 * or spell data (retail) or from the game files (Forever). `unchecked`: from a guide, not yet checked
 * against the game files or a sim. `assumed`: the trainer's own rule or number (the page shows it as
 * "the trainer's guess" so nobody mistakes it for fact).
 */
export type Basis = 'unchecked' | 'assumed';

interface Base {
  /** Talents this line only applies to (retail: names from the spec's talents.json, checked by the test; Forever: talent names as written in-game, not yet checked because Forever's hybrid trees can't be imported). */
  needs?: string[];
  basis?: Basis;
}

export interface Entry extends Base {
  name: string;
  /** One line, plain English, what it does or when you care. */
  short: string;
  /** Two or three sentences for a tooltip or pop-out. Optional. */
  more?: string;
}

export interface LearnSpell extends Entry {
  role: SpellRole;
  /** The trainer's spell key (the `SP` key in the spec file), so the page can draw the same coloured tag. */
  key?: string;
}

export interface LearnAura extends Entry {
  kind: AuraKind;
  /** Where to spot it on screen in the trainer. */
  where?: string;
}

export interface Interaction extends Base {
  title: string;
  short: string;
  more?: string;
  /** Names of the spells and auras involved (each must be a spell or aura name in this spec's content). */
  involves: string[];
}

export interface RotationStep extends Base {
  /** The condition, as a plain phrase: "You have Clearcasting and under 12 Salvo". */
  when: string;
  /** What to press. */
  press: string;
  /** Why, in a sentence. */
  why: string;
  key?: string;
}

export interface RotationBlock {
  title: string;
  /** Optional one-liner under the title. */
  note?: string;
  /** Read from the top; press the first line that applies. */
  steps: RotationStep[];
}

export interface WhyLine extends Base {
  title: string;
  text: string;
}

export interface SourceNote {
  name: string;
  url?: string;
  /** What this source was used for. */
  usedFor: string;
}

export interface LearnContent {
  /** The spec folder name under src/specs (the registry maps it to its page ids, e.g. retail-arcane -> arM, arR). */
  spec: string;
  game: 'retail' | 'forever';
  /** "Arcane Mage (Sunfury)" */
  title: string;
  /** One sentence for someone who has never played it: what you do and what it feels like. */
  pitch: string;
  /** Three or four short lines: the whole job in plain words. */
  basics: string[];
  /** Resource bars and counters (mana, Maelstrom, combo points, ...). */
  resources: Entry[];
  spells: LearnSpell[];
  /** Procs, passives, buffs and debuffs you will see and need to react to. */
  auras: LearnAura[];
  interactions: Interaction[];
  rotation: {
    /** The whole rotation in one or two sentences. */
    idea: string;
    blocks: RotationBlock[];
  };
  whys: WhyLine[];
  /** Words a brand-new player may not know that are specific to this spec (shared words live in learnGlossary.ts). */
  terms?: { term: string; meaning: string }[];
  sources: SourceNote[];
  /** What the rotation text assumes about the talent build, until talent import drives it. */
  talentAssumption: string;
}

/** Length limits the test enforces so the page never has to cope with a wall of text. */
export const LEARN_LIMITS = { short: 120, more: 420, why: 520, step: 200, pitch: 220, basic: 140 };
