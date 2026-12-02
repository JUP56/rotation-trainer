import { MAGE } from './forever-mage/trainer.js';
import { ROGUE } from './forever-rogue/trainer.js';
import { ARC } from './retail-arcane/trainer.js';
import { ELE } from './retail-elemental/trainer.js';
import mageTpl from './forever-mage/template.html?raw';
import rogueTpl from './forever-rogue/template.html?raw';
import retailTpl from './retail-template.html?raw';

export type GameId = 'forever' | 'retail';

export interface SpecDef {
  id: string;
  game: GameId;
  /** Picker label. */
  name: string;
  /** Browser tab title. */
  title: string;
  /** Page markup (header, tabs, sections) the trainer mounts into. */
  template: string;
  /** Wires up the trainer once its template is in the page. */
  mount: () => void;
}

export const GAMES: [GameId, string][] = [['forever', 'WoW Forever'], ['retail', 'Retail (Midnight)']];

/** Adding a spec = one entry here plus its folder under src/specs. */
export const SPECS: SpecDef[] = [
  { id: 'mage', game: 'forever', template: mageTpl, name: 'Mage · Arcane/Fire', title: 'Arcane/Fire Rotation Trainer', mount: MAGE },
  { id: 'rogue', game: 'forever', template: rogueTpl, name: 'Rogue · Subtlety', title: 'Subtlety Rogue Rotation Trainer', mount: ROGUE },
  { id: 'arM', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury M+', title: 'Arcane Mage (Sunfury M+) Trainer', mount: () => ARC('m') },
  { id: 'arR', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury Raid', title: 'Arcane Mage (Sunfury Raid) Trainer', mount: () => ARC('r') },
  { id: 'elM', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer M+', title: 'Elemental Shaman (Farseer M+) Trainer', mount: () => ELE('m') },
  { id: 'elR', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer Raid', title: 'Elemental Shaman (Farseer Raid) Trainer', mount: () => ELE('r') },
];
