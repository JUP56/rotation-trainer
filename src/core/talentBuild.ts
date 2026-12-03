import { lsGet, lsSet } from './storage';
import { ALL_TALENTS, applySaved, talentSet, type Build, type SavedBuild, type TalentData, type TalentSet } from './talents';

/** A ready-made build the page offers (a snapshot taken at build time, never fetched by the page). */
export interface PopularBuild { label: string; code: string; note?: string }
export interface BuildList { source: string; builds: PopularBuild[] }

/** What a spec module needs from the talent system: the build in force and everything the Build tab shows. */
export interface SpecTalents {
  key: string;
  data: TalentData;
  list: BuildList;
  /** The talents held (everything counts as held until a build is imported). */
  set: TalentSet;
  build: Build | null;
  saved: SavedBuild | null;
  /** The hero tree the trainer's rotation models. */
  modelledHero: string;
  /** Spell key -> talents it needs, and display names for the Build tab's "spells you have" list. */
  gates: Record<string, string[]>;
  names: Record<string, string>;
}

const storeKey = (k: string) => 'talents.' + k;

export function readSaved(key: string): SavedBuild | null {
  const raw = lsGet(storeKey(key));
  if (!raw) return null;
  try { const v = JSON.parse(raw); return v && typeof v.code === 'string' ? v : null; } catch { return null; }
}
export function writeSaved(key: string, s: SavedBuild | null): void {
  if (s) lsSet(storeKey(key), JSON.stringify(s));
  else try { localStorage.removeItem(storeKey(key)); } catch { /* storage blocked */ }
}

/** Load the saved build for a spec (or all talents when none is saved or the string no longer decodes). */
export function loadTalents(key: string, data: TalentData, list: BuildList, modelledHero: string, gates: Record<string, string[]>, names: Record<string, string>): SpecTalents {
  const saved = readSaved(key);
  const build = applySaved(saved, data);
  return { key, data, list, set: build ? talentSet(build, data) : ALL_TALENTS, build, saved: build ? saved : null, modelledHero, gates, names };
}
