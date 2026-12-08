import { LEVELS, type Level } from '../level/level';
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
