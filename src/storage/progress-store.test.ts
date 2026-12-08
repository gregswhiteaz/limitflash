import { IDBFactory } from 'fake-indexeddb';
import { expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildAnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from './memory-store';
import { requestPersistenceOnce } from './persistent-storage';
import {
  ANSWERS_STORE,
  DB_NAME,
  DECKS_STORE,
  PROGRESS_STORE,
  SETTINGS_KEY,
  SETTINGS_STORE,
  openProgressStore,
  sharedProgressStore,
} from './progress-store';

/** Opens `DB_NAME` at `version` (its current one if omitted), runs `body` and closes it. */
function withDb<T>(
  factory: IDBFactory,
  body: (db: IDBDatabase) => Promise<T>,
  version?: number,
): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = factory.open(DB_NAME, version);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      body(open.result)
        .then(resolve, reject)
        .finally(() => open.result.close());
    };
  });
}

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

const rawGet = (factory: IDBFactory, store: string, key: string): Promise<unknown> =>
  withDb(factory, (db) => request(db.transaction(store, 'readonly').objectStore(store).get(key)));

it('creates the limitflash database at version 2 with the seven stores', async () => {
  const factory = new IDBFactory();
  expect(await openProgressStore(factory).readSlot('levels')).toBeUndefined();

  const schema = await withDb(factory, async (db) => {
    const names = [...db.objectStoreNames].sort();
    const transaction = db.transaction(names, 'readonly');
    const counts = await Promise.all(
      names.map((name) => request(transaction.objectStore(name).count())),
    );
    return {
      version: db.version,
      names,
      answers: {
        autoIncrement: transaction.objectStore(ANSWERS_STORE).autoIncrement,
        keyPath: transaction.objectStore(ANSWERS_STORE).keyPath,
      },
      decksKeyPath: transaction.objectStore(DECKS_STORE).keyPath,
      counts,
    };
  });
  expect(schema).toStrictEqual({
    version: 2,
    names: ['answers', 'decks', 'lessonTicks', 'meta', 'progress', 'schedules', 'settings'],
    answers: { autoIncrement: true, keyPath: null },
    decksKeyPath: 'id',
    counts: [0, 0, 0, 0, 0, 0, 0],
  });
});

it('rejects every call when IndexedDB is unavailable and retries a failed open', async () => {
  const missing = openProgressStore(undefined);
  const record = buildAnswerRecord({
    mode: 'basic',
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    spot: null,
    answer: 'premium',
    answerMs: 900,
    answeredAt: 1765000000000,
    deckId: 'deck-1',
    lessonId: null,
  });
  const calls = [
    () => missing.addAnswer(record),
    () => missing.readAnswers(),
    () => missing.putEntry('schedules', 'k', 1),
    () => missing.readEntries('schedules'),
    () => missing.writeSlot('levels', 1),
    () => missing.readSlot('levels'),
    () => missing.readPersistentStorage(),
    () => missing.writePersistentStorage(true),
  ];
  for (const call of calls) {
    await expect(call()).rejects.toThrow(new Error('IndexedDB is unavailable'));
  }
  expect(() => missing.close()).not.toThrow();

  const failure = new DOMException('Injected', 'UnknownError');
  const open = vi.fn(() => {
    const req = { error: failure } as unknown as IDBOpenDBRequest;
    queueMicrotask(() => req.onerror?.call(req, new Event('error')));
    return req;
  });
  const failing = openProgressStore({ open } as unknown as IDBFactory);
  await expect(failing.readAnswers()).rejects.toBe(failure);
  await expect(failing.readAnswers()).rejects.toBe(failure);
  expect(open).toHaveBeenCalledTimes(2);

  expect(globalThis.indexedDB).toBeUndefined();
  const shared = sharedProgressStore();
  expect(sharedProgressStore()).toBe(shared);

  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const persist = vi.fn(async () => true);
  expect(await requestPersistenceOnce(openProgressStore(undefined), persist)).toBeNull();
  expect(persist).not.toHaveBeenCalled();
  vi.restoreAllMocks();
});

it('slots and entries overwrite in place, read empty when unset, and survive close on the same instance', async () => {
  const factory = new IDBFactory();
  const store = openProgressStore(factory);
  expect(await store.readAnswers()).toStrictEqual([]);
  expect(await store.readEntries('schedules')).toStrictEqual(new Map());
  expect(await store.readSlot('levels')).toBeUndefined();
  expect(await store.readPersistentStorage()).toBeNull();

  await store.writeSlot('highestRank', 'Apprentice');
  await store.writeSlot('highestRank', 'Solid');
  expect(await store.readSlot('highestRank')).toBe('Solid');

  await store.putEntry('lessonTicks', 'lesson-2', 1);
  await store.putEntry('lessonTicks', 'lesson-2', 2);
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-2', 2]]));

  await store.writeSlot('settings', { deckSize: 20 });
  await store.writeSlot('levels', [4]);
  expect(await rawGet(factory, SETTINGS_STORE, SETTINGS_KEY)).toStrictEqual({ deckSize: 20 });
  expect(await rawGet(factory, PROGRESS_STORE, 'levels')).toStrictEqual([4]);
  expect(await rawGet(factory, PROGRESS_STORE, 'settings')).toBeUndefined();

  store.close();
  expect(await store.readSlot('highestRank')).toBe('Solid');
  store.close();
});

it('a newer version opening the database marks the store superseded once; close() does not', async () => {
  const factory = new IDBFactory();
  const a = openProgressStore(factory);
  await a.ready();
  const listener = vi.fn();
  const removed = vi.fn();
  a.onSuperseded(listener);
  a.onSuperseded(removed)();
  expect(a.superseded()).toBe(false);

  expect(await withDb(factory, async (db) => db.version, 3)).toBe(3);
  expect(a.superseded()).toBe(true);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(removed).not.toHaveBeenCalled();
  await expect(a.readSlot('levels')).rejects.toMatchObject({ name: 'VersionError' });
  expect(await withDb(factory, async (db) => db.version, 4)).toBe(4);
  expect(listener).toHaveBeenCalledTimes(1);
  expect(a.superseded()).toBe(true);

  const b = openProgressStore(new IDBFactory());
  const onB = vi.fn();
  b.onSuperseded(onB);
  await b.writeSlot('levels', 1);
  b.close();
  expect(await b.readSlot('levels')).toBe(1);
  b.close();
  expect(b.superseded()).toBe(false);
  expect(onB).not.toHaveBeenCalled();

  const memory = createMemoryProgressStore();
  const onMemory = vi.fn();
  memory.onSuperseded(onMemory)();
  memory.close();
  expect(memory.superseded()).toBe(false);
  expect(onMemory).not.toHaveBeenCalled();
});
