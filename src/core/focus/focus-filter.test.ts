import { expect, it } from 'vitest';
import { dealableSpots, dealLevelCard } from '../deal/level-deal';
import { LEVELS } from '../level/level';
import { createRandom } from '../random/random';
import {
  DEFAULT_FOCUS_FILTER,
  dealFocusCard,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusGroupLabel,
  focusLevelLabel,
  hasFocusSpots,
  spotFilterOf,
} from './focus-filter';

it('focus filter lists the groups and levels in order with Any first and Any defaults', () => {
  expect(FOCUS_GROUPS).toEqual(['any', 'early', 'middle', 'late', 'blinds']);
  expect(FOCUS_LEVELS).toEqual(['any', 1, 2, 3, 4, 5, 6]);
  expect(DEFAULT_FOCUS_FILTER).toEqual({ group: 'any', level: 'any' });
  expect(FOCUS_GROUPS.map(focusGroupLabel)).toEqual(['Any', 'Early', 'Middle', 'Late', 'Blinds']);
  expect(FOCUS_LEVELS.map(focusLevelLabel)).toEqual([
    'Any unlocked level',
    'Level 1',
    'Level 2',
    'Level 3',
    'Level 4',
    'Level 5',
    'Level 6',
  ]);
});

it('focus filter labels a single group and level', () => {
  expect(focusGroupLabel('late')).toBe('Late');
  expect(focusLevelLabel(2)).toBe('Level 2');
  expect(focusLevelLabel('any')).toBe('Any unlocked level');
});

it('spotFilterOf drops Any, hasFocusSpots matches dealableSpots and dealFocusCard is the level dealer', () => {
  expect(spotFilterOf({ group: 'any', level: 'any' })).toEqual({});
  expect(spotFilterOf({ group: 'late', level: 2 })).toEqual({ group: 'late', level: 2 });
  expect(spotFilterOf({ group: 'early', level: 'any' })).toEqual({ group: 'early' });
  expect(spotFilterOf({ group: 'any', level: 3 })).toEqual({ level: 3 });

  expect(hasFocusSpots([1], { group: 'any', level: 2 })).toBe(false);
  expect(hasFocusSpots(LEVELS, { group: 'early', level: 6 })).toBe(false);
  expect(hasFocusSpots([1], DEFAULT_FOCUS_FILTER)).toBe(true);
  for (const group of FOCUS_GROUPS) {
    for (const level of FOCUS_LEVELS) {
      const filter = { group, level };
      expect(hasFocusSpots([1, 2], filter), `${group} ${String(level)}`).toBe(
        dealableSpots([1, 2], spotFilterOf(filter)).length > 0,
      );
    }
  }

  expect(() => dealFocusCard(createRandom(1), [1], { group: 'any', level: 2 })).toThrow(
    new RangeError('No drillable spot to deal'),
  );
  for (let seed = 0; seed < 200; seed++) {
    expect(
      dealFocusCard(createRandom(seed), [1, 2], { group: 'late', level: 2 }),
      `seed ${seed}`,
    ).toEqual(dealLevelCard(createRandom(seed), [1, 2], { group: 'late', level: 2 }));
  }
});
