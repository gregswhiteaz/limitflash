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

/** How the chooser shows a level choice: open, locked, or disabled with "No spots" (REQ-020.2, .3, .5). */
export type FocusLevelState = 'open' | 'locked' | 'no-spots';

/** How the chooser shows `level` for `group`. "No spots" counts every level as unlocked, so it wins over locked. */
export function focusLevelState(
  unlocked: readonly Level[],
  group: FocusGroup,
  level: FocusLevel,
): FocusLevelState {
  if (level === 'any') return hasFocusSpots(unlocked, { group, level }) ? 'open' : 'no-spots';
  if (!hasFocusSpots(LEVELS, { group, level })) return 'no-spots';
  return unlocked.includes(level) ? 'open' : 'locked';
}

/** Seat group × level pairs (SEAT_GROUPS × LEVELS, in that order) with zero DRILLABLE_SPOTS (REQ-020.3). */
export function emptyFocusCombinations(): { readonly group: SeatGroup; readonly level: Level }[] {
  return SEAT_GROUPS.flatMap((group) =>
    LEVELS.filter((level) => !hasFocusSpots(LEVELS, { group, level })).map((level) => ({
      group,
      level,
    })),
  );
}

const ownValue = (value: object, key: string): unknown =>
  Object.hasOwn(value, key) ? (value as Record<string, unknown>)[key] : undefined;

/** A stored filter, validated (TASK-7.12 A-1): an unknown group or level reads as 'any', and a value that is not a
 *  plain object as DEFAULT_FOCUS_FILTER. Only compares against the fixed lists; never throws. */
export function focusFilterFrom(value: unknown): FocusFilter {
  if (Object.prototype.toString.call(value) !== '[object Object]') return DEFAULT_FOCUS_FILTER;
  const stored = value as object;
  return {
    group: FOCUS_GROUPS.find((g) => g === ownValue(stored, 'group')) ?? 'any',
    level: FOCUS_LEVELS.find((l) => l === ownValue(stored, 'level')) ?? 'any',
  };
}

/** The filter a new Focus deck uses: `filter`, or Any + Any unlocked level when it has no dealable spot (A-4). */
export function focusDeckFilter(unlocked: readonly Level[], filter: FocusFilter): FocusFilter {
  return hasFocusSpots(unlocked, filter) ? filter : DEFAULT_FOCUS_FILTER;
}
