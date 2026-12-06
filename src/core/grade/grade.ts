import { chartCell, type Chart } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { TIER_SETTING_SPOTS, TIERS, tierOf, type Tier } from '../tier/tier';

export type GradeLevel = 'correct' | 'acceptable' | 'wrong';

/** One answer's grade; shared by Basic and Advanced grading, feedback and answer records. Only Wrong can be Major. */
export type Grade =
  | { readonly grade: 'correct' | 'acceptable'; readonly major: false }
  | { readonly grade: 'wrong'; readonly major: boolean };

const ECHO_CHARS = 20;

/**
 * True when the hand's cell is borderline in at least one of TIER_SETTING_SPOTS (REQ-004.7).
 * Throws RangeError('Unknown hand class <hand>') via chartCell.
 */
export function isBoundaryHand(hand: HandClass, chart: Chart = FULL_RING_CHART): boolean {
  return TIER_SETTING_SPOTS.some((s) => chartCell(chart, s.seat, s.situation, hand).borderline);
}

/** Every boundary hand in HAND_CLASSES order (chart v1: 20). */
export function boundaryHands(chart: Chart = FULL_RING_CHART): readonly HandClass[] {
  return HAND_CLASSES.filter((hand) => isBoundaryHand(hand, chart));
}

/**
 * Grades a Basic tier pick against tierOf(hand, chart) (REQ-007).
 * Throws RangeError('Unknown tier <pick>') if pick is not in TIERS;
 * RangeError('Unknown hand class <hand>') via chartCell.
 */
export function gradeBasic(hand: HandClass, pick: Tier, chart: Chart = FULL_RING_CHART): Grade {
  const p = TIERS.indexOf(pick);
  if (p < 0) {
    const text = String(pick);
    const shown = text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
    throw new RangeError(`Unknown tier ${shown}`);
  }
  const steps = Math.abs(p - TIERS.indexOf(tierOf(hand, chart)));
  if (steps === 0) return { grade: 'correct', major: false };
  if (steps === 1) {
    return isBoundaryHand(hand, chart)
      ? { grade: 'acceptable', major: false }
      : { grade: 'wrong', major: false };
  }
  return { grade: 'wrong', major: true };
}
