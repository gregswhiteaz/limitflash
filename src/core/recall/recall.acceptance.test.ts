import { expect, it } from 'vitest';
import { formatAccuracy, formatPercent } from '../accuracy/accuracy';
import type { GradeLevel } from '../grade/grade';
import {
  missedCardRecall,
  RECALL_TARGET_PERCENT,
  recallTargetMark,
  reviewsText,
  type RecallAnswer,
} from './recall';

// TASK-9.4 AC#1–AC#8 (REQ-030.7, REQ-030.9, REQ-014.3): missed-card recall over the stored history.

const W: GradeLevel = 'wrong';
const C: GradeLevel = 'correct';
const A: GradeLevel = 'acceptable';

const basic = (
  hand: string,
  grade: GradeLevel,
  extra: Partial<RecallAnswer> = {},
): RecallAnswer => ({
  mode: 'basic',
  hand,
  spot: null,
  grade,
  ...extra,
});
const lesson = (hand: string, grade: GradeLevel): RecallAnswer => ({
  mode: 'lesson',
  hand,
  spot: null,
  grade,
});

it('a recalled and a re-missed card give 50.0% over 2 reviews', () => {
  const acc = missedCardRecall([
    basic('AKo', W),
    basic('72o', W),
    basic('AKo', C),
    basic('72o', W),
  ]);
  expect(acc).toMatchObject({ answered: 2, correct: 1, acceptable: 0 });
  expect(formatAccuracy(acc)).toBe('50.0% (0 Acceptable)');
  expect(reviewsText(acc.answered)).toBe('2 reviews');
});

it('a retry card answered Correct is not a review', () => {
  const acc = missedCardRecall([basic('AKo', W), basic('AKo', C, { retry: true })]);
  expect(acc.answered).toBe(0);
  expect(formatPercent(acc)).toBe('—');
  expect(missedCardRecall([basic('AKo', W, { retry: true }), basic('AKo', C)]).answered).toBe(0);
});

it('the next answer after each Wrong is its first review', () => {
  expect(missedCardRecall([basic('AKo', W), basic('AKo', C), basic('AKo', C)])).toMatchObject({
    answered: 1,
    correct: 1,
  });
  const twice = missedCardRecall([basic('AKo', W), basic('AKo', W), basic('AKo', C)]);
  expect(twice).toMatchObject({ answered: 2, correct: 1 });
  expect(formatPercent(twice)).toBe('50.0%');
});

it('the same hand in another spot is another card', () => {
  const acc = missedCardRecall([
    { mode: 'advanced', hand: 'KQo', spot: { seat: 'LJ', situation: 'unopened' }, grade: W },
    { mode: 'advanced', hand: 'KQo', spot: { seat: 'CO', situation: 'unopened' }, grade: C },
  ]);
  expect(acc.answered).toBe(0);
});

it('an Acceptable review and a timed-out card count', () => {
  const acc = missedCardRecall([
    basic('ATo', W),
    basic('ATo', A),
    basic('99', W, { timedOut: true }),
    basic('99', C),
  ]);
  expect(acc).toMatchObject({ answered: 2, acceptable: 1 });
  expect(formatAccuracy(acc)).toBe('100.0% (1 Acceptable)');
});

it('the 80% target is met at 8 of 10 reviews', () => {
  const hands = ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', '66', '55'];
  const run = (recalled: number) =>
    missedCardRecall([
      ...hands.map((h) => basic(h, W)),
      ...hands.map((h, i) => basic(h, i < recalled ? C : W)),
    ]);
  const met = run(8);
  expect(formatPercent(met)).toBe('80.0%');
  expect(recallTargetMark(met)).toBe('Target met');
  const below = run(7);
  expect(formatPercent(below)).toBe('70.0%');
  expect(recallTargetMark(below)).toBe('Below target');
  const none = missedCardRecall([]);
  expect(formatPercent(none)).toBe('—');
  expect(recallTargetMark(none)).toBeNull();
  expect(RECALL_TARGET_PERCENT).toBe(80);
});

it('a lesson Wrong counts and its review is the next drill answer', () => {
  const acc = missedCardRecall([lesson('AKo', W), lesson('AKo', C), basic('AKo', W)]);
  expect(acc).toMatchObject({ answered: 1, correct: 0 });
  expect(formatPercent(acc)).toBe('0.0%');
  const spot = { seat: 'BTN', situation: 'raise' } as const;
  const adv = missedCardRecall([
    { mode: 'lesson', hand: 'AJs', spot, grade: W },
    { mode: 'advanced', hand: 'AJs', spot, grade: C },
  ]);
  expect(adv).toMatchObject({ answered: 1, correct: 1 });
});
