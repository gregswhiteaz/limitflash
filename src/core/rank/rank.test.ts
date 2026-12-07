import { expect, it } from 'vitest';
import { formatPercent, type Accuracy } from '../accuracy/accuracy';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { isAdvancedCard } from '../mastery/mastery';
import {
  evaluateRank,
  meetsPercent,
  RANK_NAMES,
  RANK_RULES,
  rankOf,
  RANKS,
  type RankAnswer,
} from './rank';

const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const basic = (grade: GradeLevel): RankAnswer => ({ mode: 'basic', spot: null, grade });
const adv = (seat: Seat, situation: Situation, grade: GradeLevel): RankAnswer => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
});
const acc = (credited: number, answered: number): Accuracy => ({
  answered,
  correct: credited,
  acceptable: 0,
  wrong: answered - credited,
  ratio: answered === 0 ? null : credited / answered,
});

const B100 = times(100, () => basic('correct'));
const L3 = [
  ...times(50, () => adv('UTG', 'unopened', 'correct')),
  ...times(50, () => adv('CO', 'limpers', 'correct')),
];
// The first 50 BTN raise answers are all Correct, so they also unlock level 4 on the way.
const BTN85 = [
  ...times(85, () => adv('BTN', 'raise', 'correct')),
  ...times(15, () => adv('BTN', 'raise', 'wrong')),
];

it('rank rules evaluate each condition with its value at every threshold edge', () => {
  expect(RANK_RULES).toEqual([
    {
      rank: 'apprentice',
      conditions: [
        { kind: 'accuracy', pool: 'basic', window: 100, percent: 85 },
        { kind: 'answered', pool: 'basic', min: 100 },
      ],
    },
    {
      rank: 'regular',
      conditions: [
        { kind: 'rule', rank: 'apprentice' },
        { kind: 'levels', through: 3 },
        { kind: 'accuracy', pool: 'advanced', window: 100, percent: 85 },
      ],
    },
  ]);
  expect(RANKS.map((r) => RANK_NAMES[r])).toEqual(['Novice', 'Apprentice', 'Regular']);

  expect(meetsPercent(acc(849, 1000), 85)).toBe(false);
  expect(meetsPercent(acc(850, 1000), 85)).toBe(true);
  expect(formatPercent(acc(1699, 2000))).toBe('85.0%');
  expect(meetsPercent(acc(1699, 2000), 85)).toBe(false);
  expect(meetsPercent(acc(85, 100), 85)).toBe(true);
  expect(meetsPercent(acc(84, 100), 85)).toBe(false);
  expect(meetsPercent(acc(0, 0), 85)).toBe(false);

  const empty = evaluateRank([]);
  expect(empty.rank).toBe('novice');
  expect(empty.rules.map((r) => r.met)).toEqual([false, false]);
  expect(empty.rules[0]?.conditions).toEqual([
    {
      condition: RANK_RULES[0]?.conditions[0],
      met: false,
      value: { answered: 0, correct: 0, acceptable: 0, wrong: 0, ratio: null },
    },
    { condition: RANK_RULES[0]?.conditions[1], met: false, value: 0 },
  ]);
  expect(empty.rules[1]?.conditions.slice(0, 2)).toEqual([
    { condition: RANK_RULES[1]?.conditions[0], met: false, value: false },
    { condition: RANK_RULES[1]?.conditions[1], met: false, value: 1 },
  ]);

  const regular = [...B100, ...L3, ...BTN85];
  const before = [...regular];
  const evaluation = evaluateRank(regular);
  expect(evaluation.rank).toBe('regular');
  expect(evaluation.rules.map((r) => ({ rank: r.rank, met: r.met }))).toEqual([
    { rank: 'apprentice', met: true },
    { rank: 'regular', met: true },
  ]);
  expect(evaluation.rules[1]?.conditions.map(({ met, value }) => ({ met, value }))).toEqual([
    { met: true, value: true },
    { met: true, value: 4 },
    { met: true, value: { answered: 100, correct: 85, acceptable: 0, wrong: 15, ratio: 0.85 } },
  ]);
  expect(regular).toEqual(before);
  expect(evaluation.rules[0]?.conditions[1]?.value).toBe(100);

  // Pools: Basic ignores Advanced records; Advanced ignores Basic, Focus and null-spot advanced records.
  const noise: RankAnswer[] = [
    ...times(
      100,
      () => ({ mode: 'focus', spot: { seat: 'BTN', situation: 'raise' }, grade: 'wrong' }) as const,
    ),
    ...times(100, () => ({ mode: 'advanced', spot: null, grade: 'wrong' }) as const),
  ];
  const noisy = evaluateRank([
    ...B100,
    ...L3,
    ...BTN85,
    ...times(50, () => basic('wrong')),
    ...noise,
  ]);
  expect(noisy.rules[1]?.conditions[2]?.value).toMatchObject({ answered: 100, correct: 85 });
  expect(noisy.rules[0]?.conditions[0]?.value).toMatchObject({ answered: 100, correct: 50 });
  expect(evaluateRank(L3).rules[0]?.conditions[1]?.value).toBe(0);

  // A time-out graded 'correct' counts as Wrong.
  const timedOut = [...times(99, () => basic('correct')), { ...basic('correct'), timedOut: true }];
  expect(evaluateRank(timedOut).rules[0]?.conditions[0]?.value).toMatchObject({
    correct: 99,
    wrong: 1,
  });

  // Level 3 locked vs unlocked flips Regular; 99 vs 100 Basic cards flips Apprentice.
  const l2Only = [...B100, ...times(50, () => adv('UTG', 'unopened', 'correct')), ...BTN85];
  expect(evaluateRank(l2Only).rules[1]?.conditions[1]).toMatchObject({ met: false, value: 2 });
  expect(rankOf(l2Only)).toBe('apprentice');
  expect(rankOf(times(99, () => basic('correct')))).toBe('novice');
  expect(rankOf(B100)).toBe('apprentice');

  for (const h of [[], B100, regular, l2Only, timedOut]) {
    expect(rankOf(h)).toBe(evaluateRank(h).rank);
  }
}, 30_000);

it('isAdvancedCard selects counted Advanced cards with a spot', () => {
  const spot = { seat: 'BTN', situation: 'raise' } as const;
  expect(isAdvancedCard({ mode: 'advanced', spot, grade: 'correct' })).toBe(true);
  expect(isAdvancedCard({ mode: 'basic', spot: null, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'focus', spot, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'lesson', spot, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'advanced', spot: null, grade: 'correct' })).toBe(false);
});
