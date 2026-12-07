import { answerFor, chartAnswer, chartAnswerText, type Answer } from '../answer/answer';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { chartCell, SITUATIONS, type Chart, type Seat, type Situation, type SpotId } from './chart';
import { handClassAt, type HandClass } from './hand-class';

export type ActionLetter = 'R' | 'C' | 'F' | 'K';

export const ANSWER_LETTERS: Readonly<Record<Answer, ActionLetter>> = {
  fold: 'F',
  check: 'K',
  call: 'C',
  raise: 'R',
};

export interface GridCell {
  readonly hand: HandClass;
  readonly answer: Answer;
  readonly letter: ActionLetter;
  /** True when the chart allows another legal answer too (the same rule as feedback's "(X also OK)"). */
  readonly borderline: boolean;
  /** The spoken action, e.g. "Fold (Call also OK)". */
  readonly text: string;
}

const RANKS = 13;

/** 13 rows × 13 cells; rows[r][c].hand === handClassAt(r, c). Throws chartCell's RangeError for an absent spot. */
export function chartGrid(chart: Chart, spot: SpotId): readonly (readonly GridCell[])[] {
  return Array.from({ length: RANKS }, (_, row) =>
    Array.from({ length: RANKS }, (_, col) => {
      const hand = handClassAt(row, col);
      const cell = chartCell(chart, spot.seat, spot.situation, hand);
      const answer = answerFor(spot, cell.action);
      return {
        hand,
        answer,
        letter: ANSWER_LETTERS[answer],
        borderline: chartAnswer(spot, cell).alternative !== null,
        text: chartAnswerText(spot, cell),
      };
    }),
  );
}

/** The seat's drillable situations in SITUATIONS (level) order; UTG → ['unopened', 're-raise']. */
export function situationsFor(seat: Seat): readonly Situation[] {
  return SITUATIONS.filter((situation) =>
    DRILLABLE_SPOTS.some((s) => s.seat === seat && s.situation === situation),
  );
}

/** Keeps current.situation if (seat, situation) is drillable, else situationsFor(seat)[0]. */
export function switchSeat(current: SpotId, seat: Seat): SpotId {
  const situations = situationsFor(seat);
  const situation = situations.includes(current.situation)
    ? current.situation
    : (situations[0] as Situation);
  return { seat, situation };
}

/** The spot Chart opens at: the first drillable spot, UTG unopened. */
export const FIRST_CHART_SPOT: SpotId = DRILLABLE_SPOTS[0] as SpotId;
