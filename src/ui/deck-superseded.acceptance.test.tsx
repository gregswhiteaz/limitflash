// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { buildBasicDeck } from '../core/deck/deck';
import type { UnfinishedDeck } from '../core/deck/deck-record';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { DB_NAME, openProgressStore, type ProgressStore } from '../storage/progress-store';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';
import { StoredProgressProvider } from './stored-progress';
import { UpdateNoticeContext } from './UpdateNotice';

// TASK-7.17 AC#1–AC#2: a newer version that upgrades the database while a deck is running never leaves an unsaved
// answer shown as graded; the app asks for a reload and stored progress is kept.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;
const S = 4242;
const HEADING = 'LimitFlash was updated in another window';
const BODY = 'Reload to keep going. Your saved progress is kept.';

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(T);
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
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

const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return () => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  };
};

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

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

/** What a newer build does: opens the database at version 3 (its own upgrade adds nothing here). */
const upgradeElsewhere = (factory: IDBFactory): Promise<number> =>
  withDb(factory, async (db) => db.version, 3);

/** The stored answers and unfinished-deck slot, read raw at the database's current version. */
const stored = (factory: IDBFactory) =>
  withDb(factory, async (db) => {
    const t = db.transaction(['answers', 'progress'], 'readonly');
    const [answers, slot] = await Promise.all([
      request(t.objectStore('answers').getAll()),
      request(t.objectStore('progress').get('unfinishedDeck')),
    ]);
    return {
      version: db.version,
      answers: answers.length,
      slot: slot as UnfinishedDeck | undefined,
    };
  });

const basicDeck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });
const deckCard = (i: number) => {
  const card = basicDeck[i];
  if (card === undefined) throw new Error(`no card ${String(i)}`);
  return card;
};
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const progressText = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
/** The tier that grades `card` Correct. */
const tierFor = (card: { hand: Parameters<typeof tierOf>[0] }) => TIER_NAMES[tierOf(card.hand)];

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** Answers card 1 and continues to card 2 (`1 / 20`). */
async function answerFirst(el: HTMLElement): Promise<void> {
  expect(shownCodes(el)).toEqual(codesOf(deckCard(0)));
  click(buttonByText(el, tierFor(deckCard(0))));
  await settle();
  expect(status(el)).not.toBeNull();
  click(buttonByText(el, 'Continue'));
  await settle();
  expect(progressText(el)).toBe('1 / 20');
  expect(shownCodes(el)).toEqual(codesOf(deckCard(1)));
}

/** A Basic deck (seed S) in a StoredProgressProvider over a fresh fake-indexeddb store, no gate. */
async function mountDrill(): Promise<{
  factory: IDBFactory;
  store: ProgressStore;
  el: HTMLElement;
}> {
  const factory = new IDBFactory();
  const store = openProgressStore(factory);
  await store.ready();
  const el = mount(
    <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
      <BasicDrill seeds={seedsOf(S)} />
    </StoredProgressProvider>,
  );
  await settle();
  return { factory, store, el };
}

it('an answer after a newer version takes over the database is not shown as graded', async () => {
  const { factory, store, el } = await mountDrill();
  await answerFirst(el);

  expect(await upgradeElsewhere(factory)).toBe(3);
  await settle();
  expect(store.superseded()).toBe(true);

  click(buttonByText(el, tierFor(deckCard(1))));
  await settle();

  expect(status(el)).toBeNull();
  expect(buttonByText(el, 'Continue')).toBeUndefined();
  expect(progressText(el)).toBe('1 / 20');
  expect(shownCodes(el)).toEqual(codesOf(deckCard(1)));
  expect(console.error).toHaveBeenCalledWith('Answer could not be saved', expect.anything());
  expect((await stored(factory)).answers).toBe(1);
});

it('a newer version taking over the database replaces the app with a reload notice and keeps stored progress', async () => {
  const factory = new IDBFactory();
  const reload = vi.fn();
  const seeds = seedsOf(S);
  const routes: readonly RouteEntry[] = ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> } : route,
  );
  history.replaceState(null, '', '/#/basic');
  const el = mount(
    <UpdateNoticeContext.Provider value={{ available: false, reload }}>
      <StorageGate storage={createAppStorage(openProgressStore(factory))}>
        <App routes={routes} />
      </StorageGate>
    </UpdateNoticeContext.Provider>,
  );
  await settle();
  await answerFirst(el);

  await act(async () => {
    await upgradeElsewhere(factory);
  });
  await settle();

  const headings = [...el.querySelectorAll('h1')];
  expect(headings.map((h) => h.textContent)).toEqual([HEADING]);
  expect(document.activeElement).toBe(headings[0]);
  expect([...el.querySelectorAll('p')].map((p) => p.textContent)).toEqual([BODY]);
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Reload']);
  expect(el.querySelector('.tier-answers')).toBeNull();
  expect(el.querySelector('.deck-progress')).toBeNull();
  expect(shownCodes(el)).toEqual([]);

  const after = await stored(factory);
  expect(after.answers).toBe(1);
  expect(after.slot?.position).toBe(1);
  expect(after.slot?.cards).toHaveLength(20);

  click(buttonByText(el, 'Reload'));
  expect(reload).toHaveBeenCalledTimes(1);
});

it('an answer already being saved when a newer version arrives is stored', async () => {
  const { factory, store, el } = await mountDrill();
  const events: string[] = [];
  store.onSuperseded(() => events.push('superseded'));
  const addAnswer = store.addAnswer;
  vi.spyOn(store, 'addAnswer').mockImplementation(async (...args) => {
    const saving = addAnswer(...args);
    // The answer's transaction is open before the newer version asks to upgrade.
    const upgraded = upgradeElsewhere(factory);
    await saving;
    events.push('answer stored');
    await upgraded;
  });

  click(buttonByText(el, tierFor(deckCard(0))));
  await settle();

  expect(events).toEqual(['superseded', 'answer stored']);
  const after = await stored(factory);
  expect(after.version).toBe(3);
  expect(after.answers).toBe(1);
});
