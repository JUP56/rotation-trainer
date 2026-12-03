/**
 * Shapes shared by the engine and the specs. They are deliberately open (extra
 * fields allowed) while the ported spec code is typed bit by bit.
 */

/** One enemy in the fight. */
export interface Mob { id: number; n: string; hp: number; boss?: number; k?: number | string; [field: string]: any }

/** The player-side state a spec's fight model keeps (resources, buffs, cooldowns, enemies). */
export interface FightState { hp: number; mobs?: Mob[]; targets?: number; cd?: Record<string, number>; [field: string]: any }

/** A running fight: its type, progress counters and the spec's state in `x`. */
export interface Fight { focus: string; t: number; n: number; adv: number; over: number; x?: FightState; [field: string]: any }

/** A spell or action the spec offers: name, default key, colours. */
export interface Spell { n: string; k: string; c: string; t?: string; [field: string]: any }

/** One state variable the spell map and tutor can show (its label and values). */
export interface StateVar { l: string; v: number[]; [field: string]: any }

/** A practice area for results and drills: its name, the rules in it and the fight type to drill it in. */
export interface Category { n: string; r: string[]; f?: string; tip?: string; [field: string]: any }

/** What a spec's define function returns: data and rule functions the engine reads. */
export interface SpecModule { SP: Record<string, Spell>; VARS: Record<string, StateVar>; CAT?: Record<string, Category>; WINS?: Record<string, { n: string; [field: string]: any }>; [field: string]: any }

/** Options on a target debuff entry (see the engine's debuff list). */
export interface DebOpts { v?: (s: any) => number; noT?: boolean; off?: string; ext?: (s: any) => boolean; extT?: string; extB?: string }

/** The saved practice session. */
export interface Session { log: any[]; done?: boolean | number; [field: string]: any }

/** A spec module's entry point: `defineX(V, E)`. */
export type DefineSpec = (V: string, E: any) => SpecModule;

/** An energy-over-time path for the window charts, with the energy before each press. */
export type EnergyPath = number[][] & { pre?: number[] };
