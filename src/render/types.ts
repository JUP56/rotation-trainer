/**
 * What the trainers ask of an effects renderer. render/domFx.ts implements it
 * with DOM elements and CSS animations. A canvas or WebGL renderer (for the
 * planned spell animations and player avatar) only has to provide the same
 * calls; specs and the engine don't change.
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
}
