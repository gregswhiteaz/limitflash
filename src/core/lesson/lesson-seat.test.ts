import { expect, it } from 'vitest';
import { chartExamples, lessonProblems, partText, type Lesson, type TierExample } from './lesson';

it('a seat reference renders the seat with its group and is not a chart example', () => {
  expect(partText({ kind: 'seat', seat: 'UTG+1' })).toBe('UTG+1 (Early)');
  expect(partText({ kind: 'seat', seat: 'SB' })).toBe('SB (Blinds)');

  const tier: TierExample = { kind: 'tier', hand: 'AKs', tier: 'premium' };
  const withTier: Lesson = {
    id: 'lesson-2',
    number: 2,
    title: 'Position and seat groups',
    pages: [
      [['From ', { kind: 'seat', seat: 'CO' }, ' or ', { kind: 'seat', seat: 'BTN' }, '.']],
      [['For example ', tier, '.']],
      [[{ kind: 'seat', seat: 'BB' }]],
    ],
  };
  expect(chartExamples(withTier)).toEqual([{ page: 2, example: tier }]);
  expect(lessonProblems([withTier])).toEqual([]);

  const seatsOnly: Lesson = {
    ...withTier,
    pages: [
      [[{ kind: 'seat', seat: 'UTG' }]],
      [[{ kind: 'seat', seat: 'MP' }]],
      [[{ kind: 'seat', seat: 'SB' }]],
    ],
  };
  expect(chartExamples(seatsOnly)).toEqual([]);
  expect(lessonProblems([seatsOnly])).toEqual([
    'lesson-2 (2 Position and seat groups) has no chart example',
  ]);
});
