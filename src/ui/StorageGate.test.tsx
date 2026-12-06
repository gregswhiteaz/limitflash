// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { StrictMode, act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi, type MockInstance } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createAppStorage, type AppStorage } from '../storage/app-storage';
import { DB_NAME, openProgressStore, type ProgressStore } from '../storage/progress-store';
import { App } from './App';
import { StorageGate } from './StorageGate';

// TASK-2.7 (REQ-043.4, REQ-043.5, REQ-043.7): the launch gate over fake-indexeddb.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AT = 1765000000000;
const STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress', 'settings', 'meta'];
const UNREADABLE = "Your progress couldn't be loaded";
const NOTICE = "Progress won't be saved on this device";
const LOG_MESSAGES = [
  'Progress could not be loaded',
  'Settings could not be read; using defaults',
  'Progress could not be reset',
];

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

/** Runs `change` in one readwrite transaction over every store. */
const transact = (factory: IDBFactory, change: (t: IDBTransaction) => void): Promise<void> =>
  withDb(
    factory,
    (db) =>
      new Promise<void>((resolve, reject) => {
        const t = db.transaction(STORES, 'readwrite');
        change(t);
        t.oncomplete = () => resolve();
        t.onabort = () => reject(t.error);
      }),
  );

/** Creates the v1 database, then writes `answers` and `puts` ([store, key, value]) raw. */
async function seed(
  factory: IDBFactory,
  answers: readonly unknown[],
  puts: readonly [string, string, unknown][] = [],
): Promise<void> {
  const store = openProgressStore(factory);
  await store.ready();
  store.close();
  await transact(factory, (t) => {
    for (const answer of answers) t.objectStore('answers').add(answer);
    for (const [name, key, value] of puts) t.objectStore(name).put(value, key);
  });
}

/** Every object store's [key, value] pairs. */
const dump = (factory: IDBFactory): Promise<Record<string, [IDBValidKey, unknown][]>> =>
  withDb(factory, async (db) => {
    const t = db.transaction(STORES, 'readonly');
    const results = await Promise.all(
      STORES.map((name) =>
        Promise.all([
          request(t.objectStore(name).getAllKeys()),
          request(t.objectStore(name).getAll()),
        ]),
      ),
    );
    return Object.fromEntries(
      results.map(([keys, values], i) => [STORES[i], keys.map((k, j) => [k, values[j]])]),
    );
  });

let root: Root | undefined;
let container: HTMLElement | undefined;
const escaped: unknown[] = [];
const onError = (event: ErrorEvent) => escaped.push(event.error);
const onRejection = (event: PromiseRejectionEvent) => escaped.push(event.reason);
let consoleError: MockInstance<typeof console.error>;

beforeEach(() => {
  escaped.length = 0;
  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onRejection);
  consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
  window.removeEventListener('error', onError);
  window.removeEventListener('unhandledrejection', onRejection);
  vi.restoreAllMocks();
});

/** Lets fake-indexeddb and React finish their queued work. */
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
  act(() =>
    r.render(
      <StrictMode>
        <StorageGate storage={storage}>
          <App />
        </StorageGate>
      </StrictMode>,
    ),
  );
  await settle();
  return el;
}

async function click(el: HTMLElement, name: string): Promise<void> {
  const button = buttons(el).find((b) => b.textContent === name);
  expect(button, name).toBeDefined();
  act(() => button?.click());
  await settle();
}

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonNames = (el: HTMLElement) => buttons(el).map((b) => b.textContent);

function expectNoEscapedError(): void {
  expect(escaped).toStrictEqual([]);
  for (const [first] of consoleError.mock.calls) expect(LOG_MESSAGES).toContain(first);
}

function expectMessage(el: HTMLElement): void {
  expect(headings(el)).toStrictEqual([UNREADABLE]);
  expect(buttonNames(el)).toStrictEqual(['Retry', 'Reset']);
  expect(el.querySelector('nav[aria-label="Activities"]')).toBeNull();
}

function expectHome(el: HTMLElement): void {
  expect(headings(el)).toStrictEqual(['LimitFlash']);
  const nav = el.querySelector('nav[aria-label="Activities"]');
  expect([...(nav?.querySelectorAll('a') ?? [])].map((a) => a.textContent)).toContain(
    'Basic drill',
  );
  expect(el.textContent).not.toContain("couldn't be loaded");
}

async function unreadableDb(
  puts: readonly [string, string, unknown][] = [],
): Promise<{ factory: IDBFactory; badKey: IDBValidKey }> {
  const factory = new IDBFactory();
  await seed(factory, [...RECORDS, { bad: true }], puts);
  const keys = await withDb(factory, (db) =>
    request(db.transaction('answers', 'readonly').objectStore('answers').getAllKeys()),
  );
  return { factory, badKey: keys[3] as IDBValidKey };
}

it('unreadable progress shows the message with Retry and Reset and raises no error', async () => {
  const { factory } = await unreadableDb();
  const el = await render(createAppStorage(openProgressStore(factory)));

  expectMessage(el);
  expect(el.textContent).not.toContain('LimitFlash');
  expect(document.activeElement?.textContent).toBe(UNREADABLE);
  expectNoEscapedError();
  act(() => root?.unmount());
  container?.remove();

  // A read failure, not a validation failure.
  const good = new IDBFactory();
  await seed(good, RECORDS);
  const inner = openProgressStore(good);
  const wrapped: ProgressStore = {
    ...inner,
    readEntries: (store) =>
      store === 'schedules'
        ? Promise.reject(new DOMException('Injected', 'UnknownError'))
        : inner.readEntries(store),
  };
  const el2 = await render(createAppStorage(wrapped));
  expectMessage(el2);
  expectNoEscapedError();
});

it('Retry shows Home once the stored data can be read', async () => {
  const { factory, badKey } = await unreadableDb();
  const storage = createAppStorage(openProgressStore(factory));
  const el = await render(storage);
  expectMessage(el);

  await transact(factory, (t) => t.objectStore('answers').delete(badKey));
  await click(el, 'Retry');

  expectHome(el);
  const state = await storage.load();
  expect(state.kind).toBe('loaded');
  expect(state.kind === 'loaded' && state.progress.answers).toStrictEqual(RECORDS);
  expectNoEscapedError();
});

it('Retry on still-unreadable data shows the same message again', async () => {
  const { factory } = await unreadableDb([['settings', 'settings', { deckSize: 30, timer: '5s' }]]);
  const before = await dump(factory);
  const el = await render(createAppStorage(openProgressStore(factory)));
  expectMessage(el);

  for (let i = 0; i < 2; i++) {
    await click(el, 'Retry');
    expectMessage(el);
    expect(el.textContent).not.toContain('LimitFlash');
  }
  expect(await dump(factory)).toStrictEqual(before);
  expectNoEscapedError();
});

it('Reset asks for confirmation naming what will be deleted and Cancel deletes nothing', async () => {
  const { factory } = await unreadableDb([
    ['schedules', 'basic:AKs', { due: AT, step: 2 }],
    ['settings', 'settings', { deckSize: 30, timer: '5s' }],
  ]);
  const el = await render(createAppStorage(openProgressStore(factory)));
  expectMessage(el);
  const before = await dump(factory);

  await click(el, 'Reset');

  expect(headings(el)).toStrictEqual(['Reset progress?']);
  expect(document.activeElement?.textContent).toBe('Reset progress?');
  const text = (el.textContent ?? '').toLowerCase();
  for (const word of [
    'answers',
    'schedules',
    'levels',
    'ranks',
    'lesson ticks',
    'unfinished deck',
  ]) {
    expect(text, word).toContain(word);
  }
  expect(el.textContent).toContain('Your settings are kept.');
  expect(buttonNames(el)).toStrictEqual(['Cancel', 'Reset']);
  expect(await dump(factory)).toStrictEqual(before);

  await click(el, 'Cancel');

  expectMessage(el);
  expect(await dump(factory)).toStrictEqual(before);
  expectNoEscapedError();
});

it('confirmed Reset clears progress, keeps readable settings and shows Home', async () => {
  const { factory } = await unreadableDb([
    ['schedules', 'basic:AKs', { due: AT, step: 2 }],
    ['lessonTicks', 'lesson-1', true],
    ['progress', 'levels', [1, 2]],
    ['progress', 'unfinishedDeck', { id: 'deck-2', position: 4 }],
    ['settings', 'settings', { deckSize: 30, timer: '5s' }],
    ['meta', 'persistentStorage', { granted: true }],
  ]);
  const storage = createAppStorage(openProgressStore(factory));
  const el = await render(storage);
  expectMessage(el);

  await click(el, 'Reset');
  await click(el, 'Reset');

  expectHome(el);
  expect(await dump(factory)).toStrictEqual({
    answers: [],
    decks: [],
    schedules: [],
    lessonTicks: [],
    progress: [],
    settings: [['settings', { deckSize: 30, timer: '5s' }]],
    meta: [['persistentStorage', { granted: true }]],
  });
  const state = await storage.load();
  expect(state.kind).toBe('loaded');
  expect(state.kind === 'loaded' && state.progress.answers).toStrictEqual([]);
  expect(state.kind === 'loaded' && state.progress.settings).toStrictEqual({
    deckSize: 30,
    timer: '5s',
  });
  expectNoEscapedError();
});

it("unavailable IndexedDB shows the won't-be-saved notice and Home", async () => {
  const failure = new DOMException('Injected', 'UnknownError');
  const failingOpen = () => {
    const req = { error: failure } as unknown as IDBOpenDBRequest;
    queueMicrotask(() => req.onerror?.call(req, new Event('error')));
    return req;
  };
  const newer = new IDBFactory();
  await new Promise<void>((resolve, reject) => {
    const open = newer.open(DB_NAME, 2);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      open.result.close();
      resolve();
    };
  });
  const cases: [string, ProgressStore][] = [
    ['missing', openProgressStore(undefined)],
    ['open fails', openProgressStore({ open: failingOpen } as unknown as IDBFactory)],
    ['newer version', openProgressStore(newer)],
  ];

  for (const [name, store] of cases) {
    const el = await render(createAppStorage(store));

    const notice = el.querySelector('header.storage-notice');
    expect(notice?.textContent, name).toBe(NOTICE);
    expect(notice?.nextElementSibling?.id, name).toBe('app-root');
    expectHome(el);
    expect(buttonNames(el), name).toStrictEqual([]);
    expectNoEscapedError();
    act(() => root?.unmount());
    container?.remove();
  }
  expect(
    consoleError.mock.calls.some(
      ([, error]) => (error as Error | undefined)?.name === 'VersionError',
    ),
  ).toBe(true);
});

it('unreadable settings alone show Home with default settings and delete nothing', async () => {
  const factory = new IDBFactory();
  await seed(factory, RECORDS, [
    ['schedules', 'basic:AKs', { due: AT, step: 2 }],
    ['settings', 'settings', { deckSize: 'twenty' }],
  ]);
  const before = await dump(factory);
  const inner = openProgressStore(factory);
  const spied: ProgressStore = { ...inner, clearProgress: vi.fn(inner.clearProgress) };
  const storage = createAppStorage(spied);
  const el = await render(storage);

  expectHome(el);
  expect(el.textContent).not.toContain("won't be saved");
  expect(buttonNames(el)).toStrictEqual([]);
  const state = await storage.load();
  expect(state.kind).toBe('loaded');
  expect(state.kind === 'loaded' && state.progress.answers).toStrictEqual(RECORDS);
  expect(state.kind === 'loaded' && state.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });
  const after = await dump(factory);
  expect(after).toStrictEqual(before);
  expect(after.settings).toStrictEqual([['settings', { deckSize: 'twenty' }]]);
  expect(spied.clearProgress).not.toHaveBeenCalled();
  expectNoEscapedError();
  act(() => root?.unmount());
  container?.remove();

  // The same when the settings read rejects while every other read resolves.
  const rejecting: ProgressStore = {
    ...spied,
    readSlot: (slot) =>
      slot === 'settings'
        ? Promise.reject(new DOMException('Injected', 'UnknownError'))
        : inner.readSlot(slot),
  };
  const storage2 = createAppStorage(rejecting);
  const el2 = await render(storage2);
  expectHome(el2);
  expect(el2.textContent).not.toContain("won't be saved");
  const state2 = await storage2.load();
  expect(state2.kind === 'loaded' && state2.progress.settings).toStrictEqual({
    deckSize: 20,
    timer: 'off',
  });
  expect(state2.kind === 'loaded' && state2.progress.answers).toStrictEqual(RECORDS);
  expect(await dump(factory)).toStrictEqual(before);
  expect(spied.clearProgress).not.toHaveBeenCalled();
  expectNoEscapedError();
});
