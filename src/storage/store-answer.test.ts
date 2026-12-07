import { IDBFactory } from 'fake-indexeddb';
import { afterEach, expect, it, vi } from 'vitest';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard } from '../core/deal/basic-deal';
import { createRandom } from '../core/random/random';
import {
  buildAnswerRecord,
  type AnswerRecord,
  type RecordMode,
} from '../core/record/answer-record';
import { DAY_MS } from '../core/schedule/schedule';
import type { Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from './memory-store';
import { openProgressStore, type ProgressStore } from './progress-store';
import { storeAnswer, storeSchedule } from './store-answer';

const T = Date.parse('2026-01-10T12:00:00Z');

afterEach(() => {
  vi.restoreAllMocks();
});

function record(mode: RecordMode, hand: HandClass, answer: Tier): AnswerRecord {
  return buildAnswerRecord({
    mode,
    hand,
    cards: dealBasicCard(createRandom(1), hand).cards,
    spot: null,
    answer,
    answerMs: 1200,
    answeredAt: T,
    deckId: mode === 'lesson' ? null : 'deck-1',
    lessonId: mode === 'lesson' ? 'lesson-1' : null,
  });
}

async function createAndAdvance(store: ProgressStore): Promise<void> {
  const wrong = record('lesson', '72o', 'premium');
  const correct = record('basic', 'AKs', 'premium');
  expect(wrong.grade).toBe('wrong');
  expect(correct.grade).toBe('correct');

  expect(await storeAnswer(store, wrong)).toEqual({ box: 1, dueAt: T, answeredAt: T });
  expect(await storeAnswer(store, correct)).toEqual({ box: 2, dueAt: T + DAY_MS, answeredAt: T });
  expect(await store.readAnswers()).toEqual([wrong, correct]);
  expect([...(await store.readEntries('schedules')).keys()]).toEqual(['basic:72o', 'basic:AKs']);

  // QQ is not a boundary hand, so no Basic pick grades it Acceptable; JJ picked Strong does.
  await store.putEntry('schedules', 'basic:JJ', {
    box: 4,
    dueAt: T - DAY_MS,
    answeredAt: T - 2 * DAY_MS,
  });
  const acceptable = record('lesson', 'JJ', 'strong');
  expect(acceptable.grade).toBe('acceptable');
  const kept = { box: 4, dueAt: T + 7 * DAY_MS, answeredAt: T };
  expect(await storeAnswer(store, acceptable)).toEqual(kept);
  expect((await store.readEntries('schedules')).get('basic:JJ')).toEqual(kept);
}

it("storeAnswer appends the record and creates or advances the card's schedule", async () => {
  await createAndAdvance(createMemoryProgressStore());
  await createAndAdvance(openProgressStore(new IDBFactory(), 'lf-store-answer'));
});

it('storeAnswer reschedules a card whose stored schedule is invalid', async () => {
  for (const invalid of [{ box: 9 }, 'x']) {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const store = createMemoryProgressStore();
    await store.putEntry('schedules', 'basic:QQ', invalid);
    const expected = { box: 2, dueAt: T + DAY_MS, answeredAt: T };
    expect(await storeAnswer(store, record('lesson', 'QQ', 'premium'))).toEqual(expected);
    expect((await store.readEntries('schedules')).get('basic:QQ')).toEqual(expected);
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('Stored schedule is invalid; rescheduling', 'basic:QQ');
    error.mockRestore();
  }
});

it("storeSchedule moves the card's schedule without adding a record", async () => {
  const wrong = record('basic', '72o', 'premium');
  expect(wrong.grade).toBe('wrong');
  for (const store of [
    createMemoryProgressStore(),
    openProgressStore(new IDBFactory(), 'lf-store-schedule'),
  ]) {
    expect(await storeSchedule(store, wrong)).toEqual({ box: 1, dueAt: T, answeredAt: T });
    expect(await store.readAnswers()).toEqual([]);
    expect((await store.readEntries('schedules')).get('basic:72o')).toEqual({
      box: 1,
      dueAt: T,
      answeredAt: T,
    });
  }

  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const store = createMemoryProgressStore();
  await store.putEntry('schedules', 'basic:72o', { due: 1 });
  expect(await storeSchedule(store, wrong)).toEqual({ box: 1, dueAt: T, answeredAt: T });
  expect(error).toHaveBeenCalledExactlyOnceWith(
    'Stored schedule is invalid; rescheduling',
    'basic:72o',
  );
  expect(await store.readAnswers()).toEqual([]);
});
