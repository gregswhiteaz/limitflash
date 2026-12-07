import { expect, it } from 'vitest';
import type { Accuracy } from '../accuracy/accuracy';
import type { GradeLevel } from '../grade/grade';
import { missedCardRecall, recallTargetMark, reviewsText, type RecallAnswer } from './recall';

const at = (mode: string, grade: GradeLevel): RecallAnswer => ({
  mode,
  hand: 'KQo',
  spot: { seat: 'LJ', situation: 'unopened' },
  grade,
});
const acc = (credited: number, answered: number): Accuracy => ({
  answered,
  correct: credited,
  acceptable: 0,
  wrong: answered - credited,
  ratio: answered === 0 ? null : credited / answered,
});

it('recall edges, reviews text and target mark', () => {
  expect([0, 1, 2].map(reviewsText)).toEqual(['0 reviews', '1 review', '2 reviews']);

  // A-2: a Focus Wrong is an event, and the Advanced answer of the same card reviews it.
  expect(missedCardRecall([at('focus', 'wrong'), at('advanced', 'correct')])).toMatchObject({
    answered: 1,
    correct: 1,
  });
  // A Focus answer is also a review.
  expect(missedCardRecall([at('advanced', 'wrong'), at('focus', 'correct')]).answered).toBe(1);

  // D-1: one answer is at most one review.
  expect(
    missedCardRecall([at('advanced', 'wrong'), at('lesson', 'wrong'), at('advanced', 'correct')]),
  ).toMatchObject({ answered: 1, correct: 1 });

  expect(missedCardRecall([at('advanced', 'correct'), at('advanced', 'wrong')]).answered).toBe(0);
  expect(missedCardRecall([]).ratio).toBeNull();

  const history = [at('advanced', 'wrong'), at('advanced', 'correct')];
  const copy = structuredClone(history);
  expect(missedCardRecall(history).answered).toBe(1);
  expect(history).toEqual(copy);
  function* generated(): Generator<RecallAnswer> {
    yield* history;
  }
  expect(missedCardRecall(generated()).answered).toBe(1);

  expect(recallTargetMark(acc(4, 5))).toBe('Target met');
  expect(recallTargetMark(acc(79, 100))).toBe('Below target');
  expect(recallTargetMark(acc(0, 0))).toBeNull();
});
