import type { DealtAdvancedCard } from '../deal/advanced-card';
import { dealableSpots, dealLevelCard, type SpotFilter } from '../deal/level-deal';
import { LEVELS, type Level } from '../level/level';
import type { Random } from '../random/random';
import { SEAT_GROUP_NAMES, SEAT_GROUPS, type SeatGroup } from '../seat/seat-group';

/** A Focus drill seat group choice (REQ-020.1): Any, or one seat group. */
export type FocusGroup = 'any' | SeatGroup;
/** A Focus drill level choice (REQ-020.1): Any unlocked level, or one level. */
export type FocusLevel = 'any' | Level;

export interface FocusFilter {
  readonly group: FocusGroup;
  readonly level: FocusLevel;
}

/** In display order: Any, Early, Middle, Late, Blinds. */
export const FOCUS_GROUPS: readonly FocusGroup[] = ['any', ...SEAT_GROUPS];
/** In display order: Any unlocked level, then 1 to 6. */
export const FOCUS_LEVELS: readonly FocusLevel[] = ['any', ...LEVELS];

export const DEFAULT_FOCUS_FILTER: FocusFilter = { group: 'any', level: 'any' };

export function focusGroupLabel(group: FocusGroup): string {
  return group === 'any' ? 'Any' : SEAT_GROUP_NAMES[group];
}

export function focusLevelLabel(level: FocusLevel): string {
  return level === 'any' ? 'Any unlocked level' : `Level ${level}`;
}

/** The dealer's filter for a Focus choice: 'any' becomes an absent key. */
export function spotFilterOf(filter: FocusFilter): SpotFilter {
  return {
    ...(filter.group === 'any' ? {} : { group: filter.group }),
    ...(filter.level === 'any' ? {} : { level: filter.level }),
  };
}

/** A Focus card from the level dealer (D-1). RangeError('No drillable spot to deal') when the choice is empty. */
export function dealFocusCard(
  random: Random,
  unlocked: readonly Level[],
  filter: FocusFilter,
): DealtAdvancedCard {
  return dealLevelCard(random, unlocked, spotFilterOf(filter));
}

/** True when the choice has at least one dealable spot among the unlocked levels. */
export function hasFocusSpots(unlocked: readonly Level[], filter: FocusFilter): boolean {
  return dealableSpots(unlocked, spotFilterOf(filter)).length > 0;
}
