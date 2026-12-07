import { expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { unlockedLevels } from '../level/level';
import { evaluateRank, rankOf, type RankAnswer } from './rank';

// TASK-9.2 AC#2–AC#4, AC#6–AC#8 (REQ-031.1–.3): Apprentice and Regular from the counted answer history.

const times = <T>(n: number, make: (i: number) => T): T[] =>
  Array.from({ length: n }, (_, i) => make(i));

const basic = (
  grade: GradeLevel | 'timeout',
  extra: { mode?: 'basic' | 'lesson'; retry?: boolean } = {},
): RankAnswer => ({
  mode: extra.mode ?? 'basic',
  spot: null,
  grade: grade === 'timeout' ? 'correct' : grade,
  ...(grade === 'timeout' ? { timedOut: true } : {}),
  ...(extra.retry === true ? { retry: true } : {}),
});

const advanced = (seat: Seat, situation: Situation, grade: 'correct' | 'wrong'): RankAnswer => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
});

/** 100 Basic answers: `credited` Correct or Acceptable (5 Acceptable), the rest Wrong with one time-out. */
const basicHundred = (credited: number): RankAnswer[] => [
  ...times(credited - 5, () => basic('correct')),
  ...times(5, () => basic('acceptable')),
  ...times(99 - credited, () => basic('wrong')),
  basic('timeout'),
];

const B100 = times(100, () => basic('correct'));
const L3 = [
  ...times(50, () => advanced('UTG', 'unopened', 'correct')),
  ...times(50, () => advanced('CO', 'limpers', 'correct')),
];
/** 100 BTN raise answers, `correct` Correct then the rest Wrong. */
const btnRaise = (correct: number): RankAnswer[] => [
  ...times(correct, () => advanced('BTN', 'raise', 'correct')),
  ...times(100 - correct, () => advanced('BTN', 'raise', 'wrong')),
];

it('Apprentice needs 85 of the last 100 Basic cards', () => {
  const at85 = basicHundred(85);
  expect(at85.filter((a) => a.timedOut === true)).toHaveLength(1);
  expect(evaluateRank(at85).rules[0]?.conditions[0]?.value).toMatchObject({
    answered: 100,
    correct: 80,
    acceptable: 5,
    wrong: 15,
  });
  expect(rankOf(at85)).toBe('apprentice');
  expect(rankOf(basicHundred(84))).toBe('novice');
});

it('99 Correct Basic answers stay Novice', () => {
  const h99 = times(99, () => basic('correct'));
  expect(rankOf(h99)).toBe('novice');
  expect(rankOf([...h99, basic('correct')])).toBe('apprentice');
});

it('the earliest 50 of 150 Basic answers fall out of the window', () => {
  const history = [
    ...times(50, () => basic('wrong')),
    ...times(85, () => basic('correct')),
    ...times(15, () => basic('wrong')),
  ];
  expect(history).toHaveLength(150);
  expect(rankOf(history)).toBe('apprentice');
});

it('retry and lesson answers never lift the rank', () => {
  const deck = [...times(16, () => basic('wrong')), ...times(84, () => basic('correct'))];
  const history = [
    ...deck,
    ...times(5, () => basic('correct', { retry: true })),
    ...times(5, () => basic('correct', { mode: 'lesson' })),
  ];
  expect(rankOf(deck)).toBe('novice');
  expect(rankOf(history)).toBe('novice');
  // Counted, the window would be the last 100 answers: 94/100.
  expect(rankOf(history.map((a) => ({ ...a, mode: 'basic' as const, retry: false })))).toBe(
    'apprentice',
  );
});

it('Regular needs Apprentice, levels 1 to 3 and 85 of the last 100 Advanced cards', () => {
  expect(unlockedLevels([...B100, ...L3])).toEqual([1, 2, 3]);
  expect(rankOf([...B100, ...L3, ...btnRaise(85)])).toBe('regular');
  expect(rankOf([...B100, ...L3, ...btnRaise(84)])).toBe('apprentice');

  const levelOneOnly = [...B100, ...times(100, () => advanced('UTG', 'unopened', 'correct'))];
  expect(unlockedLevels(levelOneOnly)).toEqual([1, 2]);
  expect(evaluateRank(levelOneOnly).rules[1]?.conditions[2]?.value).toMatchObject({
    answered: 100,
    correct: 100,
  });
  expect(rankOf(levelOneOnly)).toBe('apprentice');
}, 30_000);

it('levels and Advanced accuracy without Apprentice stay Novice', () => {
  const history = [...times(99, () => basic('correct')), ...L3, ...btnRaise(100)];
  // 100/100 BTN raise also passes level 3's unlock window, so level 4 opens too.
  expect(unlockedLevels(history)).toEqual([1, 2, 3, 4]);
  const regular = evaluateRank(history).rules[1];
  expect(regular?.conditions.map((c) => c.met)).toEqual([false, true, true]);
  expect(rankOf(history)).toBe('novice');
});
