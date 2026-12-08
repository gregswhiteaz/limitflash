import { expect, it } from 'vitest';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { LEVELS, levelOf } from '../level/level';
import { SEAT_GROUPS, seatGroupOf } from '../seat/seat-group';
import { emptyFocusCombinations, focusLevelState } from './focus-filter';

// TASK-10.6 AC#7: the chooser's empty combinations come from the drillable-spot list.

it('empty Focus combinations are the group and level pairs with no drillable spot', () => {
  const counted = SEAT_GROUPS.flatMap((group) =>
    LEVELS.filter(
      (level) =>
        DRILLABLE_SPOTS.filter(
          (spot) => levelOf(spot.situation) === level && seatGroupOf(spot.seat) === group,
        ).length === 0,
    ).map((level) => ({ group, level })),
  );
  const empty = emptyFocusCombinations();
  expect(empty).toEqual(counted);
  expect(empty).toEqual([
    { group: 'early', level: 4 },
    { group: 'early', level: 6 },
    { group: 'middle', level: 6 },
    { group: 'late', level: 6 },
    { group: 'blinds', level: 3 },
    { group: 'blinds', level: 4 },
  ]);
  for (const { group, level } of empty) {
    expect(focusLevelState(LEVELS, group, level), `${group} ${String(level)}`).toBe('no-spots');
  }
});
