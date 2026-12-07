// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { HAND_CLASSES } from '../core/chart/hand-class';
import { dealableSpots } from '../core/deal/level-deal';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { deckId, type DeckRecord, type UnfinishedDeck } from '../core/deck/deck-record';
import { addRetry, playedCards } from '../core/deck/retry';
import { gradeAdvanced } from '../core/grade/grade';
import { cardKey, type CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

// TASK-7.13 AC#1–AC#4: a new deck takes its size from Settings; a deck in progress or resumed keeps its size.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;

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
/** The text of the element right after the h1. */
const underHeading = (el: HTMLElement) => el.querySelector('h1')?.nextElementSibling?.textContent;
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const answerButton = (el: HTMLElement, answer: Answer) =>
  [...el.querySelectorAll('[role="group"][aria-label="Your action"] button')].find(
    (b) => b.textContent === ANSWER_NAMES[answer],
  );
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** A keyboard-style click (detail 0), which the summary's tap guard always lets through. */
function keyClick(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => {
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
  });
}

async function seedSettings(factory: IDBFactory, value: StoredValue): Promise<void> {
  const store = openProgressStore(factory);
  await store.writeSlot('settings', value);
  store.close();
}

async function readStored(factory: IDBFactory) {
  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  const decks = (await reader.readDecks()) as unknown as DeckRecord[];
  const slot = (await reader.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck | undefined;
  reader.close();
  return { answers, decks, slot };
}

const inGate = (factory: IDBFactory, drill: ReactNode) => (
  <StorageGate storage={createAppStorage(openProgressStore(factory))}>{drill}</StorageGate>
);

it('with deck size 10 a Basic drill deals 10 cards, reads 0 / 10 and stores size 10', async () => {
  const S = 31;
  const factory = new IDBFactory();
  await seedSettings(factory, { deckSize: 10, timer: 'off' });
  const el = mount(inGate(factory, <BasicDrill seeds={seedsOf(S)} />));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(underHeading(el)).toBe('0 / 10');
  let stored = await readStored(factory);
  expect(stored.decks).toHaveLength(1);
  expect(stored.decks[0]?.size).toBe(10);
  expect(stored.slot?.cards).toHaveLength(10);

  const deck = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
  const shown: (string | null)[][] = [];
  while (shownCodes(el).length > 0) {
    shown.push(shownCodes(el));
    const card = deck[shown.length - 1] as BasicDeckCard;
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(shown).toEqual(deck.map(codesOf));
  expect(shown).toHaveLength(10);
  expect(heading(el)).toBe('Deck complete');
  expect(underHeading(el)).toBe('10 / 10');
  stored = await readStored(factory);
  expect(stored.answers).toHaveLength(10);
  expect(stored.decks).toHaveLength(1);
}, 30_000);

it('with deck size 50 and 40 Advanced cards due the deck has 50 cards and the first 30 are due', async () => {
  const S = 77;
  const factory = new IDBFactory();
  await seedSettings(factory, { deckSize: 50, timer: 'off' });
  const spots = dealableSpots([1]);
  const keys = spots.flatMap((spot) => HAND_CLASSES.map((hand) => cardKey(hand, spot)));
  // Shuffle the due order against key order: dueAt by a stride coprime with 40.
  const due = keys.slice(0, 40).map((key, i): [string, CardSchedule] => {
    const dueAt = T - 1000 * (1 + ((i * 7) % 40));
    return [key, { box: 1, dueAt, answeredAt: dueAt }];
  });
  expect(new Set(due.map(([, s]) => s.dueAt)).size).toBe(40);
  const seeding = openProgressStore(factory);
  for (const [key, schedule] of due) {
    await seeding.putEntry('schedules', key, { ...schedule });
  }
  seeding.close();

  const el = mount(inGate(factory, <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  expect(heading(el)).toBe('Advanced drill');
  expect(underHeading(el)).toBe('0 / 50');
  const { decks, slot } = await readStored(factory);
  expect(decks).toHaveLength(1);
  expect(decks[0]?.size).toBe(50);
  const dealt = (slot?.cards ?? []).map((c) => c.key);
  expect(dealt).toHaveLength(50);
  expect(new Set(dealt).size).toBe(50);
  const oldestFirst = [...due].sort(([, a], [, b]) => a.dueAt - b.dueAt).map(([key]) => key);
  expect(dealt.slice(0, 30)).toEqual(oldestFirst.slice(0, 30));
  const dueKeys = due.map(([key]) => key);
  for (const key of dealt.slice(30)) expect(dueKeys).not.toContain(key);
});

it('changing deck size to 30 during a 20-card deck keeps that deck at 20 and the next deck has 30', async () => {
  const S = 4242;
  const factory = new IDBFactory();
  const routes: readonly RouteEntry[] = ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seedsOf(S)} /> } : route,
  );
  history.replaceState(null, '', '/#/basic');
  const el = mount(inGate(factory, <App routes={routes} />));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('0 / 20');

  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });
  for (const card of deck.slice(0, 3)) {
    expect(shownCodes(el)).toEqual(codesOf(card));
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(progress(el)).toBe('3 / 20');

  click(linkByText(el, 'Back to Home'));
  await settle();
  click(linkByText(el, 'Settings'));
  await settle();
  expect(heading(el)).toBe('Settings');
  const thirty = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')].find(
    (r) => r.value === '30',
  );
  click(thirty);
  await settle();
  expect(thirty?.checked).toBe(true);
  click(linkByText(el, 'Back to Home'));
  await settle();
  click(linkByText(el, 'Resume deck'));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('3 / 20');
  expect(shownCodes(el)).toEqual(codesOf(deck[3] as BasicDeckCard));

  click(buttonByText(el, 'End deck'));
  await settle();
  keyClick(buttonByText(el, 'Another deck'));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('0 / 30');

  const { decks } = await readStored(factory);
  expect(decks).toHaveLength(2);
  const first = decks.find((d) => d.id === deckId(T, S));
  const second = decks.find((d) => d.id !== deckId(T, S));
  expect(first).toMatchObject({ size: 20, status: 'finished' });
  expect(second).toMatchObject({ size: 30, status: 'in-progress' });
}, 30_000);

it('with deck size 30 an Advanced deck reads 0 / 30 and ends after the 30th card plus its retry', async () => {
  const S = 18;
  const deck = buildAdvancedDeck({
    size: 30,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: S,
  });
  const first = deck[0] as AdvancedDeckCard;
  const wrong = legalAnswers(first.spot).find(
    (a) => gradeAdvanced(first.spot, first.hand, a).grade === 'wrong',
  );
  // Precondition: card 1 has a legal answer graded Wrong.
  expect(wrong).toBeDefined();

  const factory = new IDBFactory();
  await seedSettings(factory, { deckSize: 30, timer: 'off' });
  const el = mount(inGate(factory, <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  expect(heading(el)).toBe('Advanced drill');
  expect(underHeading(el)).toBe('0 / 30');

  expect(shownCodes(el)).toEqual(codesOf(first));
  click(answerButton(el, wrong as Answer));
  await settle();
  expect(underHeading(el)).toBe('1 / 31');
  click(buttonByText(el, 'Continue'));
  await settle();

  const played = playedCards(deck, addRetry(deck, [], 0, true, S));
  expect(played).toHaveLength(31);
  let dealt = 1;
  for (const card of played.slice(1)) {
    expect(shownCodes(el), `card ${String(dealt + 1)}`).toEqual(codesOf(card));
    click(answerButton(el, chartAnswerOf(card)));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
    dealt += 1;
  }
  expect(dealt).toBe(31);
  expect(heading(el)).toBe('Deck complete');
  expect(underHeading(el)).toBe('31 / 31');
  expect(shownCodes(el)).toEqual([]);
  const { answers, decks } = await readStored(factory);
  expect(answers).toHaveLength(31);
  expect(decks).toHaveLength(1);
  expect(decks[0]).toMatchObject({ size: 30, status: 'finished' });
}, 30_000);
