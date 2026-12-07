// REQ-027.1, REQ-027.2: the deck summary's figures and Wrong rows (TASK-7.4).

import { accuracyOf, type Accuracy } from '../accuracy/accuracy';
import { ANSWER_NAMES, ANSWERS, chartAnswerText, type Answer } from '../answer/answer';
import type { SpotId } from '../chart/chart';
import { readCell } from '../chart/full-ring';
import type { HandClass } from '../chart/hand-class';
import { TIME_OUT_ANSWER, type AnswerRecord } from '../record/answer-record';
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

export interface DeckSummaryData {
  readonly accuracy: Accuracy;
  readonly major: number;
  /** null when there are no records. */
  readonly medianMs: number | null;
  /** Wrong (or timed-out) records, in record order. */
  readonly wrong: readonly WrongRow[];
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

/** The summary of a deck's answer records. Does not mutate `records`. */
export function summarizeDeck(records: readonly AnswerRecord[]): DeckSummaryData {
  return {
    accuracy: accuracyOf(records),
    major: records.filter((r) => r.major).length,
    medianMs: medianOf(records.map((r) => r.answerMs)),
    wrong: records.filter((r) => r.grade === 'wrong' || r.timedOut).map(wrongRow),
  };
}
