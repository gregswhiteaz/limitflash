import { expect, it } from 'vitest';
import type { Seat, Situation } from '../chart/chart';
import type { GradeLevel } from '../grade/grade';
import { levelUnlocks, newestUnlockedLevel, unlockedLevels } from '../level/level';
import { masteryByCategory } from '../mastery/mastery';
import { evaluateRank, rankOf, type RankAnswer } from './rank';

// TASK-9.11 AC#1, AC#3, AC#6 (REQ-020.4, REQ-014.3, REQ-023.5): Focus answers count as Advanced cards.

const times = <T>(n: number, make: () => T): T[] => Array.from({ length: n }, make);
const basic = (grade: GradeLevel): RankAnswer => ({
  mode: 'basic',
  spot: null,
  grade,
});
const adv = (seat: Seat, situation: Situation, grade: GradeLevel): RankAnswer => ({
  mode: 'advanced',
  spot: { seat, situation },
  grade,
});
const focus = (seat: Seat, situation: Situation, grade: GradeLevel, retry = false): RankAnswer => ({
  mode: 'focus',
  spot: { seat, situation },
  grade,
  retry,
});

it('Focus answers unlock the next level', () => {
  const answers = (retry: boolean) => [
    ...times(45, () => focus('UTG', 'unopened', 'correct', retry)),
    ...times(5, () => focus('UTG', 'unopened', 'wrong', retry)),
  ];
  expect(newestUnlockedLevel(answers(false))).toBe(2);
  expect(unlockedLevels(answers(false))).toEqual([1, 2]);
  expect(newestUnlockedLevel(answers(true))).toBe(1);
  expect(unlockedLevels(answers(true))).toEqual([1]);
});

it('60 Advanced and 40 Focus cards at 85% reach Regular', () => {
  // Level 3: 45 Correct and 15 Wrong, ordered so no 50-card window (with the Focus cards after it) reaches 90%.
  const level3 = [
    ...times(44, () => adv('BTN', 'raise', 'correct')),
    ...times(15, () => adv('BTN', 'raise', 'wrong')),
    adv('BTN', 'raise', 'correct'),
  ];
  const history = (retry: boolean): RankAnswer[] => [
    ...times(100, () => basic('correct')),
    ...times(50, () => adv('UTG', 'unopened', 'correct')),
    ...times(45, () => adv('CO', 'limpers', 'correct')),
    ...times(5, () => adv('CO', 'limpers', 'wrong')),
    ...level3,
    ...times(40, () => focus('BTN', 'raise', 'correct', retry)),
  ];

  const counted = history(false);
  expect(newestUnlockedLevel(counted)).toBe(3);
  const evaluation = evaluateRank(counted);
  expect(evaluation.rules[1]?.conditions[2]).toMatchObject({
    met: true,
    value: { answered: 100, correct: 85 },
  });
  expect(evaluation.rank).toBe('regular');
  expect(rankOf(counted)).toBe('regular');

  // Without the Focus cards the last 100 Advanced cards are 40 level-2 (35 Correct) and 60 level-3 (45 Correct).
  const retried = history(true);
  expect(newestUnlockedLevel(retried)).toBe(3);
  expect(evaluateRank(retried).rules[1]?.conditions[2]).toMatchObject({
    met: false,
    value: { answered: 100, correct: 80 },
  });
  expect(rankOf(retried)).toBe('apprentice');
});

it('retry and lesson answers in Focus stay uncounted', () => {
  const base = times(10, () => adv('UTG', 'unopened', 'correct'));
  const extras: RankAnswer[] = [
    focus('UTG', 'unopened', 'wrong', true),
    { mode: 'lesson', spot: { seat: 'UTG', situation: 'unopened' }, grade: 'wrong' },
  ];
  for (const extra of extras) {
    const history = [...base, extra];
    const mastery = new Map(masteryByCategory(history).map((m) => [m.id, m.accuracy]));
    for (const id of ['advanced', 'early', 'level-1'] as const) {
      expect(mastery.get(id)).toMatchObject({ answered: 10, correct: 10, wrong: 0 });
    }
    expect(masteryByCategory(history)).toEqual(masteryByCategory(base));
    expect(evaluateRank(history)).toEqual(evaluateRank(base));
    expect(rankOf(history)).toBe(rankOf(base));
    expect(levelUnlocks(history)).toEqual(levelUnlocks(base));
    expect(newestUnlockedLevel(history)).toBe(newestUnlockedLevel(base));
  }
});
