import { accuracyOf, type Accuracy } from '../accuracy/accuracy';
import type { SpotId } from '../chart/chart';
import { LEVELS, levelOf, type Level, type LevelAnswer } from '../level/level';
import { countedAnswers } from '../record/counted-answers';
import { SEAT_GROUPS, SEAT_GROUP_NAMES, seatGroupOf, type SeatGroup } from '../seat/seat-group';

/** Cards in a category's mastery window (REQ-030.1). */
export const MASTERY_WINDOW = 50;
/** Fewest cards before a category shows a percentage (REQ-030.3). */
export const MASTERY_MIN_CARDS = 10;

export type MasteryCategoryId = 'basic' | 'advanced' | SeatGroup | `level-${Level}`;
/** One answer as mastery reads it. An AnswerRecord fits. */
export type MasteryAnswer = LevelAnswer;

export interface CategoryMastery {
  readonly id: MasteryCategoryId;
  readonly label: string;
  /** Over the category's last MASTERY_WINDOW counted cards; `answered` is the number of cards it is based on. */
  readonly accuracy: Accuracy;
  /** accuracy.answered >= MASTERY_MIN_CARDS */
  readonly enough: boolean;
}

interface Category {
  readonly id: MasteryCategoryId;
  readonly label: string;
  readonly member: (answer: MasteryAnswer) => boolean;
}

// Focus records count in no category until TASK-9.11 (D-2); a null-spot advanced record is skipped (A-3).
const advancedSpot = (a: MasteryAnswer): SpotId | null => (a.mode === 'advanced' ? a.spot : null);

/** The shared "Advanced answers" selector for mastery and rank: an advanced record with a spot. TASK-9.11 widens it
 *  to Focus records. */
export const isAdvancedCard = (a: MasteryAnswer): boolean => advancedSpot(a) !== null;

const CATEGORIES: readonly Category[] = [
  { id: 'basic', label: 'Basic', member: (a) => a.mode === 'basic' },
  { id: 'advanced', label: 'Advanced overall', member: isAdvancedCard },
  ...SEAT_GROUPS.map((group) => ({
    id: group,
    label: SEAT_GROUP_NAMES[group],
    member: (a: MasteryAnswer) => {
      const spot = advancedSpot(a);
      return spot !== null && seatGroupOf(spot.seat) === group;
    },
  })),
  ...LEVELS.map((level) => ({
    id: `level-${level}` as const,
    label: `Level ${level}`,
    member: (a: MasteryAnswer) => {
      const spot = advancedSpot(a);
      return spot !== null && levelOf(spot.situation) === level;
    },
  })),
];

/** The 12 categories in display order: basic, advanced, early, middle, late, blinds, level-1..level-6. Pure; input
 *  untouched. History is oldest first. */
export function masteryByCategory(history: Iterable<MasteryAnswer>): readonly CategoryMastery[] {
  const counted = countedAnswers(history);
  return CATEGORIES.map(({ id, label, member }) => {
    const accuracy = accuracyOf(counted.filter(member).slice(-MASTERY_WINDOW));
    return { id, label, accuracy, enough: accuracy.answered >= MASTERY_MIN_CARDS };
  });
}

/** The "based on" text: "1 card", "10 cards". */
export function basedOnText(cards: number): string {
  return `${cards} ${cards === 1 ? 'card' : 'cards'}`;
}
