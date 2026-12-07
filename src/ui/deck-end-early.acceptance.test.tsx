// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { buildAdvancedDeck, buildBasicDeck, type AdvancedDeckCard } from '../core/deck/deck';
import type { DeckRecord, UnfinishedDeck } from '../core/deck/deck-record';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { gradeBasic } from '../core/grade/grade';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, scheduleAnswer, type CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore, type StoredValue } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.7 AC#1–AC#4: "End deck" ends a deck at once with the summary of the cards answered so far.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;
const S = 4242;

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

const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const figure = (el: HTMLElement, term: string) =>
  [...el.querySelectorAll('dl.deck-summary dt')].find((dt) => dt.textContent === term)
    ?.nextElementSibling?.textContent;
const wrongHands = (el: HTMLElement) =>
  [...el.querySelectorAll('ul.wrong-cards [data-part="hand"]')].map((n) => n.textContent);
const h2Texts = (el: HTMLElement) => [...el.querySelectorAll('h2')].map((h) => h.textContent);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** The first tier whose Basic grade for `hand` is Wrong. */
const wrongTier = (hand: string): Tier =>
  TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') as Tier;
const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

/** The session state the provider holds, as last rendered. */
const session: {
  answers: readonly AnswerRecord[];
  schedules: ReadonlyMap<string, CardSchedule>;
} = { answers: [], schedules: new Map() };

function Probe(): null {
  const answers = useContext(StoredAnswersContext);
  const { schedules } = useContext(StoredProgressContext);
  useEffect(() => {
    session.answers = answers;
    session.schedules = schedules;
  });
  return null;
}

function inProvider(
  store: ProgressStore,
  child: ReactNode,
  schedules: ReadonlyMap<string, StoredValue> = new Map(),
): ReactNode {
  return (
    <StoredProgressProvider store={store} answers={[]} schedules={schedules}>
      <Probe />
      {child}
    </StoredProgressProvider>
  );
}

const basicDeckOf = (schedules: ReadonlyMap<string, CardSchedule> = new Map()) =>
  buildBasicDeck({ size: 20, schedules, now: T, seed: S });
const levelOneDeck = () =>
  buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S });

/** Answers the first `count` played Basic cards, card 4 (index 3) with its Wrong tier and the rest with their tier,
 *  continuing each; returns the retries the run then holds. */
async function playSixWithFourthWrong(
  el: HTMLElement,
  deck: ReturnType<typeof basicDeckOf>,
  count = 6,
): Promise<readonly DeckRetry<(typeof deck)[number]>[]> {
  let retries: readonly DeckRetry<(typeof deck)[number]>[] = [];
  for (let at = 0; at < count; at++) {
    const card = playedCards(deck, retries)[at] as (typeof deck)[number];
    expect(retries.some((r) => r.index === at)).toBe(false);
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const tier = at === 3 ? wrongTier(card.hand) : tierOf(card.hand);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    retries = addRetry(deck, retries, at, isWrong(gradeBasic(card.hand, tier)), S);
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  return retries;
}

it('End deck after 6 Basic answers with 1 Wrong shows 83.3% Correct 5 Wrong 1 at 6 / 20 and deals no further card', async () => {
  const store = createMemoryProgressStore();
  const seeds = vi.fn(seedsOf(S));
  const el = mount(inProvider(store, <BasicDrill seeds={seeds} />));
  await settle();
  const deck = basicDeckOf();
  const retries = await playSixWithFourthWrong(el, deck);
  expect(retries.map((r) => r.index)).toEqual([7]);
  expect(progress(el)).toBe('6 / 21');
  expect(shownCodes(el)).toEqual(codesOf(playedCards(deck, retries)[6] as (typeof deck)[number]));

  click(buttonByText(el, 'End deck'));
  await settle();

  expect(el.querySelector('ul[aria-label="Hole cards"]')).toBeNull();
  expect(el.querySelector('[role="group"]')).toBeNull();
  expect(buttonByText(el, 'End deck')).toBeUndefined();
  const h1 = el.querySelector('h1');
  expect(h1?.textContent).toBe('Deck complete');
  expect(document.activeElement).toBe(h1);
  expect(h1?.nextElementSibling?.textContent).toBe('6 / 20');
  const fourth = deck[3] as (typeof deck)[number];
  const fourthGrade = gradeBasic(fourth.hand, wrongTier(fourth.hand));
  expect(figure(el, 'Accuracy')).toBe('83.3% (0 Acceptable)');
  expect(figure(el, 'Correct')).toBe('5');
  expect(figure(el, 'Acceptable')).toBe('0');
  expect(figure(el, 'Wrong')).toBe('1');
  expect(figure(el, 'Major')).toBe(fourthGrade.major ? '1' : '0');
  expect(wrongHands(el)).toEqual([fourth.hand]);
  expect(h2Texts(el)).not.toContain('Retry cards');
  expect(seeds).toHaveBeenCalledOnce();
  const answers = await store.readAnswers();
  expect(answers).toHaveLength(6);
  expect(new Set(answers.map((a) => a.deckId))).toEqual(
    new Set([`deck-${String(T)}-${String(S)}`]),
  );
}, 30_000);

it('End deck on an Advanced feedback screen counts that answer and reads 6 / 20', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  const deck = levelOneDeck();
  for (const [i, card] of deck.slice(0, 6).entries()) {
    expect(shownCodes(el), `card ${String(i)}`).toEqual(codesOf(card));
    click(buttonByText(el, ANSWER_NAMES[chartAnswerOf(card)]));
    await settle();
    expect(el.querySelector('[role="status"]')).not.toBeNull();
    if (i < 5) {
      click(buttonByText(el, 'Continue'));
      await settle();
    }
  }
  expect(progress(el)).toBe('6 / 20');

  click(buttonByText(el, 'End deck'));
  await settle();

  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('6 / 20');
  expect(figure(el, 'Correct')).toBe('6');
  expect(figure(el, 'Accuracy')).toBe('100.0% (0 Acceptable)');
  expect(await store.readAnswers()).toHaveLength(6);
}, 30_000);

it('End deck with 0 answers shows a dash accuracy and all counts 0 and finishes the record', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  expect(progress(el)).toBe('0 / 20');

  click(buttonByText(el, 'End deck'));
  await settle();

  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('0 / 20');
  expect(figure(el, 'Accuracy')).toBe('— (0 Acceptable)');
  for (const term of ['Correct', 'Acceptable', 'Wrong', 'Major'])
    expect(figure(el, term)).toBe('0');
  expect(figure(el, 'Median answer time')).toBe('—');
  expect(h2Texts(el)).not.toContain('Wrong cards');
  expect(h2Texts(el)).not.toContain('Retry cards');
  const decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks).toHaveLength(1);
  expect(decks[0]).toMatchObject({ status: 'finished', endedAt: T });
  expect(await store.readAnswers()).toHaveLength(0);
  expect((await store.readEntries('schedules')).size).toBe(0);
});

it('a deck ended by End deck is stored finished with its end time', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(S)} />));
  await settle();
  await playSixWithFourthWrong(el, basicDeckOf());
  vi.mocked(Date.now).mockReturnValue(T + 5000);

  click(buttonByText(el, 'End deck'));
  await settle();

  const decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks).toHaveLength(1);
  expect(decks[0]).toMatchObject({
    id: `deck-${String(T)}-${String(S)}`,
    startedAt: T,
    status: 'finished',
    endedAt: T + 5000,
    size: 20,
  });
}, 30_000);

it('after End deck at card 7 only the 6 answered cards changed box or due time', async () => {
  const seeded: CardSchedule = { box: 2, dueAt: T - 1000, answeredAt: T - 1000 };
  const hands = ['AA', 'KQs', 'T9s', '72o', 'A5s', 'QJo', '88', 'K2o'];
  const keys = hands.map((hand) => cardKey(hand, null));
  const store = createMemoryProgressStore();
  for (const key of keys) await store.putEntry('schedules', key, { ...seeded });
  const schedules = new Map(keys.map((key) => [key, seeded]));
  const deck = basicDeckOf(schedules);
  expect(
    deck
      .slice(0, 8)
      .map((c) => cardKey(c.hand, null))
      .sort(),
  ).toEqual([...keys].sort());

  const el = mount(
    inProvider(
      store,
      <BasicDrill seeds={seedsOf(S)} />,
      schedules as unknown as ReadonlyMap<string, StoredValue>,
    ),
  );
  await settle();
  await playSixWithFourthWrong(el, deck);
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(heading(el)).toBe('Deck complete');

  const stored = await store.readEntries('schedules');
  expect([...stored.keys()].sort()).toEqual([...keys].sort());
  for (const [i, card] of deck.entries()) {
    const key = cardKey(card.hand, null);
    if (i < 6) {
      const tier = i === 3 ? wrongTier(card.hand) : tierOf(card.hand);
      expect(stored.get(key), `card ${String(i)}`).toEqual(
        scheduleAnswer(seeded, gradeBasic(card.hand, tier).grade, T),
      );
    } else if (i < 8) {
      expect(stored.get(key), `card ${String(i)}`).toEqual(seeded);
    } else {
      expect(stored.has(key), `card ${String(i)}`).toBe(false);
    }
  }
  expect(new Map(session.schedules)).toEqual(stored);
}, 30_000);

/** The app's routes with the drill seeds fixed. */
const routesWith = (seeds: () => number): readonly RouteEntry[] =>
  ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> } : route,
  );

async function launch(factory: IDBFactory, hash: string, seeds = seedsOf()): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App routes={routesWith(seeds)} />
    </StorageGate>,
  );
  await settle();
  return el;
}

it('after End deck Home offers no Resume deck in the session or after a relaunch', async () => {
  const factory = new IDBFactory();
  let el = await launch(factory, '#/basic', seedsOf(S));
  const deck = basicDeckOf();
  for (const card of deck.slice(0, 3)) {
    expect(shownCodes(el)).toEqual(codesOf(card));
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(progress(el)).toBe('3 / 20');

  click(linkByText(el, 'Home'));
  await settle();
  expect(heading(el)).toBe('LimitFlash');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');

  cleanup();
  el = await launch(factory, '');
  expect(heading(el)).toBe('LimitFlash');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');
  cleanup();
  const reader = openProgressStore(factory);
  const slot = (await reader.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck | undefined;
  const decks = (await reader.readDecks()) as unknown as DeckRecord[];
  reader.close();
  expect(slot?.position).toBe(3);
  expect(decks).toEqual([expect.objectContaining({ status: 'finished', endedAt: T })]);
});
