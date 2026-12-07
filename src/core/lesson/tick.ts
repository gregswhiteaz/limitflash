/** A completed lesson (REQ-012.4), stored under its lessonId in the lessonTicks store (TASK-3.3 D-2). */
export interface LessonTick {
  readonly lessonId: string;
  /** Epoch ms of the first completion, a safe integer ≥ 0. */
  readonly completedAt: number;
}

const TICK_KEYS = ['lessonId', 'completedAt'];

const isEpochMs = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

/** True when `value` is a plain object with exactly the keys lessonId (non-empty string) and completedAt (safe
 *  integer ≥ 0). Never throws. */
export function isLessonTick(value: unknown): value is LessonTick {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const own = Object.keys(value);
  if (own.length !== TICK_KEYS.length || !TICK_KEYS.every((key) => Object.hasOwn(value, key))) {
    return false;
  }
  const { lessonId, completedAt } = value as Record<string, unknown>;
  return typeof lessonId === 'string' && lessonId !== '' && isEpochMs(completedAt);
}

/** The valid ticks among loaded entries: key → tick for each entry where isLessonTick(value) and
 *  value.lessonId === key; every other entry is dropped (TASK-3.3 A-4). Input untouched. */
export function lessonTicksFrom(entries: ReadonlyMap<string, unknown>): Map<string, LessonTick> {
  const ticks = new Map<string, LessonTick>();
  for (const [key, value] of entries) {
    if (isLessonTick(value) && value.lessonId === key) ticks.set(key, value);
  }
  return ticks;
}
