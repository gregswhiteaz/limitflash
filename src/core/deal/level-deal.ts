import type { SpotId } from '../chart/chart';
import { levelOf, type Level } from '../level/level';
import type { Random } from '../random/random';
import { seatGroupOf, type SeatGroup } from '../seat/seat-group';
import { dealAdvancedCard, type DealtAdvancedCard } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

/** Optional narrowing for Focus (TASK-10.1): one seat group and/or one level. */
export interface SpotFilter {
  readonly group?: SeatGroup;
  readonly level?: Level;
}

/** True when `spot` passes `filter`'s level and seat-group checks (TASK-7.12 D-3). */
export function inSpotFilter(spot: SpotId, filter: SpotFilter): boolean {
  return (
    (filter.level === undefined || levelOf(spot.situation) === filter.level) &&
    (filter.group === undefined || seatGroupOf(spot.seat) === filter.group)
  );
}

/** DRILLABLE_SPOTS (chart order) whose situation's level is in `unlocked`, narrowed by `filter`. [] when none. */
export function dealableSpots(unlocked: readonly Level[], filter: SpotFilter = {}): SpotId[] {
  return DRILLABLE_SPOTS.filter(
    (spot) => unlocked.includes(levelOf(spot.situation)) && inSpotFilter(spot, filter),
  );
}

/** dealAdvancedCard(random, dealableSpots(unlocked, filter)). RangeError('No drillable spot to deal') when empty. */
export function dealLevelCard(
  random: Random,
  unlocked: readonly Level[],
  filter?: SpotFilter,
): DealtAdvancedCard {
  const spots = dealableSpots(unlocked, filter);
  if (spots.length === 0) throw new RangeError('No drillable spot to deal');
  return dealAdvancedCard(random, spots);
}
