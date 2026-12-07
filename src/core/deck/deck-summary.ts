// REQ-027.1, REQ-027.2, REQ-023.7: the deck summary's figures, Wrong rows (TASK-7.4) and Retry rows (TASK-7.5).

import { accuracyOf, type Accuracy } from '../accuracy/accuracy';
import { ANSWER_NAMES, ANSWERS, chartAnswerText, type Answer } from '../answer/answer';
import type { SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import type { HandClass } from '../chart/hand-class';
import { gradeText } from '../grade/grade';
import { TIME_OUT_ANSWER, type AnswerRecord } from '../record/answer-record';
import { countedAnswers } from '../record/counted-answers';
import { seatLabel } from '../seat/seat-group';
import { TIER_NAMES, tierOf } from '../tier/tier';

/** One Wrong card as the summary lists it. */
export interface WrongRow {
  readonly hand: HandClass;
  /** spotText(spot); null for Basic. */
  readonly spot: string | null;
  /** The learner's answer as shown: a tier or answer name, or "Time-out". */
  readonly answer: string;
  /** Basic: the hand's tier name; Advanced: the chart answer text. */
  readonly chart: string;
}

/** One retry card as the summary lists it: its row and its grade text. */
export type RetryRow = WrongRow & {
  /** gradeText of the record; "Wrong" for a time-out. */
  readonly grade: string;
};

export interface DeckSummaryData {
  /** Figures over the counted (non-retry) records. */
  readonly accuracy: Accuracy;
  readonly major: number;
  /** null when there are no counted records. */
  readonly medianMs: number | null;
  /** Counted Wrong (or timed-out) records, in record order. */
  readonly wrong: readonly WrongRow[];
  /** Retry records, in record order. */
  readonly retries: readonly RetryRow[];
}

/** The median; of an even count, the mean of the two middle values. null when empty. */
export function medianOf(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const upper = sorted[mid] as number;
  return sorted.length % 2 === 1 ? upper : ((sorted[mid - 1] as number) + upper) / 2;
}

/** "1.8 s": seconds to one decimal, half up; "—" for null. */
export function formatSeconds(ms: number | null): string {
  if (ms === null) return '—';
  // Integer arithmetic on 2·ms so a half-millisecond median rounds exactly.
  const tenths = Math.floor((Math.round(2 * ms) + 100) / 200);
  return `${Math.trunc(tenths / 10)}.${tenths % 10} s`;
}

/** "<seat> (<group>) <situation>", e.g. "UTG+1 (Early) raise". */
export function spotText(spot: SpotId): string {
  return `${seatLabel(spot.seat)} ${spot.situation}`;
}

const isAnswer = (value: string): value is Answer => (ANSWERS as readonly string[]).includes(value);

/** The Wrong-list row of one record. */
export function wrongRow(record: AnswerRecord): WrongRow {
  const { hand, spot, answer } = record;
  const shown = isAnswer(answer)
    ? ANSWER_NAMES[answer]
    : answer === TIME_OUT_ANSWER
      ? answer
      : TIER_NAMES[answer];
  return {
    hand,
    spot: spot === null ? null : spotText(spot),
    answer: shown,
    chart:
      spot === null
        ? TIER_NAMES[tierOf(hand)]
        : chartAnswerText(spot, readCell(spot.seat, spot.situation, hand)),
  };
}

/** The Retry-list row of one record. */
export function retryRow(record: AnswerRecord): RetryRow {
  const grade = record.timedOut ? 'Wrong' : gradeText(record);
  return { ...wrongRow(record), grade };
}

/** The summary of a deck's answer records: figures and Wrong rows over the counted ones, retries listed apart.
 *  Does not mutate `records`. */
export function summarizeDeck(records: readonly AnswerRecord[]): DeckSummaryData {
  const counted = countedAnswers(records);
  return {
    accuracy: accuracyOf(counted),
    major: counted.filter((r) => r.major).length,
    medianMs: medianOf(counted.map((r) => r.answerMs)),
    wrong: counted.filter((r) => r.grade === 'wrong' || r.timedOut).map(wrongRow),
    retries: records.filter((r) => r.retry).map(retryRow),
  };
}
