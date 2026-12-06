import type { GradedAnswer } from '../accuracy/accuracy';
import type { Answer } from '../answer/answer';
import { cardRank, cardSuit, formatCard, RANK_CHARS, type Card } from '../cards/cards';
import { chartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART, FULL_RING_CHART_VERSION } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { gradeAdvanced, gradeBasic, type Grade, type GradeLevel } from '../grade/grade';
import type { Tier } from '../tier/tier';

export type RecordMode = 'basic' | 'advanced' | 'focus' | 'lesson';
export const RECORD_MODES: readonly RecordMode[] = ['basic', 'advanced', 'focus', 'lesson'];

/** The stored answer of a card whose timer ran out (REQ-008.1). */
export const TIME_OUT_ANSWER = 'Time-out';
export type RecordedAnswer = Tier | Answer | typeof TIME_OUT_ANSWER;

/** Schema version written on every record (REQ-043.3). */
export const ANSWER_RECORD_VERSION = 1;

/** One answered card as the caller knows it. The caller supplies the clock and the ids. */
export interface AnsweredCard {
  readonly mode: RecordMode;
  readonly hand: HandClass;
  readonly cards: readonly [Card, Card];
  /** null for Basic cards and lesson-1-style Basic practice cards. */
  readonly spot: SpotId | null;
  /** A Tier when spot is null, an Answer when spot is set; null when the answer timer ran out. */
  readonly answer: Tier | Answer | null;
  /** Milliseconds from the card appearing to the answer (or to the time-out). */
  readonly answerMs: number;
  /** Epoch milliseconds when the card was answered, read from the clock by the caller. */
  readonly answeredAt: number;
  readonly deckId: string | null;
  readonly lessonId: string | null;
}

/** The stored answer record (REQ-042). Plain JSON data: every key present, absent values null. */
export interface AnswerRecord extends GradedAnswer {
  readonly schemaVersion: typeof ANSWER_RECORD_VERSION;
  readonly answeredAt: number;
  readonly mode: RecordMode;
  readonly hand: HandClass;
  readonly cards: readonly [string, string];
  readonly spot: SpotId | null;
  readonly answer: RecordedAnswer;
  readonly grade: GradeLevel;
  readonly major: boolean;
  readonly answerMs: number;
  readonly timedOut: boolean;
  readonly chartVersion: number;
  readonly deckId: string | null;
  readonly lessonId: string | null;
}

const ECHO_CHARS = 20;

/** An untrusted value for an error message, cut to ECHO_CHARS characters. */
function echo(value: unknown): string {
  const text = String(value);
  return text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
}

function isId(id: string | null): boolean {
  return typeof id === 'string' && id !== '';
}

/** The hand class two different cards form, e.g. 'AKs', 'KQo', 'AA'. */
function classOf(a: Card, b: Card): HandClass {
  const [high, low] = cardRank(a) >= cardRank(b) ? [a, b] : [b, a];
  const ranks = RANK_CHARS.charAt(cardRank(high)) + RANK_CHARS.charAt(cardRank(low));
  if (cardRank(high) === cardRank(low)) return ranks;
  return ranks + (cardSuit(high) === cardSuit(low) ? 's' : 'o');
}

/**
 * Builds the record for one answered card, graded against the bundled chart.
 * Throws RangeError for an inconsistent or invalid card: wrong deck/lesson id or spot for the mode, an invalid
 * answeredAt or answerMs, an unknown hand class, cards that are invalid or do not form the hand, or an answer
 * the graders reject.
 */
export function buildAnswerRecord(card: AnsweredCard): AnswerRecord {
  const { mode, hand, cards, spot, answer, answerMs, answeredAt, deckId, lessonId } = card;
  if (mode === 'lesson') {
    if (!isId(lessonId) || deckId !== null) {
      throw new RangeError('lesson record needs a lesson id and no deck id');
    }
  } else if (!isId(deckId) || lessonId !== null) {
    throw new RangeError(`${echo(mode)} record needs a deck id and no lesson id`);
  }
  if (mode === 'basic' && spot !== null) throw new RangeError('basic record has no spot');
  if ((mode === 'advanced' || mode === 'focus') && spot === null) {
    throw new RangeError(`${mode} record needs a spot`);
  }
  if (!Number.isSafeInteger(answeredAt) || answeredAt < 0) {
    throw new RangeError(`Invalid answeredAt ${echo(answeredAt)}`);
  }
  if (!Number.isFinite(answerMs) || answerMs < 0) {
    throw new RangeError(`Invalid answerMs ${echo(answerMs)}`);
  }
  if (!HAND_CLASSES.includes(hand)) throw new RangeError(`Unknown hand class ${echo(hand)}`);
  const shown: [string, string] = [formatCard(cards[0]), formatCard(cards[1])];
  if (cards[0] === cards[1] || classOf(cards[0], cards[1]) !== hand) {
    throw new RangeError(`Cards ${shown[0]} ${shown[1]} are not ${hand}`);
  }

  let grade: Grade;
  if (answer === null) {
    if (spot !== null) chartCell(FULL_RING_CHART, spot.seat, spot.situation, hand);
    grade = { grade: 'wrong', major: false };
  } else if (spot === null) {
    grade = gradeBasic(hand, answer as Tier);
  } else {
    grade = gradeAdvanced(spot, hand, answer as Answer);
  }

  return {
    schemaVersion: ANSWER_RECORD_VERSION,
    answeredAt,
    mode,
    hand,
    cards: shown,
    spot: spot === null ? null : { seat: spot.seat, situation: spot.situation },
    answer: answer ?? TIME_OUT_ANSWER,
    grade: grade.grade,
    major: grade.major,
    answerMs: Math.round(answerMs),
    timedOut: answer === null,
    chartVersion: FULL_RING_CHART_VERSION,
    deckId,
    lessonId,
  };
}
