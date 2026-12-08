// @vitest-environment happy-dom
import { IDBDatabase, IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { chartAnswer } from '../core/answer/answer';
import { makeCard } from '../core/cards/cards';
import type { Seat, Situation } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { buildBasicDeck } from '../core/deck/deck';
import { startDeckRecord, unfinishedDeckOf } from '../core/deck/deck-record';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { cardKey } from '../core/schedule/schedule';
import { tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { DB_NAME, openProgressStore, type ProgressStore } from '../storage/progress-store';
import { App } from './App';
import { StorageGate } from './StorageGate';

// TASK-9.12 AC#1–AC#6: Reset progress from Settings.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AT = 1765000000000;
const STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress', 'settings', 'meta'];
const PROGRESS_STORES = ['answers', 'decks', 'schedules', 'lessonTicks', 'progress'];

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  history.replaceState(null, '', '/');
});

function mount(node: ReactNode): HTMLElement {
  cleanup();
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(node));
  return el;
}

/** Lets the store and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A launch of StorageGate + App over `store` at `hash`. */
async function launch(store: ProgressStore, hash: string): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(store)}>
      <App />
    </StorageGate>,
  );
  await settle();
  return el;
}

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

/** Every store's raw [keys, values]. */
const contents = (factory: IDBFactory): Promise<Record<string, [unknown[], unknown[]]>> =>
  withDb(factory, async (db) => {
    const t = db.transaction(STORES, 'readonly');
    const all = await Promise.all(
      STORES.map(async (name): Promise<[unknown[], unknown[]]> => [
        await request(t.objectStore(name).getAllKeys()),
        await request(t.objectStore(name).getAll()),
      ]),
    );
    return Object.fromEntries(all.map((entry, i) => [STORES[i], entry]));
  });

const counts = async (factory: IDBFactory): Promise<Record<string, number>> =>
  Object.fromEntries(
    Object.entries(await contents(factory)).map(([name, [keys]]) => [name, keys.length]),
  );

let clock = 0;

/** A Correct answer: Advanced AA in seat/situation, or Basic AA when `spot` is omitted. */
function correct(spot?: { seat: Seat; situation: Situation }): AnswerRecord {
  const answer = spot ? chartAnswer(spot, readCell(spot.seat, spot.situation, 'AA')).answer : null;
  return buildAnswerRecord({
    mode: spot ? 'advanced' : 'basic',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: spot ?? null,
    answer: answer ?? tierOf('AA'),
    answerMs: 1000,
    answeredAt: AT + clock++,
    deckId: 'deck-1',
    lessonId: null,
  });
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

/** The AC#3 history: 300 answers (levels 1 to 4 unlocked), 12 deck records (one unfinished, its slot set),
 *  5 schedules, levels [1,2,3,4], best rank Solid, 3 lesson ticks, settings { 30, 5 s } and meta { granted: false }. */
async function seededFactory(): Promise<IDBFactory> {
  const factory = new IDBFactory();
  const store = openProgressStore(factory);
  await store.ready();
  store.close();
  const answers = [
    ...times(50, () => correct({ seat: 'UTG', situation: 'unopened' })),
    ...times(50, () => correct({ seat: 'CO', situation: 'limpers' })),
    ...times(50, () => correct({ seat: 'UTG', situation: 'raise' })),
    ...times(150, () => correct()),
  ];
  const unfinished = startDeckRecord('basic', 20, AT, 99);
  const basicDeck = buildBasicDeck({ size: 20, schedules: new Map(), now: AT, seed: 99 });
  const decks = [
    ...times(11, (): unknown => undefined).map((_, i) => ({
      ...startDeckRecord('basic', 20, AT + i, i),
      status: 'finished',
      endedAt: AT + i,
    })),
    unfinished,
  ];
  await withDb(factory, (db) => {
    const t = db.transaction(STORES, 'readwrite');
    for (const answer of answers) t.objectStore('answers').add(answer);
    for (const deck of decks) t.objectStore('decks').put(deck);
    for (const hand of ['AA', 'KK', 'QQ', 'JJ', 'TT'] as const) {
      t.objectStore('schedules').put({ box: 1, dueAt: AT, answeredAt: AT }, cardKey(hand, null));
    }
    for (const lessonId of ['lesson-1', 'lesson-2', 'lesson-3']) {
      t.objectStore('lessonTicks').put({ lessonId, completedAt: AT }, lessonId);
    }
    t.objectStore('progress').put([1, 2, 3, 4], 'levels');
    t.objectStore('progress').put('solid', 'highestRank');
    t.objectStore('progress').put(unfinishedDeckOf(unfinished, basicDeck, 5), 'unfinishedDeck');
    t.objectStore('settings').put({ deckSize: 30, timer: '5s' }, 'settings');
    t.objectStore('meta').put({ granted: false }, 'persistentStorage');
    return new Promise<void>((resolve, reject) => {
      t.oncomplete = () => resolve();
      t.onabort = () => reject(t.error);
    });
  });
  return factory;
}

/** The store over `factory`, with clearProgress spied. */
function spiedStore(factory: IDBFactory): ProgressStore & {
  clearProgress: ReturnType<typeof vi.fn<ProgressStore['clearProgress']>>;
} {
  const store = openProgressStore(factory);
  return { ...store, clearProgress: vi.fn(store.clearProgress) };
}

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttonTexts = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) => {
  const button = [...el.querySelectorAll('button')].find((b) => b.textContent === text);
  if (!button) throw new Error(`No button "${text}"`);
  return button;
};
const linkByText = (el: HTMLElement, text: string) => {
  const link = [...el.querySelectorAll('a')].find((a) => a.textContent === text);
  if (!link) throw new Error(`No link "${text}"`);
  return link;
};
const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-part="${name}"]`)?.textContent;
const learnDescription = (el: HTMLElement) => {
  const id = linkByText(el, 'Learn').getAttribute('aria-describedby');
  return id === null ? null : document.getElementById(id)?.textContent;
};

async function click(target: HTMLElement): Promise<void> {
  act(() => target.click());
  await settle();
}

/** Opens Settings, picks Reset progress, then Reset. */
async function confirmReset(el: HTMLElement): Promise<void> {
  await click(buttonByText(el, 'Reset progress'));
  await click(buttonByText(el, 'Reset'));
}

it('Reset progress asks for confirmation naming what will be deleted', async () => {
  const factory = await seededFactory();
  const before = await counts(factory);
  const store = spiedStore(factory);
  const el = await launch(store, '#/settings');
  expect(headings(el)).toEqual(['Settings']);
  await click(buttonByText(el, 'Reset progress'));
  expect(headings(el)).toEqual(['Reset progress?']);
  expect(document.activeElement).toBe(el.querySelector('h1'));
  const text = el.querySelector('#app-root')?.textContent;
  expect(text).toContain(
    'This deletes your answers, schedules, levels, ranks, lesson ticks, deck history and any unfinished deck on this device.',
  );
  expect(text).toContain('Your settings are kept.');
  expect(buttonTexts(el)).toEqual(['Cancel', 'Reset']);
  expect(store.clearProgress).not.toHaveBeenCalled();
  expect(await counts(factory)).toEqual(before);
}, 30_000);

it('Cancel keeps every stored answer, deck, schedule, level, best rank, tick and unfinished deck', async () => {
  const factory = await seededFactory();
  const before = await contents(factory);
  const store = spiedStore(factory);
  const el = await launch(store, '#/settings');
  await click(buttonByText(el, 'Reset progress'));
  await click(buttonByText(el, 'Cancel'));
  expect(headings(el)).toEqual(['Settings']);
  expect(document.activeElement).toBe(buttonByText(el, 'Reset progress'));
  expect(store.clearProgress).not.toHaveBeenCalled();
  expect(await contents(factory)).toEqual(before);
}, 30_000);

it('confirmed reset leaves no answer, deck, schedule, best rank, tick or unfinished deck', async () => {
  const factory = await seededFactory();
  expect(await counts(factory)).toEqual({
    answers: 300,
    decks: 12,
    schedules: 5,
    lessonTicks: 3,
    progress: 3,
    settings: 1,
    meta: 1,
  });
  const el = await launch(openProgressStore(factory), '#/settings');
  const transaction = vi.spyOn(IDBDatabase.prototype, 'transaction');
  await confirmReset(el);
  const writes = transaction.mock.calls.filter((call) => call[1] === 'readwrite');
  transaction.mockRestore();
  expect(writes.map((call) => call.slice(0, 2))).toEqual([[PROGRESS_STORES, 'readwrite']]);
  expect(await counts(factory)).toEqual({
    answers: 0,
    decks: 0,
    schedules: 0,
    lessonTicks: 0,
    progress: 0,
    settings: 1,
    meta: 1,
  });
  const after = await contents(factory);
  expect(after.settings).toEqual([['settings'], [{ deckSize: 30, timer: '5s' }]]);
  expect(after.meta).toEqual([['persistentStorage'], [{ granted: false }]]);
}, 30_000);

it('after reset Home shows Novice, no Resume deck and Learn Start here', async () => {
  const factory = await seededFactory();
  const el = await launch(openProgressStore(factory), '');
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(part(el, 'best-rank')).toBe('Solid');
  expect(el.textContent).toContain('Resume deck');
  expect(learnDescription(el)).toBeNull();

  await click(linkByText(el, 'Settings'));
  await confirmReset(el);
  expect(location.hash).toBe('#/');
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(part(el, 'rank')).toBe('Novice');
  expect(part(el, 'best-rank')).toBe('Novice');
  expect(el.textContent).not.toContain('Resume deck');
  expect(learnDescription(el)).toBe('Start here');
}, 30_000);

it('after reset only level 1 is unlocked and Progress shows 0 answered, 0 finished, best Novice', async () => {
  const factory = await seededFactory();
  const el = await launch(openProgressStore(factory), '#/progress');
  const unlocked = () =>
    [...el.querySelectorAll('li[data-level]')]
      .filter((li) => li.getAttribute('data-unlocked') === 'true')
      .map((li) => li.getAttribute('data-level'));
  expect(unlocked()).toEqual(['1', '2', '3', '4']);

  await click(linkByText(el, 'Back to Home'));
  await click(linkByText(el, 'Settings'));
  await confirmReset(el);
  await click(linkByText(el, 'Progress'));
  expect(headings(el)).toEqual(['Progress']);
  expect(part(el, 'cards-answered')).toBe('0');
  expect(part(el, 'decks-finished')).toBe('0');
  expect(part(el, 'best-rank')).toBe('Novice');
  expect(unlocked()).toEqual(['1']);

  await click(linkByText(el, 'Back to Home'));
  await click(linkByText(el, 'Focus drill'));
  expect(headings(el)).toEqual(['Focus drill']);
  const levels = [...el.querySelectorAll<HTMLInputElement>('input[name="focus-level"]')];
  expect(levels.filter((r) => !r.disabled).map((r) => r.value)).toEqual(['any', '1']);
  for (const radio of levels.filter((r) => ['2', '3', '4', '5'].includes(r.value))) {
    expect(radio.disabled).toBe(true);
    expect(radio.getAttribute('aria-describedby')).toBe('focus-locked-note');
  }
  expect(document.getElementById('focus-locked-note')?.textContent).toBe(
    'Locked levels unlock in order at 90% accuracy.',
  );
}, 30_000);

it('reset keeps deck size 30 and timer 5 s and the next deck has 30 cards', async () => {
  const factory = new IDBFactory();
  const el = await launch(openProgressStore(factory), '#/settings');
  for (const selector of [
    'input[name="deck-size"][value="30"]',
    'input[name="answer-timer"][value="5s"]',
  ]) {
    const radio = el.querySelector<HTMLInputElement>(selector);
    if (!radio) throw new Error(`No radio ${selector}`);
    await click(radio);
  }
  await confirmReset(el);
  expect(headings(el)).toEqual(['LimitFlash']);
  const stored = await contents(factory);
  expect(stored.settings).toEqual([['settings'], [{ deckSize: 30, timer: '5s' }]]);

  await click(linkByText(el, 'Settings'));
  const checked = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]:checked')];
  expect(checked.map((r) => r.closest('label')?.textContent)).toEqual(['30 cards', '5 s']);

  await click(linkByText(el, 'Back to Home'));
  await click(linkByText(el, 'Basic drill'));
  expect(el.querySelector('.deck-progress')?.firstChild?.textContent).toBe('0 / 30');
  expect(el.querySelector('.deck-progress [role="timer"]')?.textContent).toBe('5 s left');
}, 30_000);

it('a failed reset keeps everything and says so, and a double tap clears once', async () => {
  // (a) clearProgress rejects.
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const factory = await seededFactory();
  const before = await contents(factory);
  const store = openProgressStore(factory);
  const failure = new DOMException('Injected', 'AbortError');
  const failing = { ...store, clearProgress: vi.fn(() => Promise.reject(failure)) };
  let el = await launch(failing, '#/settings');
  await confirmReset(el);
  expect(failing.clearProgress).toHaveBeenCalledOnce();
  expect(error).toHaveBeenCalledWith('Progress could not be reset', failure);
  expect(headings(el)).toEqual(['Reset progress?']);
  expect(el.querySelector('[role="alert"]')?.textContent).toBe(
    "Progress couldn't be reset. Nothing was deleted.",
  );
  expect(buttonTexts(el)).toEqual(['Cancel', 'Reset']);
  expect([...el.querySelectorAll('button')].every((b) => !b.disabled)).toBe(true);
  expect(document.activeElement).toBe(buttonByText(el, 'Reset'));
  expect(await contents(factory)).toEqual(before);
  await click(linkByText(el, 'Back to Home'));
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(part(el, 'best-rank')).toBe('Solid');

  // (b) Two clicks in the same tick.
  const spied = spiedStore(await seededFactory());
  el = await launch(spied, '#/settings');
  await click(buttonByText(el, 'Reset progress'));
  const reset = buttonByText(el, 'Reset');
  act(() => {
    reset.click();
    reset.click();
  });
  await settle();
  expect(spied.clearProgress).toHaveBeenCalledOnce();
  expect(headings(el)).toEqual(['LimitFlash']);
}, 30_000);
