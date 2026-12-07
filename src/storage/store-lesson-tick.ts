import { isLessonTick, type LessonTick } from '../core/lesson/tick';
import { LESSON_TICKS_STORE, type ProgressStore } from './progress-store';

/** Completes `lessonId` at `completedAt`. If lessonTicks already holds a valid tick for lessonId, resolves with it
 *  and writes nothing (first completion kept). Otherwise puts { lessonId, completedAt } under lessonId and resolves
 *  with it. Rejects with the store's error. */
export async function storeLessonTick(
  store: ProgressStore,
  lessonId: string,
  completedAt: number,
): Promise<LessonTick> {
  const stored = (await store.readEntries(LESSON_TICKS_STORE)).get(lessonId);
  if (isLessonTick(stored) && stored.lessonId === lessonId) return stored;
  const tick = { lessonId, completedAt };
  await store.putEntry(LESSON_TICKS_STORE, lessonId, tick);
  return tick;
}
