import type { TierRules } from '../../core/foreverGate';
/**
 * Survival build tiers (docs/forever-hunter-research/rule.json, "tiers"): the one place the conditions live.
 *  - verified: 20+ Survival points and none of the talents the sim does not model (Counterattack, Scatter Shot, Deterrence,
 *    Entrapment, Improved Wing Clip, Improved Concussive Shot, Improved Aspect of the Monkey, Intimidation), so every line
 *    the trainer teaches was simmed.
 *  - learn-only: under 20 Survival points, which is not a Survival build.
 *  - anything else is approximate.
 */
export const TIER_RULES: TierRules = {
  verified: { all: [{ survivalPointsMin: 20 }, { none: [{ talent: 'Counterattack' }, { talent: 'Scatter Shot' }, { talent: 'Deterrence' }, { talent: 'Entrapment' }, { talent: 'Improved Wing Clip' }, { talent: 'Improved Concussive Shot' }, { talent: 'Improved Aspect of the Monkey' }, { talent: 'Intimidation' }] }] },
  learnOnly: { none: [{ survivalPointsMin: 20 }] },
};
