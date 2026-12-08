import { chartCell, type Chart, type ChartAction, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, handClassAt, type HandClass } from '../chart/hand-class';

export type Tier = 'premium' | 'strong' | 'playable' | 'speculative' | 'trash';

/** Strongest first; index + 1 is the tier number (1 = premium … 5 = trash). */
export const TIERS: readonly Tier[] = ['premium', 'strong', 'playable', 'speculative', 'trash'];

export const TIER_NAMES: Readonly<Record<Tier, string>> = {
  premium: 'Premium',
  strong: 'Strong',
  playable: 'Playable',
  speculative: 'Speculative',
  trash: 'Trash',
};

/** One-line definitions shown wherever tiers are taught (REQ-004.8). */
export const TIER_DEFINITIONS: Readonly<Record<Tier, string>> = {
  premium: 're-raises even an early raise',
  strong: 'opens from under the gun',
  playable: 'opens from the middle seats',
  speculative: 'plays only from late seats or behind limpers',
  trash: 'folds outside the big blind',
};

interface TierRule {
  readonly tier: Exclude<Tier, 'trash'>;
  readonly spots: readonly SpotId[];
  readonly actions: readonly ChartAction[];
}

/** REQ-004.1–REQ-004.4 in order; the first match wins; no match = trash (REQ-004.5). */
const TIER_RULES: readonly TierRule[] = [
  { tier: 'premium', spots: [{ seat: 'UTG+1', situation: 'raise' }], actions: ['raise'] },
  { tier: 'strong', spots: [{ seat: 'UTG', situation: 'unopened' }], actions: ['raise'] },
  { tier: 'playable', spots: [{ seat: 'HJ', situation: 'unopened' }], actions: ['raise'] },
  {
    tier: 'speculative',
    spots: [
      { seat: 'CO', situation: 'unopened' },
      { seat: 'BTN', situation: 'unopened' },
      { seat: 'UTG+1', situation: 'limpers' },
      { seat: 'MP', situation: 'limpers' },
      { seat: 'LJ', situation: 'limpers' },
      { seat: 'HJ', situation: 'limpers' },
      { seat: 'CO', situation: 'limpers' },
      { seat: 'BTN', situation: 'limpers' },
    ],
    actions: ['call', 'raise'],
  },
];

/** The 11 spots the tier rules read, in rule order (REQ-004.7 uses the same set). */
export const TIER_SETTING_SPOTS: readonly SpotId[] = TIER_RULES.flatMap((r) => r.spots);

/** The hand's tier in `chart`. Throws RangeError('Unknown hand class <hand>') via chartCell. */
export function tierOf(hand: HandClass, chart: Chart = FULL_RING_CHART): Tier {
  for (const rule of TIER_RULES) {
    if (
      rule.spots.some((s) =>
        rule.actions.includes(chartCell(chart, s.seat, s.situation, hand).action),
      )
    ) {
      return rule.tier;
    }
  }
  return 'trash';
}

/** All 169 tiers; keys in HAND_CLASSES order. */
export function computeTiers(chart: Chart = FULL_RING_CHART): ReadonlyMap<HandClass, Tier> {
  return new Map(HAND_CLASSES.map((hand) => [hand, tierOf(hand, chart)]));
}

/** The tier number shown on tier cells and used as the Basic shortcut: premium 1 … trash 5. */
export function tierNumber(tier: Tier): 1 | 2 | 3 | 4 | 5 {
  return (TIERS.indexOf(tier) + 1) as 1 | 2 | 3 | 4 | 5;
}

export interface TierCell {
  readonly hand: HandClass;
  readonly tier: Tier;
  readonly number: 1 | 2 | 3 | 4 | 5;
}

/** The 13×13 tier grid in chart order: rows[r][c].hand === handClassAt(r, c). */
export function tierGrid(chart: Chart = FULL_RING_CHART): readonly (readonly TierCell[])[] {
  return Array.from({ length: 13 }, (_, r) =>
    Array.from({ length: 13 }, (_, c) => {
      const hand = handClassAt(r, c);
      const tier = tierOf(hand, chart);
      return { hand, tier, number: tierNumber(tier) };
    }),
  );
}
