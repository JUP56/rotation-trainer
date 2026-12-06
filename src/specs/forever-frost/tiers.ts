import type { TierRules } from '../../core/foreverGate';
/**
 * Frost build tiers (docs/forever-mage-frost/frost-rules.json, "tiers"): the one place the conditions live; the spec and
 * tests/foreverGate.test.ts both import it.
 *  - verified: Ice Lance, Fingers of Frost 2/2 and Ice Barrier, 25+ Frost points, no Arcane Blast and no Fire points
 *    (the sim only ever ran the Frost list on that shape).
 *  - learn-only: under 25 Frost points, or neither Ice Lance nor Fingers of Frost.
 *  - anything else is approximate.
 */
export const TIER_RULES: TierRules = {
  verified: { all: [{ talent: 'Ice Lance' }, { talent: 'Fingers of Frost', min: 2 }, { talent: 'Ice Barrier' }, { frostPointsMin: 25 }, { none: [{ talent: 'Arcane Blast' }, { firePointsMin: 1 }] }] },
  learnOnly: { any: [{ none: [{ frostPointsMin: 25 }] }, { none: [{ any: [{ talent: 'Ice Lance' }, { talent: 'Fingers of Frost' }] }] }] },
};
