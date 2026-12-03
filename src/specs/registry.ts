import { trainer } from '../engine/trainer.js';
import { fillTemplate } from '../engine/template';
import { defineMage } from './forever-mage/spec.js';
import { defineRogue } from './forever-rogue/spec.js';
import { defineAssassination } from './forever-assassination/spec.js';
import { definePaladin } from './forever-paladin/spec.js';
import { defineHunter } from './forever-hunter/spec.js';
import { defineDruid } from './forever-druid/spec.js';
import { defineArcane } from './retail-arcane/spec.js';
import { defineElemental } from './retail-elemental/spec.js';
import { defineDevourer } from './retail-devourer/spec.js';
import mageTxt from './forever-mage/content.html?raw';
import rogueTxt from './forever-rogue/content.html?raw';
import assassinationTxt from './forever-assassination/content.html?raw';
import paladinTxt from './forever-paladin/content.html?raw';
import hunterTxt from './forever-hunter/content.html?raw';
import druidTxt from './forever-druid/content.html?raw';
import foreverTpl from './forever-template.html?raw';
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
  { id: 'mage', game: 'forever', get template() { return fillTemplate(foreverTpl, mageTxt); }, name: 'Mage · Arcane/Fire', title: 'Rotation Trainer', mount: () => trainer('', defineMage, 'forever') },
  { id: 'rogue', game: 'forever', get template() { return fillTemplate(foreverTpl, rogueTxt); }, name: 'Rogue · Subtlety', title: 'Subtlety Rogue Rotation Trainer', mount: () => trainer('', defineRogue, 'forever') },
  { id: 'assassination', game: 'forever', get template() { return fillTemplate(foreverTpl, assassinationTxt); }, name: 'Rogue · Assassination', title: 'Assassination Rogue Rotation Trainer', mount: () => trainer('', defineAssassination, 'forever') },
  { id: 'paladin', game: 'forever', get template() { return fillTemplate(foreverTpl, paladinTxt); }, name: 'Paladin · Retribution', title: 'Retribution Paladin Rotation Trainer', mount: () => trainer('', definePaladin, 'forever') },
  { id: 'hunter', game: 'forever', get template() { return fillTemplate(foreverTpl, hunterTxt); }, name: 'Hunter · Beast Mastery', title: 'Beast Mastery Hunter Rotation Trainer', mount: () => trainer('', defineHunter, 'forever') },
  { id: 'druid', game: 'forever', get template() { return fillTemplate(foreverTpl, druidTxt); }, name: 'Druid · Feral (Cat)', title: 'Feral Druid Rotation Trainer', mount: () => trainer('', defineDruid, 'forever') },
  { id: 'arM', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury M+', title: 'Arcane Mage (Sunfury M+) Trainer', mount: () => trainer('m', defineArcane, 'retail') },
  { id: 'arR', game: 'retail', template: retailTpl, name: 'Arcane Mage · Sunfury Raid', title: 'Arcane Mage (Sunfury Raid) Trainer', mount: () => trainer('r', defineArcane, 'retail') },
  { id: 'elM', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer M+', title: 'Elemental Shaman (Farseer M+) Trainer', mount: () => trainer('m', defineElemental, 'retail') },
  { id: 'elR', game: 'retail', template: retailTpl, name: 'Elemental Shaman · Farseer Raid', title: 'Elemental Shaman (Farseer Raid) Trainer', mount: () => trainer('r', defineElemental, 'retail') },
  { id: 'dvM', game: 'retail', template: retailTpl, name: 'Devourer Demon Hunter · Annihilator M+', title: 'Devourer Demon Hunter (Annihilator M+) Trainer', mount: () => trainer('m', defineDevourer, 'retail') },
  { id: 'dvR', game: 'retail', template: retailTpl, name: 'Devourer Demon Hunter · Annihilator Raid', title: 'Devourer Demon Hunter (Annihilator Raid) Trainer', mount: () => trainer('r', defineDevourer, 'retail') },
];
