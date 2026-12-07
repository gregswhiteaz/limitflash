// REQ-023.5, REQ-014.3: the one counted-answers selector (TASK-7.5 D-6, TASK-3.12 D-1).

interface Countable {
  readonly mode?: string;
  readonly retry?: boolean;
}

/** True unless `answer` is retry-flagged or a lesson practice record. */
export function isCounted(answer: Countable): boolean {
  return answer.retry !== true && answer.mode !== 'lesson';
}

/** The records every accuracy, level, mastery, rank and cards-answered figure counts (REQ-023.5, REQ-014.3):
 *  drops retry-flagged and lesson records, in order, without mutating the input. Lesson records still move the
 *  card's schedule, and recall (TASK-9.4) reads the full history. */
export function countedAnswers<T extends Countable>(answers: Iterable<T>): T[] {
  return [...answers].filter(isCounted);
}
