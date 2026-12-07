// REQ-023.5: the one counted-answers selector (TASK-7.5 D-6).

/** True unless `answer` is retry-flagged. */
export function isCounted(answer: { readonly retry?: boolean }): boolean {
  return answer.retry !== true;
}

/** The records every accuracy, level, mastery, rank and cards-answered figure counts (REQ-023.5): drops
 *  retry-flagged records, in order, without mutating the input. TASK-3.12 adds the Lesson exclusion here. Recall
 *  (TASK-9.4) reads the full history. */
export function countedAnswers<T extends { readonly retry?: boolean }>(answers: Iterable<T>): T[] {
  return [...answers].filter(isCounted);
}
