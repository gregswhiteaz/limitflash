import { expect, it } from 'vitest';
import { SITUATIONS, type Seat, type Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import {
  LEVEL_SITUATIONS,
  LEVELS,
  levelOf,
  newestUnlockedLevel,
  unlockedLevels,
  type LevelAnswer,
} from './level';

const SEAT_OF: Record<Situation, Seat> = {
  unopened: 'CO',
  limpers: 'BTN',
  raise: 'CO',
  'raise-and-calls': 'BTN',
  're-raise': 'CO',
  're-raise-not-mine': 'BB',
  'blind-defence-early': 'BB',
  'blind-defence': 'SB',
};

function answers(
  n: number,
  situation: Situation,
  grade: GradeLevel,
  opts: { timedOut?: boolean } = {},
): LevelAnswer[] {
  const timedOut = opts.timedOut ?? false;
  return Array.from({ length: n }, () => ({
    mode: 'advanced',
    spot: { seat: SEAT_OF[situation], situation },
    grade: timedOut ? 'wrong' : grade,
    timedOut,
  }));
}

const level1 = (n: number) => answers(n, 'unopened', 'correct');
const level2 = (n: number) => answers(n, 'limpers', 'correct');
const level3 = (n: number) => answers(n, 'raise', 'correct');
const level4 = (n: number) => answers(n, 'raise-and-calls', 'correct');
const level5 = (n: number) => answers(n, 're-raise', 'correct');
const level6 = (n: number) => [
  ...answers(n / 2, 'blind-defence-early', 'correct'),
  ...answers(n / 2, 'blind-defence', 'correct'),
];

it('levels hold their situations and stop at level 6', () => {
  expect(LEVEL_SITUATIONS).toStrictEqual({
    1: ['unopened'],
    2: ['limpers'],
    3: ['raise'],
    4: ['raise-and-calls'],
    5: ['re-raise', 're-raise-not-mine'],
    6: ['blind-defence-early', 'blind-defence'],
  });
  expect(LEVELS).toStrictEqual([1, 2, 3, 4, 5, 6]);
  const expected: [Situation, number][] = [
    ['unopened', 1],
    ['limpers', 2],
    ['raise', 3],
    ['raise-and-calls', 4],
    ['re-raise', 5],
    ['re-raise-not-mine', 5],
    ['blind-defence-early', 6],
    ['blind-defence', 6],
  ];
  expect(SITUATIONS.map((s) => [s, levelOf(s)])).toStrictEqual(expected);

  const all = [
    ...level1(50),
    ...level2(50),
    ...level3(50),
    ...level4(50),
    ...level5(50),
    ...level6(50),
  ];
  expect(unlockedLevels(all)).toStrictEqual([1, 2, 3, 4, 5, 6]);
  expect(newestUnlockedLevel(all)).toBe(6);

  const more = [...all, ...level6(100)];
  expect(newestUnlockedLevel(more)).toBe(6);
  expect(unlockedLevels(more)).toHaveLength(6);
});

it('an empty history unlocks only level 1', () => {
  expect(unlockedLevels([])).toStrictEqual([1]);
  expect(newestUnlockedLevel([])).toBe(1);
});

it('44 of 50 keeps level 2 locked and 45 of 50 unlocks it', () => {
  const at88 = [...answers(6, 'unopened', 'wrong'), ...level1(44)];
  expect(unlockedLevels(at88)).toStrictEqual([1]);
  const at90 = [...answers(5, 'unopened', 'wrong'), ...level1(45)];
  expect(unlockedLevels(at90)).toStrictEqual([1, 2]);
});

it("time-outs count as Wrong and other levels' cards do not fill the window", () => {
  const withTimeOuts = [
    ...level1(50),
    ...answers(4, 'limpers', 'correct', { timedOut: true }),
    ...level2(46),
  ];
  expect(unlockedLevels(withTimeOuts)).toStrictEqual([1, 2, 3]);

  const mixed = [...level1(50), ...level1(40), ...level2(10)];
  expect(unlockedLevels(mixed)).toStrictEqual([1, 2]);
});

it('49 cards unlock nothing and the 50th unlocks level 2', () => {
  const history = level1(49);
  expect(unlockedLevels(history)).toStrictEqual([1]);
  expect(unlockedLevels([...history, ...level1(1)])).toStrictEqual([1, 2]);
});

it('a drop in accuracy never locks an unlocked level', () => {
  const history = [
    ...level1(50),
    ...level2(50),
    ...answers(25, 'limpers', 'correct'),
    ...answers(25, 'limpers', 'wrong'),
    ...answers(25, 'raise', 'correct'),
    ...answers(25, 'raise', 'wrong'),
  ];
  expect(unlockedLevels(history)).toStrictEqual([1, 2, 3]);
});

it('after a progress reset only level 1 is unlocked', () => {
  const history = [...level1(50), ...level2(50), ...level3(50)];
  expect(unlockedLevels(history)).toStrictEqual([1, 2, 3, 4]);
  history.length = 0;
  expect(unlockedLevels(history)).toStrictEqual([1]);
});
