import { expect, it } from 'vitest';
import type { Grade, GradeLevel } from '../grade/grade';
import { accuracyOf, formatPercent, type Accuracy, type GradedAnswer } from './accuracy';

function answers(correct: number, acceptable: number, wrong: number): GradedAnswer[] {
  return [
    ...Array.from({ length: correct }, (): GradedAnswer => ({ grade: 'correct' })),
    ...Array.from({ length: acceptable }, (): GradedAnswer => ({ grade: 'acceptable' })),
    ...Array.from({ length: wrong }, (): GradedAnswer => ({ grade: 'wrong' })),
  ];
}

function expectConsistent(acc: Accuracy): void {
  expect(acc.correct + acc.acceptable + acc.wrong).toBe(acc.answered);
}

it('rounds to one decimal, half away from zero, exactly', () => {
  const pinned: [number, number, string][] = [
    [1, 8, '12.5%'],
    [1, 16, '6.3%'],
    [3, 16, '18.8%'],
    [1, 80, '1.3%'],
    [23, 80, '28.8%'],
    [201, 400, '50.3%'],
    [1, 6, '16.7%'],
    [1, 3, '33.3%'],
    [1899, 2000, '95.0%'],
  ];
  for (const [c, a, text] of pinned) {
    expect(formatPercent(accuracyOf(answers(c, 0, a - c)))).toBe(text);
  }
  for (let a = 1; a <= 400; a++) {
    for (let c = 0; c <= a; c++) {
      const tenths = (2000n * BigInt(c) + BigInt(a)) / (2n * BigInt(a));
      const expected = `${tenths / 10n}.${tenths % 10n}%`;
      const acc: Accuracy = { answered: a, correct: c, acceptable: 0, wrong: a - c, ratio: c / a };
      if (formatPercent(acc) !== expected) {
        expect(formatPercent(acc), `${c}/${a}`).toBe(expected);
      }
    }
  }
});

it('keeps the raw ratio unrounded for rank thresholds', () => {
  const nearly = accuracyOf(answers(1899, 0, 101));
  expect(nearly.ratio).toBe(1899 / 2000);
  expect((nearly.ratio ?? NaN) >= 0.95).toBe(false);
  expect(formatPercent(nearly)).toBe('95.0%');

  expect(accuracyOf(answers(2, 0, 1)).ratio).toBe(2 / 3);

  const ratioOf = (c: number, a: number) => accuracyOf(answers(c, 0, a - c)).ratio ?? NaN;
  expect(ratioOf(85, 100) >= 0.85).toBe(true);
  expect(ratioOf(84, 100) >= 0.85).toBe(false);
  expect(ratioOf(190, 200) >= 0.95).toBe(true);
  expect(ratioOf(189, 200) >= 0.95).toBe(false);
  expect(ratioOf(45, 50) >= 0.9).toBe(true);

  const mixed = accuracyOf(answers(80, 5, 15));
  expect(mixed.ratio).toBe(0.85);
  expect((mixed.ratio ?? NaN) >= 0.85).toBe(true);
});

it('accepts grades, answer records and any iterable', () => {
  const grades: Grade[] = [
    { grade: 'correct', major: false },
    { grade: 'acceptable', major: false },
    { grade: 'wrong', major: true },
  ];
  const fromGrades = accuracyOf(grades);
  expect(fromGrades).toMatchObject({ answered: 3, correct: 1, acceptable: 1, wrong: 1 });
  expectConsistent(fromGrades);

  const records = [
    { grade: 'wrong' as const, major: false, answer: 'Time-out', timedOut: true },
    { grade: 'correct' as const, timedOut: false },
  ];
  const fromRecords = accuracyOf(records);
  expect(fromRecords).toMatchObject({ answered: 2, correct: 1, acceptable: 0, wrong: 1 });
  expectConsistent(fromRecords);

  function* generate(): Generator<GradedAnswer> {
    const levels: GradeLevel[] = ['correct', 'wrong', 'correct', 'wrong'];
    for (const grade of levels) yield { grade };
  }
  const fromGenerator = accuracyOf(generate());
  expect(fromGenerator.answered).toBe(4);
  expect(formatPercent(fromGenerator)).toBe('50.0%');
  expectConsistent(fromGenerator);
});

it('rejects an unknown grade', () => {
  const bad = (grade: string) => [{ grade: 'correct' }, { grade }] as unknown as GradedAnswer[];
  expect(() => accuracyOf(bad('timeout'))).toThrow(new RangeError('Unknown grade timeout'));
  expect(() => accuracyOf(bad('x'.repeat(25)))).toThrow(
    new RangeError(`Unknown grade ${'x'.repeat(20)}...`),
  );
  expect(() => accuracyOf(bad('timeout'))).toThrow(RangeError);
});
