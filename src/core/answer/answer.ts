import type { ChartAction, ChartCell, SpotId } from '../chart/chart';

/** An Advanced answer. Check is legal only when nothing is owed (BB limpers). */
export type Answer = 'fold' | 'check' | 'call' | 'raise';

/** Every answer in display order: Fold, Check, Call, Raise (REQ-005.4). */
export const ANSWERS: readonly Answer[] = ['fold', 'check', 'call', 'raise'];

/** Button and feedback text for each answer. */
export const ANSWER_NAMES: Readonly<Record<Answer, string>> = {
  fold: 'Fold',
  check: 'Check',
  call: 'Call',
  raise: 'Raise',
};

/**
 * A chart cell made legal for its spot. alternative is null when the cell is not borderline, or when the
 * alternative maps to the same answer as the action.
 */
export interface ChartAnswer {
  readonly answer: Answer;
  readonly alternative: Answer | null;
}

const NOTHING_OWED_ANSWERS: readonly Answer[] = ANSWERS.filter((a) => a !== 'fold' && a !== 'call');
const OWED_ANSWERS: readonly Answer[] = ANSWERS.filter((a) => a !== 'check');

/** Only the big blind facing limpers owes nothing to stay in the hand. */
function nothingOwed(spot: SpotId): boolean {
  return spot.seat === 'BB' && spot.situation === 'limpers';
}

/** BB limpers → ['check', 'raise']; every other spot → ['fold', 'call', 'raise'] (REQ-005.1, .2, .4). */
export function legalAnswers(spot: SpotId): readonly Answer[] {
  return nothingOwed(spot) ? NOTHING_OWED_ANSWERS : OWED_ANSWERS;
}

/** The displayed answer for a chart action in `spot`: in BB limpers fold and call → 'check'; otherwise unchanged. */
export function answerFor(spot: SpotId, action: ChartAction): Answer {
  return nothingOwed(spot) && action !== 'raise' ? 'check' : action;
}

/** answerFor applied to the cell's action and alternative, with the alternative collapsed to null if equal. */
export function chartAnswer(spot: SpotId, cell: ChartCell): ChartAnswer {
  const answer = answerFor(spot, cell.action);
  const alternative = cell.alternative === null ? null : answerFor(spot, cell.alternative);
  return { answer, alternative: alternative === answer ? null : alternative };
}

/**
 * The chart answer as feedback text (REQ-021.2, REQ-005.3): the answer's name, plus " (<Alternative> also OK)"
 * when chartAnswer gives an alternative. e.g. "Raise", "Raise (Call also OK)", BB limpers call → "Check".
 */
export function chartAnswerText(spot: SpotId, cell: ChartCell): string {
  const { answer, alternative } = chartAnswer(spot, cell);
  const text = ANSWER_NAMES[answer];
  return alternative === null ? text : `${text} (${ANSWER_NAMES[alternative]} also OK)`;
}
