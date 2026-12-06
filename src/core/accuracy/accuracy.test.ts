import { expect, it } from 'vitest';
import {
  accuracyOf,
  formatAccuracy,
  formatAcceptable,
  formatPercent,
  type GradedAnswer,
} from './accuracy';

function answers(correct: number, acceptable: number, wrong: number): GradedAnswer[] {
  return [
    ...Array.from({ length: correct }, (): GradedAnswer => ({ grade: 'correct' })),
    ...Array.from({ length: acceptable }, (): GradedAnswer => ({ grade: 'acceptable' })),
    ...Array.from({ length: wrong }, (): GradedAnswer => ({ grade: 'wrong' })),
  ];
}

it('18 Correct, 1 Acceptable and 1 Wrong show 95.0% with 1 Acceptable', () => {
  const acc = accuracyOf(answers(18, 1, 1));
  expect(acc).toEqual({ answered: 20, correct: 18, acceptable: 1, wrong: 1, ratio: 0.95 });
  expect(formatPercent(acc)).toBe('95.0%');
  expect(formatAcceptable(acc)).toBe('1 Acceptable');
  expect(formatAccuracy(acc)).toBe('95.0% (1 Acceptable)');
});

it('2 of 3 shows 66.7%, 1 of 1 shows 100.0% and 0 of 5 shows 0.0%', () => {
  expect(formatPercent(accuracyOf(answers(2, 0, 1)))).toBe('66.7%');
  expect(formatPercent(accuracyOf(answers(1, 0, 0)))).toBe('100.0%');
  expect(formatPercent(accuracyOf(answers(0, 0, 5)))).toBe('0.0%');
});

it('a time-out counts as an answered Wrong card', () => {
  for (const timeOut of [
    { grade: 'wrong', timedOut: true },
    { grade: 'correct', timedOut: true },
  ] as const) {
    const acc = accuracyOf([...answers(19, 0, 0), timeOut]);
    expect(acc.answered).toBe(20);
    expect(acc.correct).toBe(19);
    expect(acc.wrong).toBe(1);
    expect(acc.ratio).toBe(0.95);
    expect(formatPercent(acc)).toBe('95.0%');
  }
});

it('zero answered cards show an em dash', () => {
  const acc = accuracyOf([]);
  expect(acc).toEqual({ answered: 0, correct: 0, acceptable: 0, wrong: 0, ratio: null });
  expect(formatPercent(acc)).toBe('—');
  expect(formatAccuracy(acc)).toBe('— (0 Acceptable)');
});

it('the Acceptable count is always shown beside the percentage', () => {
  const cases: [GradedAnswer[], string, string][] = [
    [answers(3, 0, 0), '0 Acceptable', '100.0% (0 Acceptable)'],
    [answers(18, 1, 1), '1 Acceptable', '95.0% (1 Acceptable)'],
    [answers(0, 2, 1), '2 Acceptable', '66.7% (2 Acceptable)'],
    [[{ grade: 'wrong', timedOut: true }], '0 Acceptable', '0.0% (0 Acceptable)'],
  ];
  for (const [list, count, text] of cases) {
    const acc = accuracyOf(list);
    expect(formatAcceptable(acc)).toBe(count);
    expect(formatAccuracy(acc)).toBe(`${formatPercent(acc)} (${formatAcceptable(acc)})`);
    expect(formatAccuracy(acc)).toBe(text);
  }
});
