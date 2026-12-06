import { loadForeverBuild, readSavedForever, type FTree, type ForeverBuild } from './foreverTalents';

/**
 * The build gate every Forever spec reads. A rule line, a spell or a rate carries a `gate`: a condition in the
 * rule files' shape (`{talent, min}`, `all`, `any`, `none`, `<tree>PointsMin`), true when the build in force
 * allows it. A build as a whole gets a tier from the spec's `TierRules`:
 *  - verified: simmed with WoWSims Forever; scored in full and shared on the Friends board.
 *  - approximate: close to a verified build but carrying something never simmed; scored against the verified
 *    lines, flagged, and kept off the Friends board.
 *  - learn-only: not this spec's build at all; the Learn page still teaches it, practice does not claim to.
 */
export type Tier = 'verified' | 'approximate' | 'learn-only';
export interface TierRules { verified: unknown; learnOnly: unknown }

export const TIER_LABEL: Record<Tier, string> = { verified: 'Verified build', approximate: 'Approximate build', 'learn-only': 'Learn-only build' };
export const TIER_NOTE: Record<Tier, string> = {
  verified: 'Simmed with WoWSims Forever. Scored in full, and it counts on the Friends board.',
  approximate: 'Close to the verified build but with talents the sim never covered. Practice scores you against the verified rotation and these runs stay off the Friends board.',
  'learn-only': 'Not a build this trainer can check. The Learn page still teaches it; practice runs stay off the Friends board.',
};

/** A condition with no gate (undefined or null) is open. */
export const open = (b: ForeverBuild, gate?: unknown): boolean => gate == null || b.matches(gate);

export function tierOf(b: ForeverBuild, r: TierRules): Tier {
  if (b.matches(r.learnOnly)) return 'learn-only';
  return b.matches(r.verified) ? 'verified' : 'approximate';
}

/**
 * The build in force for one spec, re-read whenever the saved import changes (importing on the Build tab does not
 * reload the page). `key` and `trees` are the spec's NS and TREES.
 */
export function buildGate(key: string, trees: FTree[]) {
  let cur: ForeverBuild | null = null, code: string | null = null;
  const build = (): ForeverBuild => {
    const c = readSavedForever(key)?.code ?? '';
    if (!cur || c !== code) { code = c; cur = loadForeverBuild(key, trees); }
    return cur;
  };
  return {
    build,
    rank: (t: string) => build().rank(t),
    has: (t: string, min?: number) => build().has(t, min),
    open: (gate?: unknown) => open(build(), gate),
    tier: (r: TierRules): Tier => tierOf(build(), r),
  };
}
