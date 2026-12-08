import { expect, it } from 'vitest';
import { formatPercent, type Accuracy } from '../accuracy/accuracy';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { isAdvancedCard } from '../mastery/mastery';
import {
  evaluateRank,
  higherRank,
  meetsPercent,
  parseRankId,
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
    {
      rank: 'solid',
      conditions: [
        { kind: 'rule', rank: 'regular' },
        { kind: 'levels', through: 6 },
        { kind: 'accuracy', pool: 'advanced', window: 200, percent: 90 },
      ],
    },
    {
      rank: 'casino-ready',
      conditions: [
        { kind: 'rule', rank: 'solid' },
        { kind: 'accuracy', pool: 'advanced', window: 200, percent: 95 },
        {
          kind: 'situations',
          window: 200,
          situations: [
            'unopened',
            'limpers',
            'raise',
            'raise-and-calls',
            're-raise',
            're-raise-not-mine',
            'blind-defence-early',
            'blind-defence',
          ],
        },
        { kind: 'no-major', pool: 'advanced', window: 100 },
      ],
    },
  ]);
  expect(RANKS.map((r) => RANK_NAMES[r])).toEqual([
    'Novice',
    'Apprentice',
    'Regular',
    'Solid',
    'Casino-ready',
  ]);

  expect(meetsPercent(acc(849, 1000), 85)).toBe(false);
  expect(meetsPercent(acc(850, 1000), 85)).toBe(true);
  expect(formatPercent(acc(1699, 2000))).toBe('85.0%');
  expect(meetsPercent(acc(1699, 2000), 85)).toBe(false);
  expect(meetsPercent(acc(85, 100), 85)).toBe(true);
  expect(meetsPercent(acc(84, 100), 85)).toBe(false);
  expect(meetsPercent(acc(0, 0), 85)).toBe(false);

  const empty = evaluateRank([]);
  expect(empty.rank).toBe('novice');
  expect(empty.rules.map((r) => r.met)).toEqual([false, false, false, false]);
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
    { rank: 'solid', met: false },
    { rank: 'casino-ready', met: false },
  ]);
  expect(evaluation.rules[1]?.conditions.map(({ met, value }) => ({ met, value }))).toEqual([
    { met: true, value: true },
    { met: true, value: 4 },
    { met: true, value: { answered: 100, correct: 85, acceptable: 0, wrong: 15, ratio: 0.85 } },
  ]);
  expect(regular).toEqual(before);
  expect(evaluation.rules[0]?.conditions[1]?.value).toBe(100);

  // Pools: Basic ignores Advanced records; Advanced ignores Basic, retry Focus and null-spot advanced records.
  const noise: RankAnswer[] = [
    ...times(
      100,
      () =>
        ({
          mode: 'focus',
          spot: { seat: 'BTN', situation: 'raise' },
          grade: 'wrong',
          retry: true,
        }) as const,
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

it('Solid and Casino-ready conditions report their values', () => {
  const EIGHT: readonly Situation[] = [
    'unopened',
    'limpers',
    'raise',
    'raise-and-calls',
    're-raise',
    're-raise-not-mine',
    'blind-defence-early',
    'blind-defence',
  ];
  expect(RANK_RULES.slice(2)).toEqual([
    {
      rank: 'solid',
      conditions: [
        { kind: 'rule', rank: 'regular' },
        { kind: 'levels', through: 6 },
        { kind: 'accuracy', pool: 'advanced', window: 200, percent: 90 },
      ],
    },
    {
      rank: 'casino-ready',
      conditions: [
        { kind: 'rule', rank: 'solid' },
        { kind: 'accuracy', pool: 'advanced', window: 200, percent: 95 },
        { kind: 'situations', window: 200, situations: EIGHT },
        { kind: 'no-major', pool: 'advanced', window: 100 },
      ],
    },
  ]);
  expect([RANK_NAMES.solid, RANK_NAMES['casino-ready']]).toEqual(['Solid', 'Casino-ready']);

  const empty = evaluateRank([]);
  expect(empty.rules[2]?.conditions[1]).toMatchObject({ met: false, value: 1 });
  expect(empty.rules[3]?.conditions.slice(2)).toEqual([
    { condition: RANK_RULES[3]?.conditions[2], met: false, value: [] },
    { condition: RANK_RULES[3]?.conditions[3], met: true, value: 0 },
  ]);

  const L6 = [
    ...L3,
    ...times(50, () => adv('BTN', 'raise', 'correct')),
    ...times(50, () => adv('BTN', 'raise-and-calls', 'correct')),
    ...times(50, () => adv('BTN', 're-raise', 'correct')),
  ];
  const SEATS: readonly Seat[] = ['UTG', 'CO', 'BTN', 'BTN', 'BTN', 'BTN', 'BB', 'BB'];
  const window = (isWrong: (i: number) => boolean): RankAnswer[] =>
    Array.from({ length: 200 }, (_, i) => ({
      ...adv(SEATS[i % 8] as Seat, EIGHT[i % 8] as Situation, isWrong(i) ? 'wrong' : 'correct'),
      major: false,
    }));
  const levelOf = (h: RankAnswer[]) => evaluateRank(h).rules[2]?.conditions[1]?.value;

  // no-major ignores Basic, retry Focus, null-spot and lesson Majors; a stored time-out is never Major.
  const ready = [...B100, ...L6, ...window(() => false)];
  const spot = { seat: 'BTN', situation: 'raise' } as const;
  const noisy: RankAnswer[] = [
    ...ready,
    { mode: 'basic', spot: null, grade: 'wrong', major: true },
    { mode: 'focus', spot, grade: 'wrong', major: true, retry: true },
    { mode: 'advanced', spot: null, grade: 'wrong', major: true },
    { mode: 'lesson', spot, grade: 'wrong', major: true },
    { ...adv('BTN', 'raise', 'wrong'), timedOut: true, major: false },
  ];
  const before = [...noisy];
  expect(levelOf(noisy)).toBe(6);
  const noisyEval = evaluateRank(noisy);
  expect(noisyEval.rank).toBe('casino-ready');
  expect(noisyEval.rules[3]?.conditions[1]?.value).toMatchObject({ correct: 199, wrong: 1 });
  expect(noisyEval.rules[3]?.conditions[3]).toMatchObject({ met: true, value: 0 });
  expect(noisy).toEqual(before);

  // Situations are reported in SITUATIONS order, whatever order the cards came in.
  const reversed = [
    adv('BB', 'blind-defence', 'correct'),
    adv('BTN', 'raise', 'correct'),
    adv('UTG', 'unopened', 'correct'),
  ];
  expect(evaluateRank(reversed).rules[3]?.conditions[2]).toMatchObject({
    met: false,
    value: ['unopened', 'raise', 'blind-defence'],
  });

  // Solid's own numbers hold while Regular fails: 180/200, but 80/100 in the last 100.
  const lateWrong = [...B100, ...L6, ...window((i) => i >= 180)];
  expect(levelOf(lateWrong)).toBe(6);
  const late = evaluateRank(lateWrong);
  expect(late.rules[1]?.met).toBe(false);
  expect(late.rules[2]?.conditions.slice(1).map((c) => c.met)).toEqual([true, true]);
  expect(late.rank).toBe('apprentice');

  for (const h of [[], ready, noisy, reversed, lateWrong]) {
    expect(rankOf(h)).toBe(evaluateRank(h).rank);
  }
}, 30_000);

it('isAdvancedCard selects counted Advanced cards with a spot', () => {
  const spot = { seat: 'BTN', situation: 'raise' } as const;
  expect(isAdvancedCard({ mode: 'advanced', spot, grade: 'correct' })).toBe(true);
  expect(isAdvancedCard({ mode: 'basic', spot: null, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'focus', spot, grade: 'correct' })).toBe(true);
  expect(isAdvancedCard({ mode: 'focus', spot: null, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'lesson', spot, grade: 'correct' })).toBe(false);
  expect(isAdvancedCard({ mode: 'advanced', spot: null, grade: 'correct' })).toBe(false);
});

it('higherRank and parseRankId', () => {
  for (const [i, a] of RANKS.entries()) {
    for (const [j, b] of RANKS.entries()) {
      expect(higherRank(a, b)).toBe(RANKS[Math.max(i, j)]);
    }
  }
  for (const rank of RANKS) expect(parseRankId(rank)).toBe(rank);
  for (const value of [
    'Regular',
    'NOVICE',
    '',
    ' novice',
    'casino ready',
    42,
    0,
    null,
    undefined,
    {},
    [],
    ['novice'],
    true,
  ]) {
    expect(parseRankId(value)).toBeNull();
  }
});
