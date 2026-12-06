import { CHART_SPOTS, type SpotId } from '../chart/chart';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import type { Random } from '../random/random';

/** One Advanced card before suits and prior action: a drillable spot and a hand class. */
export interface AdvancedCard {
  readonly spot: SpotId;
  readonly hand: HandClass;
}

const EXCLUDED: ReadonlySet<string> = new Set([
  'UTG raise',
  'UTG raise-and-calls',
  'UTG re-raise-not-mine',
  'UTG+1 raise-and-calls',
  'UTG+1 re-raise-not-mine',
]);

/**
 * The 47 drillable spots (REQ-002.2) in chart order: CHART_SPOTS minus UTG raise, UTG raise-and-calls,
 * UTG re-raise-not-mine, UTG+1 raise-and-calls and UTG+1 re-raise-not-mine, which a chart-following
 * 9-handed table never reaches.
 */
export const DRILLABLE_SPOTS: readonly SpotId[] = CHART_SPOTS.filter(
  (spot) => !EXCLUDED.has(`${spot.seat} ${spot.situation}`),
);

/** spot = random.pick(DRILLABLE_SPOTS), then hand = random.pick(HAND_CLASSES): exactly two int draws. */
export function drawAdvancedCard(random: Random): AdvancedCard {
  const spot = random.pick(DRILLABLE_SPOTS);
  const hand = random.pick(HAND_CLASSES);
  return { spot, hand };
}
