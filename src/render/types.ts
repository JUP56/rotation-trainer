/**
 * What the trainers ask of an effects renderer. render/domFx.ts implements it: a canvas particle
 * layer (render/particles.ts, looks in render/spells.ts) with DOM/CSS shapes for impacts. A WebGL
 * renderer or a player avatar only has to provide the same calls; specs and the engine don't change.
 */
export interface FxRenderer {
  /** Projectile from the player to an enemy nameplate; `then` runs on impact. */
  bolt(cls: string, plate: Element, durationMs: number, delayMs: number, then?: () => void): void;
  /** Impact effect on a nameplate, optionally shaking it. */
  burst(plate: Element, cls: string, delayMs?: number, shake?: boolean): void;
  /** Ring expanding from the player (AoE spells). */
  nova(cls?: string): void;
  /** Floating combat text ('ft') or red error text ('err'). */
  floatText(text: string, cls: 'ft' | 'err' | string): void;
  /** Lightning to a nameplate, from the player or from another nameplate (chains). */
  zap(plate: Element, delayMs?: number, from?: Element): void;
  /** A held beam to a nameplate. */
  beam(plate: Element, durationMs: number, delayMs?: number): void;
  /** A projectile falling onto a nameplate from above. */
  drop(cls: string, plate: Element, durationMs: number, impact: string, delayMs?: number, then?: () => void): void;
  /** A lingering ground effect under a nameplate. */
  patch(plate: Element, durationMs: number, colour: string, delayMs?: number): void;
  /** Souls or energy pulled from nameplates back to the player. */
  pull(plates: Element[], colour?: string, delayMs?: number): void;
  /** A burst of power around the player. */
  power(colour: string, big?: boolean, delayMs?: number): void;
}
