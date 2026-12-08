import { IDBFactory } from 'fake-indexeddb';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { startDeckRecord } from '../core/deck/deck-record';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createAppStorage } from './app-storage';
import { createMemoryProgressStore } from './memory-store';
import { openProgressStore, type ProgressStore } from './progress-store';

// TASK-9.12 SPEC-08: AppStorage.resetProgress().

const AT = 1765000000000;

const record = (i: number): AnswerRecord =>
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    spot: null,
    answer: 'premium',
    answerMs: 900 + i,
    answeredAt: AT + i,
    deckId: 'deck-1',
    lessonId: null,
  });

/** Two answers, a deck, a schedule, a tick, the three progress slots and settings { 30, '5s' }. */
async function fill(store: ProgressStore): Promise<void> {
  await store.addAnswer(record(0));
  await store.addAnswer(record(1), 'solid');
  await store.putDeck(startDeckRecord('basic', 20, AT, 1));
  await store.putEntry('schedules', 'basic:AKs', 1);
  await store.putEntry('lessonTicks', 'lesson-1', true);
  await store.writeSlot('levels', [1, 2]);
  await store.writeSlot('unfinishedDeck', { id: 'd' });
  await store.writeSlot('settings', { deckSize: 30, timer: '5s' });
}

const EMPTY = {
  answers: [],
  schedules: new Map(),
  lessonTicks: new Map(),
  levels: undefined,
  highestRank: undefined,
  unfinishedDeck: undefined,
  decks: [],
  settings: { deckSize: 30, timer: '5s' },
};

afterEach(() => {
  vi.restoreAllMocks();
});

it('resetProgress clears the current store, keeps settings, rejects without switching store and skips the reload when superseded', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

  // (a) A loaded IndexedDB store.
  const factory = new IDBFactory();
  const idb = openProgressStore(factory);
  await fill(idb);
  const clear = vi.fn(idb.clearProgress);
  const storage = createAppStorage({ ...idb, clearProgress: clear });
  expect((await storage.load()).kind).toBe('loaded');
  expect(await storage.resetProgress()).toEqual({ kind: 'loaded', progress: EMPTY });
  expect(clear.mock.calls).toEqual([[true]]);
  const check = openProgressStore(factory);
  expect(await check.readAnswers()).toEqual([]);
  expect(await check.readSlot('settings')).toEqual({ deckSize: 30, timer: '5s' });
  check.close();
  idb.close();

  // (b) IndexedDB unavailable: the in-memory store is cleared and its settings kept.
  const memory = createMemoryProgressStore();
  const unavailable = createAppStorage(openProgressStore(undefined), () => memory);
  expect((await unavailable.load()).kind).toBe('unavailable');
  await fill(memory);
  expect(await unavailable.resetProgress()).toEqual({ kind: 'unavailable', progress: EMPTY });
  expect(unavailable.current()).toBe(memory);
  expect(await memory.readSlot('settings')).toEqual({ deckSize: 30, timer: '5s' });

  // (c) A failed clear rejects with its error and stays on the primary store, which still holds everything.
  error.mockClear();
  const failFactory = new IDBFactory();
  const failing = openProgressStore(failFactory);
  await fill(failing);
  const failure = new DOMException('Injected', 'AbortError');
  const primary: ProgressStore = { ...failing, clearProgress: () => Promise.reject(failure) };
  const failStorage = createAppStorage(primary);
  await failStorage.load();
  await expect(failStorage.resetProgress()).rejects.toBe(failure);
  expect(error).toHaveBeenCalledWith('Progress could not be reset', failure);
  expect(failStorage.current()).toBe(primary);
  const after = await failStorage.load();
  expect(after.kind).toBe('loaded');
  if (after.kind !== 'loaded') return;
  expect(after.progress.answers).toHaveLength(2);
  expect(after.progress.decks).toHaveLength(1);
  expect(after.progress.highestRank).toBe('solid');
  failing.close();

  // (d) Superseded after the clear: resolves null with no ready() or read call.
  const inner = createMemoryProgressStore();
  const superseded: ProgressStore = {
    ...inner,
    superseded: () => true,
    ready: vi.fn(inner.ready),
    readAnswers: vi.fn(inner.readAnswers),
    readSlot: vi.fn(inner.readSlot),
    readEntries: vi.fn(inner.readEntries),
    readDecks: vi.fn(inner.readDecks),
    clearProgress: vi.fn(inner.clearProgress),
  };
  const supersededStorage = createAppStorage(superseded);
  await expect(supersededStorage.resetProgress()).resolves.toBeNull();
  expect(superseded.clearProgress).toHaveBeenCalledOnce();
  for (const read of [
    superseded.ready,
    superseded.readAnswers,
    superseded.readSlot,
    superseded.readEntries,
    superseded.readDecks,
  ]) {
    expect(read).not.toHaveBeenCalled();
  }
});
