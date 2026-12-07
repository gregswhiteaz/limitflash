// @vitest-environment happy-dom
import { IDBDatabase, IDBFactory } from 'fake-indexeddb';
import { StrictMode, act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { startDeckRecord, type DeckRecord } from '../core/deck/deck-record';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { App } from '../ui/App';
import { StorageGate } from '../ui/StorageGate';
import { createAppStorage, loadProgress, type AppStorage } from './app-storage';
import { createMemoryProgressStore } from './memory-store';
import { DB_NAME, openProgressStore, type ProgressStore } from './progress-store';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AT = 1765000000000;
const STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress', 'settings', 'meta'];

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

/** Every object store's entry count. */
const counts = (factory: IDBFactory): Promise<Record<string, number>> =>
  withDb(factory, async (db) => {
    const t = db.transaction(STORES, 'readonly');
    const all = await Promise.all(STORES.map((name) => request(t.objectStore(name).count())));
    return Object.fromEntries(all.map((n, i) => [STORES[i], n]));
  });

/** Writes one value into every store through `store`, plus a deck record and the persist record raw. */
async function fill(store: ProgressStore): Promise<void> {
  await store.addAnswer(record(0));
  await store.putEntry('schedules', 'basic:AKs', 1);
  await store.putEntry('lessonTicks', 'lesson-1', true);
  await store.writeSlot('levels', [1]);
  await store.writeSlot('highestRank', 'Solid');
  await store.writeSlot('unfinishedDeck', { id: 'd' });
  await store.writeSlot('settings', { deckSize: 30, timer: '5s' });
  await store.writePersistentStorage(true);
}

let root: Root | undefined;
let container: HTMLElement | undefined;

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  vi.restoreAllMocks();
});

async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

async function render(storage: AppStorage): Promise<HTMLElement> {
  history.replaceState(null, '', '/');
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  // This file is .ts (spec §10), so no JSX.
  act(() =>
    r.render(
      createElement(
        StrictMode,
        null,
        createElement(StorageGate, { storage, children: createElement(App) }),
      ),
    ),
  );
  await settle();
  return el;
}

const button = (el: HTMLElement, name: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === name) as HTMLButtonElement;

/** A store whose answers hold one invalid value, with clearProgress spied. */
async function unreadableStore(): Promise<{ factory: IDBFactory; store: ProgressStore }> {
  const factory = new IDBFactory();
  const inner = openProgressStore(factory);
  await inner.addAnswer({ bad: true } as unknown as AnswerRecord);
  return { factory, store: { ...inner, clearProgress: vi.fn(inner.clearProgress) } };
}

it('ready, clearProgress and the memory store behave like the IndexedDB store', async () => {
  // (a) ready
  await expect(openProgressStore(new IDBFactory()).ready()).resolves.toBeUndefined();
  await expect(openProgressStore(undefined).ready()).rejects.toThrow('IndexedDB is unavailable');
  const failure = new DOMException('Injected', 'UnknownError');
  const open = () => {
    const req = { error: failure } as unknown as IDBOpenDBRequest;
    queueMicrotask(() => req.onerror?.call(req, new Event('error')));
    return req;
  };
  await expect(openProgressStore({ open } as unknown as IDBFactory).ready()).rejects.toBe(failure);

  // (b) clearProgress over IndexedDB, in one readwrite transaction
  const factory = new IDBFactory();
  const store = openProgressStore(factory);
  await fill(store);
  await withDb(factory, (db) =>
    request(db.transaction('decks', 'readwrite').objectStore('decks').put({ id: 'd1' })),
  );
  expect(await counts(factory)).toStrictEqual({
    answers: 1,
    decks: 1,
    schedules: 1,
    lessonTicks: 1,
    progress: 3,
    settings: 1,
    meta: 1,
  });
  const transaction = vi.spyOn(IDBDatabase.prototype, 'transaction');
  await store.clearProgress(true);
  expect(transaction).toHaveBeenCalledOnce();
  expect(transaction.mock.calls[0]?.slice(0, 2)).toStrictEqual([
    ['answers', 'decks', 'schedules', 'lessonTicks', 'progress'],
    'readwrite',
  ]);
  transaction.mockRestore();
  expect(await counts(factory)).toStrictEqual({
    answers: 0,
    decks: 0,
    schedules: 0,
    lessonTicks: 0,
    progress: 0,
    settings: 1,
    meta: 1,
  });
  expect(await store.readSlot('settings')).toStrictEqual({ deckSize: 30, timer: '5s' });
  await fill(store);
  await store.clearProgress(false);
  expect(await counts(factory)).toStrictEqual({
    answers: 0,
    decks: 0,
    schedules: 0,
    lessonTicks: 0,
    progress: 0,
    settings: 0,
    meta: 1,
  });
  expect(await store.readPersistentStorage()).toBe(true);

  // (c) the memory store round-trips every method
  const memory = createMemoryProgressStore();
  await expect(memory.ready()).resolves.toBeUndefined();
  expect(await memory.readAnswers()).toStrictEqual([]);
  expect(await memory.readEntries('schedules')).toStrictEqual(new Map());
  expect(await memory.readSlot('levels')).toBeUndefined();
  expect(await memory.readPersistentStorage()).toBeNull();
  const records = [record(0), record(1), record(2)];
  for (const r of records) await memory.addAnswer(r);
  expect(await memory.readAnswers()).toStrictEqual(records);
  for (const key of ['lesson-3', 'lesson-1', 'lesson-2'])
    await memory.putEntry('lessonTicks', key, key);
  await memory.putEntry('lessonTicks', 'lesson-2', 2);
  expect(await memory.readEntries('lessonTicks')).toStrictEqual(
    new Map<string, unknown>([
      ['lesson-1', 'lesson-1'],
      ['lesson-2', 2],
      ['lesson-3', 'lesson-3'],
    ]),
  );
  expect(await memory.readEntries('schedules')).toStrictEqual(new Map());
  const deck = { id: 'd', cards: [1, 2] };
  await memory.writeSlot('unfinishedDeck', deck);
  deck.cards.push(3);
  expect(await memory.readSlot('unfinishedDeck')).toStrictEqual({ id: 'd', cards: [1, 2] });
  await memory.writeSlot('settings', { deckSize: 10, timer: 'off' });
  await memory.writeSlot('levels', [4]);
  await memory.writePersistentStorage(false);
  expect(await memory.readPersistentStorage()).toBe(false);
  memory.close();
  expect(await memory.readSlot('levels')).toStrictEqual([4]);

  await memory.clearProgress(true);
  expect(await memory.readAnswers()).toStrictEqual([]);
  expect(await memory.readEntries('lessonTicks')).toStrictEqual(new Map());
  expect(await memory.readSlot('levels')).toBeUndefined();
  expect(await memory.readSlot('unfinishedDeck')).toBeUndefined();
  expect(await memory.readSlot('settings')).toStrictEqual({ deckSize: 10, timer: 'off' });
  expect(await memory.readPersistentStorage()).toBe(false);
  await memory.clearProgress(false);
  expect(await memory.readSlot('settings')).toBeUndefined();
  expect(await memory.readPersistentStorage()).toBe(false);

  // An empty memory store loads with the defaults.
  const loaded = await loadProgress(createMemoryProgressStore());
  expect(loaded.kind === 'loaded' && loaded.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });
});

it('confirmReset refuses without an unreadable load and the gate clears only once on confirm', async () => {
  const refused = new Error('Reset needs an unreadable load first');
  const loadedInner = openProgressStore(new IDBFactory());
  const loadedStore = { ...loadedInner, clearProgress: vi.fn(loadedInner.clearProgress) };
  const fresh = createAppStorage(loadedStore);
  await expect(fresh.confirmReset()).rejects.toThrow(refused);
  expect((await fresh.load()).kind).toBe('loaded');
  await expect(fresh.confirmReset()).rejects.toThrow(refused);
  expect(loadedStore.clearProgress).not.toHaveBeenCalled();

  const missing = { ...openProgressStore(undefined), clearProgress: vi.fn(async () => undefined) };
  const unavailable = createAppStorage(missing);
  expect((await unavailable.load()).kind).toBe('unavailable');
  await expect(unavailable.confirmReset()).rejects.toThrow(refused);
  expect(missing.clearProgress).not.toHaveBeenCalled();

  // In the gate: Reset alone never clears; a double click on confirm clears once.
  const { factory, store } = await unreadableStore();
  let releaseClear: () => void = () => undefined;
  const clear = store.clearProgress;
  store.clearProgress = vi.fn(async (keep: boolean) => {
    await new Promise<void>((resolve) => {
      releaseClear = resolve;
    });
    await clear(keep);
  });
  const el = await render(createAppStorage(store));
  act(() => button(el, 'Reset').click());
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Reset progress?');
  expect(store.clearProgress).not.toHaveBeenCalled();
  expect(await counts(factory)).toMatchObject({ answers: 1 });

  const confirm = button(el, 'Reset');
  act(() => confirm.click());
  act(() => confirm.click());
  await settle();
  expect(button(el, 'Reset').disabled).toBe(true);
  expect(button(el, 'Cancel').disabled).toBe(true);
  act(() => button(el, 'Reset').click());
  expect(store.clearProgress).toHaveBeenCalledOnce();
  releaseClear();
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('LimitFlash');
  expect(store.clearProgress).toHaveBeenCalledOnce();
  expect(await counts(factory)).toMatchObject({ answers: 0 });
});

it('a failed Reset clear switches to the in-memory store and shows the notice', async () => {
  const { store } = await unreadableStore();
  store.clearProgress = vi.fn(() =>
    Promise.reject(new DOMException('Injected', 'QuotaExceededError')),
  );
  const storage = createAppStorage(store);
  const errors: unknown[] = [];
  const onError = (event: ErrorEvent | PromiseRejectionEvent) =>
    errors.push('reason' in event ? event.reason : event.error);
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onError);
  try {
    const el = await render(storage);
    expect(storage.current()).toBe(store);
    act(() => button(el, 'Reset').click());
    await settle();
    act(() => button(el, 'Reset').click());
    await settle();

    expect(el.querySelector('header.storage-notice')?.textContent).toBe(
      "Progress won't be saved on this device",
    );
    expect(el.querySelector('h1')?.textContent).toBe('LimitFlash');
    expect(storage.current()).not.toBe(store);
    await storage.current().addAnswer(record(0));
    expect(await storage.current().readAnswers()).toStrictEqual([record(0)]);
    expect((await storage.load()).kind).toBe('unavailable');
    expect(errors).toStrictEqual([]);
  } finally {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onError);
  }
});

// TASK-7.6 SPEC-09 (A-2).
it('the launch load includes the stored deck records', async () => {
  const store = openProgressStore(new IDBFactory());
  const a = startDeckRecord('basic', 20, AT, 1);
  const b = { ...startDeckRecord('advanced', 10, AT, 2), status: 'finished', endedAt: AT + 1 };
  await store.putDeck(a);
  await store.putDeck(b as DeckRecord);
  const loaded = await loadProgress(store);
  expect(loaded.kind).toBe('loaded');
  const decks = loaded.kind === 'loaded' ? loaded.progress.decks : [];
  expect(decks).toEqual(await store.readDecks());
  expect(decks).toEqual([a, b]);

  const failure = new Error('decks unreadable');
  const rejecting: ProgressStore = { ...store, readDecks: () => Promise.reject(failure) };
  expect(await loadProgress(rejecting)).toEqual({ kind: 'unreadable', settingsReadable: true });
  expect(console.error).toHaveBeenCalledWith('Progress could not be loaded', failure);

  const memory = await loadProgress(createMemoryProgressStore());
  expect(memory.kind === 'loaded' ? memory.progress.decks : undefined).toEqual([]);
  const fallback = await createAppStorage(openProgressStore(undefined)).load();
  expect(fallback.kind === 'unavailable' ? fallback.progress.decks : undefined).toEqual([]);
});
