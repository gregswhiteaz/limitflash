import { expect, it } from 'vitest';
import { SEAT_GROUP_NAMES, SEAT_GROUPS, seatGroupOf } from './seat-group';

it('seat groups are ordered Early, Middle, Late, Blinds with their names', () => {
  expect(SEAT_GROUPS).toEqual(['early', 'middle', 'late', 'blinds']);
  expect(SEAT_GROUPS.map((group) => SEAT_GROUP_NAMES[group])).toEqual([
    'Early',
    'Middle',
    'Late',
    'Blinds',
  ]);
  expect(seatGroupOf('UTG+1')).toBe('early');
  expect(seatGroupOf('BB')).toBe('blinds');
});
