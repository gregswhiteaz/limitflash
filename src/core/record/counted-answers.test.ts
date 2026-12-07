import { expect, it } from 'vitest';
import { countedAnswers, isCounted } from './counted-answers';

// TASK-7.5 SPEC-11: the one counted-answers selector.

interface Answer {
  readonly id: number;
  readonly mode: string;
  readonly retry?: boolean;
}

const MIX: readonly Answer[] = [
  { id: 1, mode: 'basic', retry: false },
  { id: 2, mode: 'advanced', retry: true },
  { id: 3, mode: 'focus' },
  { id: 4, mode: 'lesson', retry: false },
  { id: 5, mode: 'basic', retry: true },
  { id: 6, mode: 'advanced', retry: false },
];

it('countedAnswers keeps the non-retry records in order and drops every retry-flagged one', () => {
  const counted = countedAnswers(MIX);
  expect(counted.map((a) => a.id)).toStrictEqual([1, 3, 4, 6]);
  expect(counted.some((a) => a.retry === true)).toBe(false);
});

it('countedAnswers does not mutate its input and accepts any iterable', () => {
  const input = [...MIX];
  countedAnswers(input);
  expect(input).toStrictEqual([...MIX]);
  function* gen() {
    yield* MIX;
  }
  expect(countedAnswers(gen()).map((a) => a.id)).toStrictEqual([1, 3, 4, 6]);
  expect(countedAnswers(new Set(MIX)).map((a) => a.id)).toStrictEqual([1, 3, 4, 6]);
  expect(countedAnswers([])).toStrictEqual([]);
});

it('isCounted is false only for retry: true', () => {
  expect(isCounted({ retry: true })).toBe(false);
  expect(isCounted({ retry: false })).toBe(true);
  expect(isCounted({})).toBe(true);
});
