import { expect, it } from 'vitest';
import { makeCard } from '../cards/cards';
import { buildAnswerRecord, type AnswerRecord } from '../record/answer-record';
import { unlockedLevels } from './level';

// TASK-7.5 AC#8 (unit part) and AC#9: retries never count toward a level; time-outs count as Wrong.

/** A level-1 Advanced answer: UTG unopened AA answered Raise (Correct). */
const correct = (i: number): AnswerRecord =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1000,
    answeredAt: 1_767_225_600_000 + i,
    deckId: 'deck-1-1',
    lessonId: null,
  });
/** A time-out carrying a credited grade. */
const timedOut = (i: number): AnswerRecord => ({ ...correct(i), timedOut: true });

const run = (n: number, of: (i: number) => AnswerRecord) =>
  Array.from({ length: n }, (_, i) => of(i));

it('6 time-outs and 44 Correct as the last 50 keep the next level locked even with a credited grade', () => {
  expect(correct(0).grade).toBe('correct');
  expect(timedOut(0)).toMatchObject({ grade: 'correct', timedOut: true });

  expect(unlockedLevels([...run(6, timedOut), ...run(44, correct)])).toStrictEqual([1]);
  expect(unlockedLevels([...run(44, correct), ...run(6, timedOut)])).toStrictEqual([1]);
  // The 5 vs 6 boundary.
  expect(unlockedLevels([...run(5, timedOut), ...run(45, correct)])).toStrictEqual([1, 2]);
  expect(unlockedLevels([...run(45, correct), ...run(5, timedOut)])).toStrictEqual([1, 2]);
});

it('a retry-flagged Correct answer does not fill the level window', () => {
  const retry = { ...correct(49), retry: true };
  expect(unlockedLevels([...run(49, correct), retry])).toStrictEqual([1]);
  expect(unlockedLevels([...run(49, correct), correct(49)])).toStrictEqual([1, 2]);
  // A retry inside the window does not push a counted Wrong answer out of it.
  const wrong = { ...correct(0), grade: 'wrong' as const };
  expect(unlockedLevels([...run(5, () => wrong), retry, ...run(45, correct)])).toStrictEqual([
    1, 2,
  ]);
  expect(
    unlockedLevels([...run(6, () => wrong), ...run(10, () => retry), ...run(44, correct)]),
  ).toStrictEqual([1]);
});
