import { expect, it } from 'vitest';
import {
  DEFAULT_FOCUS_FILTER,
  FOCUS_GROUPS,
  FOCUS_LEVELS,
  focusGroupLabel,
  focusLevelLabel,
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
