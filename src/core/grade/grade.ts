import { chartAnswer, legalAnswers, type Answer } from '../answer/answer';
import { chartCell, type Chart, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { TIER_SETTING_SPOTS, TIERS, tierOf, type Tier } from '../tier/tier';

export type GradeLevel = 'correct' | 'acceptable' | 'wrong';

/** One answer's grade; shared by Basic and Advanced grading, feedback and answer records. Only Wrong can be Major. */
export type Grade =
  | { readonly grade: 'correct' | 'acceptable'; readonly major: false }
  | { readonly grade: 'wrong'; readonly major: boolean };

const ECHO_CHARS = 20;

/** The grade word as shown: "Correct", "Acceptable", "Wrong" or "Wrong — Major". */
export function gradeText({
  grade,
  major,
}: {
  readonly grade: GradeLevel;
  readonly major: boolean;
}): string {
  if (grade === 'correct') return 'Correct';
  if (grade === 'acceptable') return 'Acceptable';
  return major ? 'Wrong — Major' : 'Wrong';
}

/** An untrusted value for an error message, cut to ECHO_CHARS characters. */
function echo(text: string): string {
  return text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
}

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
  const pickIndex = TIERS.indexOf(pick);
  if (pickIndex < 0) throw new RangeError(`Unknown tier ${echo(String(pick))}`);
  const steps = Math.abs(pickIndex - TIERS.indexOf(tierOf(hand, chart)));
  if (steps === 0) return { grade: 'correct', major: false };
  if (steps === 1) {
    return isBoundaryHand(hand, chart)
      ? { grade: 'acceptable', major: false }
      : { grade: 'wrong', major: false };
  }
  return { grade: 'wrong', major: true };
}

/**
 * Grades an Advanced answer against the spot's chart cell (REQ-006, REQ-005.3).
 * Throws RangeError('Answer <answer> is not legal in <seat> <situation>') if answer is not in legalAnswers(spot)
 * (checked first); RangeError('Chart has no spot …') / RangeError('Unknown hand class <hand>') via chartCell.
 */
export function gradeAdvanced(
  spot: SpotId,
  hand: HandClass,
  answer: Answer,
  chart: Chart = FULL_RING_CHART,
): Grade {
  if (!legalAnswers(spot).includes(answer)) {
    throw new RangeError(
      `Answer ${echo(String(answer))} is not legal in ${spot.seat} ${spot.situation}`,
    );
  }
  const cell = chartCell(chart, spot.seat, spot.situation, hand);
  const { answer: correct, alternative } = chartAnswer(spot, cell);
  if (answer === correct) return { grade: 'correct', major: false };
  if (answer === alternative) return { grade: 'acceptable', major: false };
  const foldsAgainstRaise = cell.action === 'raise' && answer === 'fold';
  const playsTrash = (answer === 'call' || answer === 'raise') && tierOf(hand, chart) === 'trash';
  return { grade: 'wrong', major: foldsAgainstRaise || playsTrash };
}
