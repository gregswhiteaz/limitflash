import { chartCell, type Chart, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { tierNumber, tierOf } from '../tier/tier';
import { reRaiseHands } from './advanced-card';

/** A spot's candidate hands split into edge hands and obvious folds (REQ-026.1, .2), both in HAND_CLASSES order. */
export interface SpotHands {
  readonly edge: readonly HandClass[];
  readonly folds: readonly HandClass[];
}

const MEMO = new WeakMap<Chart, Map<string, SpotHands>>();

/**
 * Edge hands: call or raise in `spot`, or a tier no more than one weaker than the weakest tier the spot plays,
 * except a folding Trash hand. Every other hand is an obvious fold. Re-raise spots keep only reRaiseHands(spot.seat)
 * in both lists (REQ-018).
 * Memoised per chart and spot. Throws what chartCell throws for a spot absent from `chart`.
 */
export function spotHands(spot: SpotId, chart: Chart = FULL_RING_CHART): SpotHands {
  let bySpot = MEMO.get(chart);
  if (bySpot === undefined) {
    bySpot = new Map();
    MEMO.set(chart, bySpot);
  }
  const key = `${spot.seat}:${spot.situation}`;
  const cached = bySpot.get(key);
  if (cached !== undefined) return cached;

  const plays = (hand: HandClass) =>
    chartCell(chart, spot.seat, spot.situation, hand).action !== 'fold';
  const tier = (hand: HandClass) => tierNumber(tierOf(hand, chart));
  const weakest = Math.max(...HAND_CLASSES.filter(plays).map(tier));
  const candidates = spot.situation === 're-raise' ? reRaiseHands(spot.seat, chart) : HAND_CLASSES;
  const edge: HandClass[] = [];
  const folds: HandClass[] = [];
  for (const hand of candidates) {
    const near = tier(hand) <= weakest + 1 && tierOf(hand, chart) !== 'trash';
    (plays(hand) || near ? edge : folds).push(hand);
  }
  const result = { edge, folds };
  bySpot.set(key, result);
  return result;
}
