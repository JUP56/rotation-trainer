/**
 * A tiny typed event bus. The engine announces what happens in a fight here;
 * new layers (combat log, sound, avatar animation, a canvas renderer) listen
 * instead of being wired into the engine's code.
 */
export interface TrainerEvents {
  /** A practice state is on screen. */
  state: { state: Record<string, unknown> };
  /** The player pressed a spell; `right` is the spell the rotation wanted. */
  answer: { pick: string; right: string; rule: string; correct: boolean };
  /** A spell just lit up as a proc. */
  proc: { spell: string };
}

type Handler<T> = (payload: T) => void;

export function createBus<E extends object>() {
  const map = new Map<keyof E, Set<Handler<any>>>();
  return {
    on<K extends keyof E>(type: K, fn: Handler<E[K]>): () => void {
      if (!map.has(type)) map.set(type, new Set());
      map.get(type)!.add(fn);
      return () => map.get(type)!.delete(fn);
    },
    emit<K extends keyof E>(type: K, payload: E[K]): void {
      map.get(type)?.forEach(fn => {
        try { fn(payload); } catch (err) { console.error(err); }
      });
    },
  };
}

/** The bus every trainer on the page shares. */
export const bus = createBus<TrainerEvents>();
