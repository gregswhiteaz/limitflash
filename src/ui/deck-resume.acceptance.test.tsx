// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { gradeBasic } from '../core/grade/grade';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import {
  deckId,
  startDeckRecord,
  unfinishedDeckOf,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import { retryCard } from '../core/deck/retry';
import type { AnswerRecord } from '../core/record/answer-record';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

// TASK-7.6 AC#1–AC#5: Home offers "Resume deck" for a stored in-progress deck with cards left, and resuming
// continues the same deck at its next unanswered card.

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

const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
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
const activityLinks = (el: HTMLElement) =>
  [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => a.textContent);
const resumeLink = (el: HTMLElement) => el.querySelector<HTMLAnchorElement>('.resume-deck a');
const resumeDetail = (el: HTMLElement) => {
  const id = resumeLink(el)?.getAttribute('aria-describedby');
  return id == null ? undefined : el.querySelector(`#${id}`)?.textContent;
};

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;
/** A tier that grades `hand` Wrong. */
const wrongTier = (hand: string): Tier =>
  TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') as Tier;

const advancedDeck = buildAdvancedDeck({
  size: 20,
  schedules: new Map(),
  unlocked: [1],
  now: T,
  seed: S,
});
const basicDeck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });

/** The app's routes with the drill seeds fixed. */
const routesWith = (seeds: () => number): readonly RouteEntry[] =>
  ROUTES.map((route) =>
    route.id === 'advanced'
      ? { ...route, Screen: () => <AdvancedDrill seeds={seeds} /> }
      : route.id === 'basic'
        ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> }
        : route,
  );

/** A launch of StorageGate + App over `factory` at `hash`. */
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

/** Answers the shown card with `pick` and continues it unless `stay`. */
async function answer(el: HTMLElement, pick: string, stay = false): Promise<void> {
  click(buttonByText(el, pick));
  await settle();
  expect(el.querySelector('[role="status"]')).not.toBeNull();
  if (!stay) {
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

async function readStored(factory: IDBFactory) {
  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  const decks = (await reader.readDecks()) as unknown as DeckRecord[];
  const slot = (await reader.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck | undefined;
  reader.close();
  return { answers, decks, slot };
}

/** An Advanced deck (seed S) with cards 1–5 answered with their chart answers, closed, then relaunched on Home. */
async function closeAfterFive(): Promise<{ factory: IDBFactory; el: HTMLElement }> {
  const factory = new IDBFactory();
  let el = await launch(factory, '#/advanced', seedsOf(S));
  for (const card of advancedDeck.slice(0, 5)) {
    expect(shownCodes(el)).toEqual(codesOf(card));
    await answer(el, ANSWER_NAMES[chartAnswerOf(card)]);
  }
  cleanup();
  el = await launch(factory, '');
  return { factory, el };
}

it('after 5 answers and a relaunch Home shows Resume deck with Advanced and 15 cards left', async () => {
  const { el } = await closeAfterFive();
  expect(heading(el)).toBe('LimitFlash');
  const link = resumeLink(el);
  expect(link?.textContent).toBe('Resume deck');
  expect(link?.getAttribute('href')).toBe('#/resume');
  expect(resumeDetail(el)).toBe('Advanced · 15 cards left');
  expect(activityLinks(el)).toEqual([
    'Learn',
    'Basic drill',
    'Advanced drill',
    'Focus drill',
    'Chart',
    'Progress',
    'Settings',
  ]);
  expect(el.querySelector('nav[aria-label="Activities"] .resume-deck')).toBeNull();
}, 30_000);

it('resuming shows card 6 of the same deck at 5 / 20 with the 5 earlier answers stored under its id', async () => {
  const { factory, el } = await closeAfterFive();
  click(resumeLink(el));
  await settle();
  expect(location.hash).toBe('#/resume');
  expect(heading(el)).toBe('Advanced drill');
  expect(progress(el)).toBe('5 / 20');
  const card6 = advancedDeck[5] as AdvancedDeckCard;
  expect(shownCodes(el)).toEqual(codesOf(card6));
  expect(el.querySelector('[data-part="action-line"]')).not.toBeNull();
  const id = deckId(T, S);
  let stored = await readStored(factory);
  expect(stored.answers).toHaveLength(5);
  expect(stored.answers.every((a: AnswerRecord) => a.deckId === id)).toBe(true);
  expect(stored.decks).toHaveLength(1);

  await answer(el, ANSWER_NAMES[chartAnswerOf(card6)], true);
  expect(progress(el)).toBe('6 / 20');
  stored = await readStored(factory);
  expect(stored.answers).toHaveLength(6);
  expect(stored.answers[5]).toMatchObject({ deckId: id, hand: card6.hand });
  expect(stored.slot?.deckId).toBe(id);
  expect(stored.slot?.position).toBe(6);
  expect(stored.decks).toHaveLength(1);
}, 30_000);

it('a Wrong card 2 retry still comes after 3 other cards when resumed after card 3 and the total reads 21', async () => {
  const factory = new IDBFactory();
  let el = await launch(factory, '#/basic', seedsOf(S));
  const b = (i: number) => basicDeck[i] as BasicDeckCard;
  await answer(el, TIER_NAMES[tierOf(b(0).hand)]);
  await answer(el, TIER_NAMES[wrongTier(b(1).hand)]);
  await answer(el, TIER_NAMES[tierOf(b(2).hand)]);
  expect(progress(el)).toBe('3 / 21');
  cleanup();

  el = await launch(factory, '');
  expect(resumeDetail(el)).toBe('Basic · 18 cards left');
  click(resumeLink(el));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('3 / 21');
  const rest = [b(3), b(4), retryCard(b(1), S, 0), ...basicDeck.slice(5)];
  expect(rest).toHaveLength(18);
  let shown = 3;
  for (const [i, card] of rest.entries()) {
    expect(shownCodes(el), `card ${String(i + 4)}`).toEqual(codesOf(card));
    await answer(el, TIER_NAMES[tierOf(card.hand)]);
    shown += 1;
  }
  expect(shown).toBe(21);
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('21 / 21');
  expect(figure(el, 'Correct')).toBe('19');
  expect(figure(el, 'Wrong')).toBe('1');
}, 30_000);

it('Home shows no Resume deck on a fresh install, after a finished deck or for a finished record', async () => {
  // (a) A fresh install.
  let factory = new IDBFactory();
  let el = await launch(factory, '');
  expect(heading(el)).toBe('LimitFlash');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');

  // (b) A Basic deck played to its summary, then a relaunch.
  factory = new IDBFactory();
  el = await launch(factory, '#/basic', seedsOf(S));
  for (const card of basicDeck) await answer(el, TIER_NAMES[tierOf(card.hand)]);
  expect(heading(el)).toBe('Deck complete');
  cleanup();
  el = await launch(factory, '');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');

  // (c) A deck with 0 answers, then a relaunch.
  factory = new IDBFactory();
  el = await launch(factory, '#/advanced', seedsOf(S));
  expect(progress(el)).toBe('0 / 20');
  cleanup();
  expect((await readStored(factory)).slot?.position).toBe(0);
  el = await launch(factory, '');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');

  // (d) A valid slot at position 5 whose record is finished.
  factory = new IDBFactory();
  const seeding = openProgressStore(factory);
  const record = startDeckRecord('basic', 20, T, S);
  await seeding.putDeck({ ...record, status: 'finished', endedAt: T });
  await seeding.writeSlot(
    'unfinishedDeck',
    unfinishedDeckOf(record, basicDeck, 5) as unknown as Parameters<typeof seeding.writeSlot>[1],
  );
  seeding.close();
  el = await launch(factory, '');
  expect(heading(el)).toBe('LimitFlash');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');
}, 30_000);

it('a resumed deck played to its last card summarises all 20 answers including the 5 from before closing', async () => {
  const { factory, el } = await closeAfterFive();
  click(resumeLink(el));
  await settle();
  for (const card of advancedDeck.slice(5)) {
    expect(shownCodes(el)).toEqual(codesOf(card));
    await answer(el, ANSWER_NAMES[chartAnswerOf(card)]);
  }
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('20 / 20');
  expect(figure(el, 'Correct')).toBe('20');
  expect(figure(el, 'Accuracy')).toBe('100.0% (0 Acceptable)');
  const stored = await readStored(factory);
  expect(stored.answers).toHaveLength(20);
  expect(stored.decks).toEqual([
    { ...startDeckRecord('advanced', 20, T, S), status: 'finished', endedAt: T },
  ]);

  click(linkByText(el, 'Home'));
  await settle();
  expect(heading(el)).toBe('LimitFlash');
  expect(el.querySelector('.resume-deck')).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');
}, 30_000);
