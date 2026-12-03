/* Small helpers every trainer uses. */

/** The element with this id. Every id the engine asks for is in the page template. */
export const $ = <T extends HTMLElement = HTMLElement>(id: string): T => document.getElementById(id) as T;
/** A literal type widened to its base type, so a saved value can differ from the default. */
type Widen<T> = T extends string ? string : T extends number ? number : T extends boolean ? boolean : T;
/** JSON in localStorage that never throws. */
export const store = {
  get<T>(k: string, d: T): Widen<T> { try { const v = localStorage.getItem(k); return v == null ? d as Widen<T> : JSON.parse(v); } catch (e) { return d as Widen<T>; } },
  set(k: string, v: unknown): void { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } },
};
export const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1)), ch = (p: number) => Math.random() < p, pick = <T>(a: readonly T[]): T => a[Math.floor(Math.random() * a.length)];
export const R = Math.random, rr = (a: number, b: number) => a + R() * (b - a);
/** Whole seconds left, as the game shows them. */
export const sec = (v: number) => Math.max(0, Math.ceil(v - .05));
export const RM = matchMedia('(prefers-reduced-motion:reduce)');
