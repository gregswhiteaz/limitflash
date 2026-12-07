import { expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { LEVELS, unlockedLevels } from '../level/level';
import { evaluateRank, rankOf, type RankAnswer } from './rank';

// TASK-9.3 AC#1–AC#6 (REQ-031.4, REQ-031.5): the Solid and Casino-ready ranks.

const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const basic = (grade: GradeLevel): RankAnswer => ({ mode: 'basic', spot: null, grade });
const adv = (seat: Seat, situation: Situation, grade: GradeLevel): RankAnswer => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
});

const B100 = times(100, () => basic('correct'));
const L5: RankAnswer[] = [
  ...times(50, () => adv('UTG', 'unopened', 'correct')),
  ...times(50, () => adv('CO', 'limpers', 'correct')),
  ...times(50, () => adv('BTN', 'raise', 'correct')),
  ...times(50, () => adv('BTN', 'raise-and-calls', 'correct')),
];
const L6 = [...L5, ...times(50, () => adv('BTN', 're-raise', 'correct'))];

const SPOTS: readonly (readonly [Seat, Situation])[] = [
  ['UTG', 'unopened'],
  ['CO', 'limpers'],
  ['BTN', 'raise'],
  ['BTN', 'raise-and-calls'],
  ['BTN', 're-raise'],
  ['BTN', 're-raise-not-mine'],
  ['BB', 'blind-defence-early'],
  ['BB', 'blind-defence'],
];
const SEVEN = SPOTS.filter(([, situation]) => situation !== 'blind-defence-early');

/** 200 Advanced cards cycling through `spots`; the first `wrong` are non-Major Wrong, the rest Correct. */
const windowOf = (wrong: number, spots = SPOTS): RankAnswer[] =>
  times(200, () => null).map((_, i) => {
    const [seat, situation] = spots[i % spots.length] as readonly [Seat, Situation];
    return { ...adv(seat, situation, i < wrong ? 'wrong' : 'correct'), major: false };
  });

const at6 = (window: RankAnswer[]): RankAnswer[] => {
  const history = [...B100, ...L6, ...window];
  expect(unlockedLevels(history)).toEqual(LEVELS);
  return history;
};

it('Solid needs all 6 levels and 180 of the last 200 Advanced cards', () => {
  const solid = evaluateRank(at6(windowOf(20)));
  expect(solid.rank).toBe('solid');
  expect(solid.rules[1]?.met).toBe(true);
  expect(solid.rules[2]?.conditions[2]?.value).toMatchObject({ answered: 200, correct: 180 });

  const regular = evaluateRank(at6(windowOf(21)));
  expect(regular.rank).toBe('regular');
  expect(regular.rules[2]?.conditions[2]).toMatchObject({ met: false, value: { correct: 179 } });
}, 30_000);

it('five unlocked levels stay Regular even at 100%', () => {
  const l1to4 = SPOTS.slice(0, 4);
  const five = [...B100, ...L5, ...windowOf(0, l1to4)];
  expect(unlockedLevels(five)).toEqual([1, 2, 3, 4, 5]);
  const evaluation = evaluateRank(five);
  expect(evaluation.rank).toBe('regular');
  expect(evaluation.rules[2]?.conditions[1]).toMatchObject({ met: false, value: 5 });
  expect(evaluation.rules[2]?.conditions[2]).toMatchObject({ met: true, value: { correct: 200 } });

  const six = [...five, ...times(50, () => adv('BTN', 're-raise', 'correct'))];
  expect(unlockedLevels(six)).toEqual(LEVELS);
  expect(rankOf(six)).toBe('solid');
}, 30_000);

it('Casino-ready needs 190 of the last 200 Advanced cards', () => {
  const withTimeOut = (wrong: number): RankAnswer[] => {
    const window = windowOf(wrong);
    window[0] = { ...adv('UTG', 'unopened', 'wrong'), timedOut: true, major: false };
    return at6(window);
  };
  const ready = evaluateRank(withTimeOut(10));
  expect(ready.rank).toBe('casino-ready');
  expect(ready.rules[3]?.conditions.map((c) => c.met)).toEqual([true, true, true, true]);
  expect(ready.rules[3]?.conditions[1]?.value).toMatchObject({ correct: 190, wrong: 10 });

  const solid = evaluateRank(withTimeOut(11));
  expect(solid.rank).toBe('solid');
  expect(solid.rules[3]?.conditions[1]).toMatchObject({ met: false, value: { correct: 189 } });
}, 30_000);

it('seven of the eight situations stay Solid', () => {
  const window = windowOf(4, SEVEN);
  const seven = evaluateRank(at6(window));
  expect(seven.rank).toBe('solid');
  const situations = seven.rules[3]?.conditions[2];
  expect(situations?.met).toBe(false);
  expect(situations?.value).toHaveLength(7);
  expect(situations?.value).not.toContain('blind-defence-early');

  window[150] = { ...adv('BB', 'blind-defence-early', 'correct'), major: false };
  expect(rankOf(at6(window))).toBe('casino-ready');
}, 30_000);

it('a Major error counts only in the last 100 Advanced cards', () => {
  const withMajor = (index: number): RankAnswer[] => {
    const window = windowOf(3);
    const [seat, situation] = SPOTS[index % SPOTS.length] as readonly [Seat, Situation];
    window[index] = { ...adv(seat, situation, 'wrong'), major: true };
    return at6(window);
  };
  // Index 100 of 200 is the 100th most recent card; index 99 the 101st.
  const in100 = evaluateRank(withMajor(100));
  expect(in100.rank).toBe('solid');
  expect(in100.rules[3]?.conditions[1]?.value).toMatchObject({ correct: 196, wrong: 4 });
  expect(in100.rules[3]?.conditions[3]).toMatchObject({ met: false, value: 1 });

  const at101 = evaluateRank(withMajor(99));
  expect(at101.rank).toBe('casino-ready');
  expect(at101.rules[3]?.conditions[3]).toMatchObject({ met: true, value: 0 });
}, 30_000);

it('a retry-flagged Major never blocks Casino-ready', () => {
  const ready = at6(windowOf(10));
  expect(rankOf(ready)).toBe('casino-ready');
  const major: RankAnswer = { ...adv('BTN', 'raise', 'wrong'), major: true };
  expect(rankOf([...ready, { ...major, retry: true }])).toBe('casino-ready');
  expect(rankOf([...ready, major])).toBe('solid');
}, 30_000);
