import { accuracyOf, type GradedAnswer } from '../accuracy/accuracy';
import type { Situation, SpotId } from '../chart/chart';
import type { RecordMode } from '../record/answer-record';
import { countedAnswers } from '../record/counted-answers';

export type Level = 1 | 2 | 3 | 4 | 5 | 6;
export const LEVELS: readonly Level[] = [1, 2, 3, 4, 5, 6];

/** REQ-019.1: the situations dealt in each level. */
export const LEVEL_SITUATIONS: Readonly<Record<Level, readonly Situation[]>> = {
  1: ['unopened'],
  2: ['limpers'],
  3: ['raise'],
  4: ['raise-and-calls'],
  5: ['re-raise', 're-raise-not-mine'],
  6: ['blind-defence-early', 'blind-defence'],
};

/** Cards in the unlock window (REQ-019.3, REQ-019.4). */
export const UNLOCK_WINDOW = 50;

const ECHO_CHARS = 20;

/** The level a situation belongs to. Throws RangeError('Unknown situation <value>') otherwise. */
export function levelOf(situation: Situation): Level {
  const level = LEVELS.find((l) => LEVEL_SITUATIONS[l].includes(situation));
  if (level === undefined) {
    const text = String(situation);
    const shown = text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
    throw new RangeError(`Unknown situation ${shown}`);
  }
  return level;
}

/** One answer as levels read it. An AnswerRecord fits. */
export interface LevelAnswer extends GradedAnswer {
  readonly mode: RecordMode;
  readonly spot: SpotId | null;
  /** Retry-flagged answers never count (REQ-023.5). */
  readonly retry?: boolean;
}

/** True when the last UNLOCK_WINDOW cards are at least 90% Correct or Acceptable (exact: 10·credited ≥ 9·window). */
function windowPasses(cards: readonly GradedAnswer[]): boolean {
  if (cards.length < UNLOCK_WINDOW) return false;
  const acc = accuracyOf(cards.slice(-UNLOCK_WINDOW));
  return 10 * (acc.correct + acc.acceptable) >= 9 * UNLOCK_WINDOW;
}

/** One counted answer after which the newest unlocked level rose, and the levels it unlocked, ascending. */
export interface LevelUnlock<T extends LevelAnswer = LevelAnswer> {
  readonly answer: T;
  readonly levels: readonly Level[];
}

/** Replays `history`'s counted answers oldest first (REQ-019.2–.5) and reports each answer that unlocked levels. */
export function levelUnlocks<T extends LevelAnswer>(
  history: Iterable<T>,
): readonly LevelUnlock<T>[] {
  const unlocks: LevelUnlock<T>[] = [];
  let newest: Level = 1;
  const cards: Record<Level, LevelAnswer[]> = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  for (const answer of countedAnswers(history)) {
    if ((answer.mode !== 'advanced' && answer.mode !== 'focus') || answer.spot === null) continue;
    cards[levelOf(answer.spot.situation)].push(answer);
    const levels: Level[] = [];
    // An unlock can expose a higher level whose window is already full (A-4), so check again at once.
    while (newest < 6 && windowPasses(cards[newest])) {
      newest = (newest + 1) as Level;
      levels.push(newest);
    }
    if (levels.length > 0) unlocks.push({ answer, levels });
  }
  return unlocks;
}

/** The highest unlocked level after replaying `history`'s counted answers oldest first (REQ-019.2–.5). */
export function newestUnlockedLevel(history: Iterable<LevelAnswer>): Level {
  return levelUnlocks(history).at(-1)?.levels.at(-1) ?? 1;
}

/** The notice for a newly unlocked level, naming its situations by id (TASK-7.8 D-4). */
export function levelUnlockedText(level: Level): string {
  return `Level ${level} unlocked: ${LEVEL_SITUATIONS[level].join(', ')}`;
}

/** Levels 1..newestUnlockedLevel(history), ascending. */
export function unlockedLevels(history: Iterable<LevelAnswer>): readonly Level[] {
  const newest = newestUnlockedLevel(history);
  return LEVELS.filter((l) => l <= newest);
}
