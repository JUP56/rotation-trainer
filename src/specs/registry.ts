import { foreverTrainer } from '../engine/forever.js';
import { defineMage } from './forever-mage/spec.js';
import { defineRogue } from './forever-rogue/spec.js';
import { defineAssassination } from './forever-assassination/spec.js';
import { definePaladin } from './forever-paladin/spec.js';
import { defineHunter } from './forever-hunter/spec.js';
import { defineDruid } from './forever-druid/spec.js';
import { retailTrainer } from '../engine/retail.js';
import { defineArcane } from './retail-arcane/spec.js';
import { defineElemental } from './retail-elemental/spec.js';
import { defineDevourer } from './retail-devourer/spec.js';
import mageTpl from './forever-mage/template.html?raw';
import rogueTpl from './forever-rogue/template.html?raw';
import assassinationTpl from './forever-assassination/template.html?raw';
import paladinTpl from './forever-paladin/template.html?raw';
import hunterTpl from './forever-hunter/template.html?raw';
import druidTpl from './forever-druid/template.html?raw';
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
  { id: 'mage', game: 'forever', template: mageTpl, name: 'Mage · Arcane/Fire', title: 'Rotation Trainer', mount: () => foreverTrainer('', defineMage) },
  { id: 'rogue', game: 'forever', template: rogueTpl, name: 'Rogue · Subtlety', title: 'Subtlety Rogue Rotation Trainer', mount: () => foreverTrainer('', defineRogue) },
  { id: 'assassination', game: 'forever', template: assassinationTpl, name: 'Rogue · Assassination', title: 'Assassination Rogue Rotation Trainer', mount: () => foreverTrainer('', defineAssassination) },
  { id: 'paladin', game: 'forever', template: paladinTpl, name: 'Paladin · Retribution', title: 'Retribution Paladin Rotation Trainer', mount: () => foreverTrainer('', definePaladin) },
  { id: 'hunter', game: 'forever', template: hunterTpl, name: 'Hunter · Beast Mastery', title: 'Beast Mastery Hunter Rotation Trainer', mount: () => foreverTrainer('', defineHunter) },
  { id: 'druid', game: 'forever', template: druidTpl, name: 'Druid · Feral (Cat)', title: 'Feral Druid Rotation Trainer', mount: () => foreverTrainer('', defineDruid) },
  { id: 'arM', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury M+', title: 'Arcane Mage (Sunfury M+) Trainer', mount: () => retailTrainer('m', defineArcane) },
  { id: 'arR', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury Raid', title: 'Arcane Mage (Sunfury Raid) Trainer', mount: () => retailTrainer('r', defineArcane) },
  { id: 'elM', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer M+', title: 'Elemental Shaman (Farseer M+) Trainer', mount: () => retailTrainer('m', defineElemental) },
  { id: 'elR', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer Raid', title: 'Elemental Shaman (Farseer Raid) Trainer', mount: () => retailTrainer('r', defineElemental) },
  { id: 'dvM', game: 'retail', template: retailTpl, name: 'Devourer Demon Hunter · Annihilator M+', title: 'Devourer Demon Hunter (Annihilator M+) Trainer', mount: () => retailTrainer('m', defineDevourer) },
  { id: 'dvR', game: 'retail', template: retailTpl, name: 'Devourer Demon Hunter · Annihilator Raid', title: 'Devourer Demon Hunter (Annihilator Raid) Trainer', mount: () => retailTrainer('r', defineDevourer) },
];
