import { trainer } from '../engine/trainer';
import { fillTemplate } from '../engine/template';
import { loadPack, type SpecPack } from '../core/specPack';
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
  /** The spec's folder under src/specs. Its code and data ship as a compressed pack, unpacked only when the spec is picked (core/specPack.ts). */
  pack: string;
  /** Wires up the trainer once its template is in the page. */
  mount: (p: SpecPack) => void;
}

/** Page markup (header, tabs, sections) the trainer mounts into: retail's shared template, or Forever's filled with the spec's content.html. */
export function specTemplate(sp: SpecDef, p: SpecPack): string {
  return sp.game === 'forever' ? fillTemplate(foreverTpl, p.content) : retailTpl;
}

export const GAMES: [GameId, string][] = [['forever', 'WoW Forever'], ['retail', 'Retail (Midnight)']];

/** Adding a spec = one entry here plus its folder under src/specs (the build packs every folder with a spec.ts). */
export const SPECS: SpecDef[] = [
  { id: 'mage', game: 'forever', pack: 'forever-mage', name: 'Mage · Arcane/Fire', title: 'Rotation Trainer', mount: p => trainer('', p.defineMage, 'forever', p.learn) },
  { id: 'frost', game: 'forever', pack: 'forever-frost', name: 'Mage · Frost', title: 'Frost Mage Rotation Trainer', mount: p => trainer('', p.defineFrost, 'forever', p.learn) },
  { id: 'rogue', game: 'forever', pack: 'forever-rogue', name: 'Rogue · Subtlety', title: 'Subtlety Rogue Rotation Trainer', mount: p => trainer('', p.defineRogue, 'forever', p.learn) },
  { id: 'assassination', game: 'forever', pack: 'forever-assassination', name: 'Rogue · Assassination', title: 'Assassination Rogue Rotation Trainer', mount: p => trainer('', p.defineAssassination, 'forever', p.learn) },
  { id: 'paladin', game: 'forever', pack: 'forever-paladin', name: 'Paladin · Retribution', title: 'Retribution Paladin Rotation Trainer', mount: p => trainer('', p.definePaladin, 'forever', p.learn) },
  { id: 'hunter', game: 'forever', pack: 'forever-hunter', name: 'Hunter · Beast Mastery', title: 'Beast Mastery Hunter Rotation Trainer', mount: p => trainer('', p.defineHunter, 'forever', p.learn) },
  { id: 'survival', game: 'forever', pack: 'forever-survival', name: 'Hunter · Survival', title: 'Survival Hunter Rotation Trainer', mount: p => trainer('', p.defineSurvival, 'forever', p.learn) },
  { id: 'marksmanship', game: 'forever', pack: 'forever-marksmanship', name: 'Hunter · Marksmanship', title: 'Marksmanship Hunter Rotation Trainer', mount: p => trainer('', p.defineMarksmanship, 'forever', p.learn) },
  { id: 'druid', game: 'forever', pack: 'forever-druid', name: 'Druid · Feral (Cat)', title: 'Feral Druid Rotation Trainer', mount: p => trainer('', p.defineDruid, 'forever', p.learn) },
  { id: 'arM', game: 'retail', pack: 'retail-arcane', name: 'Arcane Mage · Sunfury M+', title: 'Arcane Mage (Sunfury M+) Trainer', mount: p => trainer('m', p.defineArcane, 'retail', p.learn) },
  { id: 'arR', game: 'retail', pack: 'retail-arcane', name: 'Arcane Mage · Sunfury Raid', title: 'Arcane Mage (Sunfury Raid) Trainer', mount: p => trainer('r', p.defineArcane, 'retail', p.learn) },
  { id: 'elM', game: 'retail', pack: 'retail-elemental', name: 'Elemental Shaman · Farseer M+', title: 'Elemental Shaman (Farseer M+) Trainer', mount: p => trainer('m', p.defineElemental, 'retail', p.learn) },
  { id: 'elR', game: 'retail', pack: 'retail-elemental', name: 'Elemental Shaman · Farseer Raid', title: 'Elemental Shaman (Farseer Raid) Trainer', mount: p => trainer('r', p.defineElemental, 'retail', p.learn) },
  { id: 'dvM', game: 'retail', pack: 'retail-devourer', name: 'Devourer Demon Hunter · Annihilator M+', title: 'Devourer Demon Hunter (Annihilator M+) Trainer', mount: p => trainer('m', p.defineDevourer, 'retail', p.learn) },
  { id: 'dvR', game: 'retail', pack: 'retail-devourer', name: 'Devourer Demon Hunter · Annihilator Raid', title: 'Devourer Demon Hunter (Annihilator Raid) Trainer', mount: p => trainer('r', p.defineDevourer, 'retail', p.learn) },
  { id: 'dmM', game: 'retail', pack: 'retail-demonology', name: 'Demonology Warlock · Diabolist M+', title: 'Demonology Warlock (Diabolist M+) Trainer', mount: p => trainer('m', p.defineDemonology, 'retail', p.learn) },
  { id: 'dmR', game: 'retail', pack: 'retail-demonology', name: 'Demonology Warlock · Diabolist Raid', title: 'Demonology Warlock (Diabolist Raid) Trainer', mount: p => trainer('r', p.defineDemonology, 'retail', p.learn) },
];
