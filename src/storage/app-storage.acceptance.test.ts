import { IDBFactory } from 'fake-indexeddb';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { appStorage, createAppStorage } from './app-storage';
import { DB_NAME, openProgressStore, type ProgressStore } from './progress-store';

// TASK-2.7 (REQ-043.5, REQ-043.7, AC#6, AC#8, AC#9) at the storage level.

const AT = 1765000000000;
const STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress', 'settings', 'meta'];

const RECORDS: AnswerRecord[] = [
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    spot: null,
    answer: 'premium',
    answerMs: 900,
    answeredAt: AT,
    deckId: 'deck-1',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'basic',
    hand: '72o',
    cards: [makeCard(5, 0), makeCard(0, 1)],
    spot: null,
    answer: null,
    answerMs: 5000,
    answeredAt: AT + 1,
    deckId: 'deck-1',
    lessonId: null,
  }),
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'QQ',
    cards: [makeCard(10, 0), makeCard(10, 2)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1200,
    answeredAt: AT + 2,
    deckId: 'deck-1',
    lessonId: null,
  }),
];

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

/** Opens `DB_NAME` at its current version, runs `body` and closes it. */
function withDb<T>(factory: IDBFactory, body: (db: IDBDatabase) => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      body(open.result)
        .then(resolve, reject)
        .finally(() => open.result.close());
    };
  });
}

/** Creates the v1 database, then writes `answers` and `puts` ([store, key, value]) raw, in one transaction. */
async function seed(
  factory: IDBFactory,
  answers: readonly unknown[],
  puts: readonly [string, string, unknown][],
): Promise<void> {
  const store = openProgressStore(factory);
  await store.ready();
  store.close();
  await withDb(
    factory,
    (db) =>
      new Promise<void>((resolve, reject) => {
        const t = db.transaction(STORES, 'readwrite');
        for (const answer of answers) t.objectStore('answers').add(answer);
        for (const [name, key, value] of puts) t.objectStore(name).put(value, key);
        t.oncomplete = () => resolve();
        t.onabort = () => reject(t.error);
      }),
  );
}

/** Every object store's [key, value] pairs. */
const dump = (factory: IDBFactory): Promise<Record<string, [IDBValidKey, unknown][]>> =>
  withDb(factory, async (db) => {
    const t = db.transaction(STORES, 'readonly');
    const reads = STORES.map((name) =>
      Promise.all([
        request(t.objectStore(name).getAllKeys()),
        request(t.objectStore(name).getAll()),
      ]),
    );
    const results = await Promise.all(reads);
    return Object.fromEntries(
      results.map(([keys, values], i) => [STORES[i], keys.map((k, j) => [k, values[j]])]),
    );
  });

const PROGRESS_PUTS: [string, string, unknown][] = [
  ['schedules', 'basic:AKs', { due: AT, step: 2 }],
  ['lessonTicks', 'lesson-1', true],
  ['progress', 'levels', [1, 2]],
  ['progress', 'unfinishedDeck', { id: 'deck-2', position: 4 }],
  ['meta', 'persistentStorage', { granted: false }],
];

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('confirmed Reset with unreadable settings clears all stored data and settings return to deck size 20 and timer Off', async () => {
  const factory = new IDBFactory();
  await seed(
    factory,
    [...RECORDS, { bad: true }],
    [...PROGRESS_PUTS, ['settings', 'settings', { deckSize: 'twenty' }]],
  );
  const storage = createAppStorage(openProgressStore(factory));

  expect(await storage.load()).toStrictEqual({ kind: 'unreadable', settingsReadable: false });
  const after = await storage.confirmReset();

  expect(after.kind).toBe('loaded');
  expect(after.kind === 'loaded' && after.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });
  expect(after.kind === 'loaded' && after.progress.answers).toStrictEqual([]);
  expect(await dump(factory)).toStrictEqual({
    answers: [],
    decks: [],
    schedules: [],
    lessonTicks: [],
    progress: [],
    settings: [],
    meta: [['persistentStorage', { granted: false }]],
  });
  const next = await storage.load();
  expect(next.kind === 'loaded' && next.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });

  // The same when the settings read itself rejects.
  const factory2 = new IDBFactory();
  await seed(
    factory2,
    [...RECORDS, { bad: true }],
    [...PROGRESS_PUTS, ['settings', 'settings', { deckSize: 30, timer: '5s' }]],
  );
  const inner = openProgressStore(factory2);
  let failSettings = true;
  const wrapped: ProgressStore = {
    ...inner,
    readSlot: (slot) =>
      slot === 'settings' && failSettings
        ? Promise.reject(new Error('Injected settings read failure'))
        : inner.readSlot(slot),
    clearProgress: vi.fn((keep: boolean) => inner.clearProgress(keep)),
  };
  const storage2 = createAppStorage(wrapped);
  expect(await storage2.load()).toStrictEqual({ kind: 'unreadable', settingsReadable: false });
  failSettings = false;
  const after2 = await storage2.confirmReset();
  expect(wrapped.clearProgress).toHaveBeenCalledExactlyOnceWith(false);
  expect(after2.kind === 'loaded' && after2.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });
  const dumped = await dump(factory2);
  for (const name of STORES.filter((n) => n !== 'meta')) expect(dumped[name], name).toEqual([]);
  expect(dumped.meta).toHaveLength(1);
});

it('with IndexedDB unavailable a drill saves and reads answers through the storage interface until the app closes', async () => {
  const s = createAppStorage(openProgressStore(undefined));
  const first = await s.load();
  expect(first.kind).toBe('unavailable');

  for (const record of RECORDS)
    await expect(s.current().addAnswer(record)).resolves.toBeUndefined();
  const read = await s.current().readAnswers();
  expect(read).toStrictEqual(RECORDS);

  const again = await s.load();
  expect(again.kind).toBe('unavailable');
  expect(again.kind === 'unavailable' && again.progress.answers).toStrictEqual(RECORDS);
  expect(await s.current().readAnswers()).toStrictEqual(RECORDS);

  (read[0] as { hand: string }).hand = 'AA';
  read.pop();
  expect(await s.current().readAnswers()).toStrictEqual(RECORDS);

  expect(globalThis.indexedDB).toBeUndefined();
  expect((await appStorage().load()).kind).toBe('unavailable');
});

it('a stored answer record that fails validation makes progress unreadable and no record is loaded', async () => {
  const r = RECORDS[0] as unknown as Record<string, unknown>;
  const withoutLessonId = Object.fromEntries(Object.entries(r).filter(([k]) => k !== 'lessonId'));
  const variants: unknown[] = [
    { ...r, extra: 1 },
    withoutLessonId,
    { ...r, schemaVersion: 2 },
    { ...r, mode: 'speed' },
    { ...r, grade: 'great' },
    { ...r, answer: 'shove' },
    { ...r, timedOut: 'false' },
  ];
  for (const variant of variants) {
    const factory = new IDBFactory();
    await seed(factory, [...RECORDS, variant], []);
    const state = await createAppStorage(openProgressStore(factory)).load();
    expect(state, JSON.stringify(variant)).toStrictEqual({
      kind: 'unreadable',
      settingsReadable: true,
    });
    expect('progress' in state).toBe(false);
  }

  const factory = new IDBFactory();
  await seed(factory, RECORDS, []);
  const state = await createAppStorage(openProgressStore(factory)).load();
  expect(state.kind).toBe('loaded');
  expect(state.kind === 'loaded' && state.progress.answers).toStrictEqual(RECORDS);
});
