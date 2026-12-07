import { expect, it, vi } from 'vitest';
import { createMemoryProgressStore } from './memory-store';
import type { ProgressStore } from './progress-store';
import { storeLessonTick } from './store-lesson-tick';

const FIRST = 1765000000000;
const REPLAY = 1765000900000;

it('the first completion is stored and kept on a replay', async () => {
  const store = createMemoryProgressStore();
  const put = vi.spyOn(store, 'putEntry');

  const first = { lessonId: 'lesson-1', completedAt: FIRST };
  await expect(storeLessonTick(store, 'lesson-1', FIRST)).resolves.toStrictEqual(first);
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-1', first]]));

  await expect(storeLessonTick(store, 'lesson-1', REPLAY)).resolves.toStrictEqual(first);
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-1', first]]));
  expect(put).toHaveBeenCalledTimes(1);

  // Another lesson is ticked under its own id, beside lesson 1.
  const second = { lessonId: 'lesson-2', completedAt: REPLAY };
  await expect(storeLessonTick(store, 'lesson-2', REPLAY)).resolves.toStrictEqual(second);
  expect(await store.readEntries('lessonTicks')).toStrictEqual(
    new Map([
      ['lesson-1', first],
      ['lesson-2', second],
    ]),
  );

  // An invalid stored tick is overwritten by the new completion.
  for (const invalid of [true, { lessonId: 'lesson-2', completedAt: 1 }]) {
    const other = createMemoryProgressStore();
    await other.putEntry('lessonTicks', 'lesson-1', invalid);
    const tick = { lessonId: 'lesson-1', completedAt: REPLAY };
    await expect(storeLessonTick(other, 'lesson-1', REPLAY)).resolves.toStrictEqual(tick);
    expect(await other.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-1', tick]]));
  }

  const error = new Error('disk full');
  const failingPut: ProgressStore = {
    ...createMemoryProgressStore(),
    putEntry: () => Promise.reject(error),
  };
  await expect(storeLessonTick(failingPut, 'lesson-1', FIRST)).rejects.toBe(error);

  const failingRead: ProgressStore = {
    ...createMemoryProgressStore(),
    readEntries: () => Promise.reject(error),
  };
  await expect(storeLessonTick(failingRead, 'lesson-1', FIRST)).rejects.toBe(error);
});
