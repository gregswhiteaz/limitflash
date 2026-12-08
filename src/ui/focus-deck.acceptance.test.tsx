// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { dealBasicCard } from '../core/deal/basic-deal';
import { buildAdvancedDeck, buildFocusDeck, type AdvancedDeckCard } from '../core/deck/deck';
import { deckRecordsFrom } from '../core/deck/deck-history';
import {
  startDeckRecord,
  unfinishedDeckOf,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import { resumableDeck } from '../core/deck/resume';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord } from '../core/record/answer-record';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { App } from './App';
import { FocusDrill } from './FocusDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';
import { StoredProgressProvider } from './stored-progress';

// TASK-7.12 AC#3, AC#4, AC#5, AC#7: Start plays a stored Focus deck with its filter, Another deck keeps the filter,
// an unfinished Focus deck resumes from Home, and the discard question comes before a Focus deck is dealt.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;
const S = 4242;
const LATE_2 = { group: 'late', level: 2 } as const;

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
});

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

const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return () => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  };
};

const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const seat = (el: HTMLElement) => el.querySelector('[data-part="your-seat"]')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const radioByLabel = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('label')]
    .find((l) => l.textContent === text)
    ?.querySelector('input[type="radio"]');
const answerButtons = (el: HTMLElement) => [
  ...el.querySelectorAll('[role="group"][aria-label="Your action"] button'),
];
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const resumeLink = (el: HTMLElement) => el.querySelector<HTMLAnchorElement>('.resume-deck a');
const resumeDetail = (el: HTMLElement) => {
  const id = resumeLink(el)?.getAttribute('aria-describedby');
  return id == null ? undefined : el.querySelector(`#${id}`)?.textContent;
};

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

/** 50 Correct level-1 Advanced answers (MP unopened, AA, raise): levels 1 and 2 unlocked. */
const levelTwo = Array.from({ length: 50 }, (_, i) =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: dealBasicCard(createRandom(i), 'AA').cards,
    spot: { seat: 'MP', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1000,
    answeredAt: 1000 + i,
    deckId: 'deck-0-0',
    lessonId: null,
  }),
);

/** A Focus drill over a memory store with levels 1 and 2 unlocked, started with Late + Level 2. */
async function startLateTwo(seeds: () => number) {
  const store = createMemoryProgressStore();
  const el = mount(
    <StoredProgressProvider store={store} answers={levelTwo} schedules={new Map()}>
      <FocusDrill seeds={seeds} />
    </StoredProgressProvider>,
  );
  await click(radioByLabel(el, 'Late'));
  await click(radioByLabel(el, 'Level 2'));
  await click(buttonByText(el, 'Start'));
  return { store, el };
}

it('starting a Late level 2 Focus deck stores a deck record with mode focus, the filter and status in progress', async () => {
  const { store, el } = await startLateTwo(() => 4242);
  const decks = await store.readDecks();
  const expected = {
    schemaVersion: 1,
    id: `deck-${String(T)}-4242`,
    mode: 'focus',
    filter: LATE_2,
    size: 20,
    startedAt: T,
    endedAt: null,
    status: 'in-progress',
  };
  expect(decks).toEqual([expected]);
  expect(deckRecordsFrom(decks)).toEqual([expected]);
  expect(['CO (Late)', 'BTN (Late)']).toContain(seat(el));
  expect(headings(el)).toEqual(['Focus drill']);
  expect(progress(el)).toBe('0 / 20');
});

it('Another deck on a Late level 2 Focus summary starts a new Late level 2 Focus deck', async () => {
  const { store, el } = await startLateTwo(seedsOf(11, 12));
  await click(answerButtons(el)[0]);
  expect(buttonByText(el, 'Continue')).toBeTruthy();
  await click(buttonByText(el, 'End deck'));
  expect(headings(el)).toEqual(['Deck complete']);
  await click(buttonByText(el, 'Another deck'));

  expect(headings(el)).toEqual(['Focus drill']);
  expect(progress(el)).toBe('0 / 20');
  expect(['CO (Late)', 'BTN (Late)']).toContain(seat(el));
  expect(el.querySelector('[data-part="action-line"]')?.textContent).toContain('limps');

  const decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks).toHaveLength(2);
  const byId = new Map(decks.map((d) => [d.id, d]));
  expect(byId.get(`deck-${String(T)}-11`)?.status).toBe('finished');
  expect(byId.get(`deck-${String(T)}-12`)?.status).toBe('in-progress');
  for (const deck of decks) {
    expect(deck.mode).toBe('focus');
    expect(deck.filter).toEqual(LATE_2);
  }
});

it('a Focus deck closed after 3 answers shows Resume deck with Focus and 17 cards left and resumes at card 4', async () => {
  const deck = buildFocusDeck(
    { size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S },
    { group: 'late', level: 'any' },
  );
  const routes: readonly RouteEntry[] = ROUTES.map((route) =>
    route.id === 'focus' ? { ...route, Screen: () => <FocusDrill seeds={seedsOf(S)} /> } : route,
  );
  const factory = new IDBFactory();
  const launch = async (hash: string): Promise<HTMLElement> => {
    history.replaceState(null, '', `/${hash}`);
    const el = mount(
      <StorageGate storage={createAppStorage(openProgressStore(factory))}>
        <App routes={routes} />
      </StorageGate>,
    );
    await settle();
    return el;
  };

  let el = await launch('');
  await click(linkByText(el, 'Focus drill'));
  await click(radioByLabel(el, 'Late'));
  await click(buttonByText(el, 'Start'));
  for (const card of deck.slice(0, 3)) {
    expect(shownCodes(el)).toEqual(card.cards.map(formatCard));
    const answer = chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand));
    await click(buttonByText(el, ANSWER_NAMES[answer.answer]));
    await click(buttonByText(el, 'Continue'));
  }
  expect(progress(el)).toBe('3 / 20');
  cleanup();

  el = await launch('');
  expect(resumeLink(el)?.textContent).toBe('Resume deck');
  expect(resumeDetail(el)).toBe('Focus · 17 cards left');
  await click(resumeLink(el));
  expect(headings(el)).toEqual(['Focus drill']);
  expect(progress(el)).toBe('3 / 20');
  expect(shownCodes(el)).toEqual((deck[3] as AdvancedDeckCard).cards.map(formatCard));
}, 30_000);

it('starting a Focus drill with an unfinished deck asks to discard it first, Yes starts the Focus deck and No keeps Resume deck', async () => {
  const record = startDeckRecord('advanced', 20, T, S);
  const cards = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: S,
  });
  const slot = unfinishedDeckOf(record, cards, 1);
  const unfinished = resumableDeck(structuredClone(slot), [structuredClone(record)]);
  expect(unfinished).not.toBeNull();

  const open = async () => {
    const store = createMemoryProgressStore();
    await store.putDeck(record);
    await store.writeSlot('unfinishedDeck', slot as unknown as StoredValue);
    history.replaceState(null, '', '/#/focus');
    const el = mount(
      <StoredProgressProvider
        store={store}
        answers={[]}
        schedules={new Map()}
        unfinished={unfinished}
      >
        <App />
      </StoredProgressProvider>,
    );
    await settle();
    await click(buttonByText(el, 'Start'));
    expect(headings(el)).toEqual(['Discard the unfinished deck?']);
    expect(el.querySelector('.discard-detail')?.textContent).toBe('Advanced · 19 cards left');
    expect(el.querySelector('[aria-label="Your action"]')).toBeNull();
    expect(await store.readDecks()).toEqual([record]);
    return { store, el };
  };

  let { store, el } = await open();
  await click(buttonByText(el, 'Yes, discard it'));
  let decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks.find((d) => d.id === record.id)).toEqual({
    ...record,
    status: 'discarded',
    endedAt: T,
  });
  const focus = decks.filter((d) => d.mode === 'focus');
  expect(focus).toHaveLength(1);
  expect(focus[0]?.status).toBe('in-progress');
  expect(headings(el)).toEqual(['Focus drill']);
  expect(answerButtons(el).length).toBeGreaterThan(0);
  expect(shownCodes(el)).toHaveLength(2);

  ({ store, el } = await open());
  await click(buttonByText(el, 'No, keep it'));
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(resumeLink(el)?.textContent).toBe('Resume deck');
  decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks).toEqual([record]);
  expect(((await store.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck).deckId).toBe(
    record.id,
  );
});
