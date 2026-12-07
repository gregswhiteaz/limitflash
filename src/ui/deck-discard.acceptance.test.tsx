// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { buildAdvancedDeck, buildBasicDeck, type BasicDeckCard } from '../core/deck/deck';
import {
  deckId,
  startDeckRecord,
  unfinishedDeckOf,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import { schedulesFrom } from '../core/schedule/schedule';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

// TASK-7.9 AC#1–AC#5: opening a drill over an unfinished deck asks "Discard the unfinished deck?" first; Yes stores
// it as discarded and starts the new deck, No returns to Home with Resume deck.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;
const S = 4242;
const S2 = 777;
const QUESTION = 'Discard the unfinished deck?';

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

/** A counting seed source handing out `seeds` in order. */
const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return vi.fn(() => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  });
};

const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')].map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const resumeLink = (el: HTMLElement) => el.querySelector<HTMLAnchorElement>('.resume-deck a');
const resumeDetail = (el: HTMLElement) => {
  const id = resumeLink(el)?.getAttribute('aria-describedby');
  return id == null ? undefined : el.querySelector(`#${id}`)?.textContent;
};

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

async function open(el: HTMLElement, link: string): Promise<void> {
  click(linkByText(el, link));
  await settle();
}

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
async function launch(
  factory: IDBFactory,
  hash: string,
  seeds: () => number = seedsOf(),
): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App routes={routesWith(seeds)} />
    </StorageGate>,
  );
  await settle();
  return el;
}

/** Answers Basic cards `from`..`to - 1` of deck S with their tiers and continues each. */
async function answerBasic(el: HTMLElement, from: number, to: number): Promise<void> {
  for (const card of basicDeck.slice(from, to)) {
    expect(shownCodes(el)).toEqual(codesOf(card));
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

async function readStored(factory: IDBFactory) {
  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  const decks = (await reader.readDecks()) as unknown as DeckRecord[];
  const slot = (await reader.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck | undefined;
  const schedules = schedulesFrom(await reader.readEntries('schedules'));
  reader.close();
  return { answers, decks, slot, schedules };
}

/** A Basic deck (seed S) with cards 1–4 answered, then Back to Home in the same session. */
async function basicWithFour(
  seeds: () => number,
): Promise<{ factory: IDBFactory; el: HTMLElement }> {
  const factory = new IDBFactory();
  const el = await launch(factory, '#/basic', seeds);
  await answerBasic(el, 0, 4);
  expect(progress(el)).toBe('4 / 20');
  await open(el, 'Back to Home');
  return { factory, el };
}

/** The question for the Basic deck S with 4 answers: nothing dealt, nothing written. */
async function expectQuestion(el: HTMLElement, factory: IDBFactory): Promise<void> {
  const h1 = el.querySelector('h1');
  expect(h1?.textContent).toBe(QUESTION);
  expect(document.activeElement).toBe(h1);
  expect(el.querySelector('.discard-detail')?.textContent).toBe('Basic · 16 cards left');
  expect(buttons(el)).toEqual(['No, keep it', 'Yes, discard it']);
  expect(shownCodes(el)).toEqual([]);
  expect(el.querySelector('ul[aria-label="Hole cards"]')).toBeNull();
  expect(el.querySelector('.deck-progress')).toBeNull();
  expect(el.querySelector('[aria-label="Your action"]')).toBeNull();
  expect(el.textContent).not.toContain('End deck');
  const stored = await readStored(factory);
  expect(stored.decks).toEqual([startDeckRecord('basic', 20, T, S)]);
  expect(stored.slot?.deckId).toBe(deckId(T, S));
  expect(stored.slot?.position).toBe(4);
  expect(stored.answers).toHaveLength(4);
}

/** A deck screen just opened: its h1, "0 / 20", two hole cards, and no question. */
function expectNewDeck(el: HTMLElement, title: string): void {
  expect(heading(el)).toBe(title);
  expect(progress(el)).toBe('0 / 20');
  expect(shownCodes(el)).toHaveLength(2);
  expect(el.textContent).not.toContain(QUESTION);
}

it('with an unfinished Basic deck opening Advanced drill asks "Discard the unfinished deck?" before dealing any card', async () => {
  const seeds = seedsOf(S);
  const { factory, el } = await basicWithFour(seeds);
  await open(el, 'Advanced drill');
  expect(location.hash).toBe('#/advanced');
  await expectQuestion(el, factory);
  expect(seeds).toHaveBeenCalledTimes(1);

  // The launch-loaded path: relaunch at Home, then Advanced drill.
  cleanup();
  const relaunchSeeds = seedsOf(S2);
  const again = await launch(factory, '', relaunchSeeds);
  expect(resumeDetail(again)).toBe('Basic · 16 cards left');
  await open(again, 'Advanced drill');
  expect(location.hash).toBe('#/advanced');
  await expectQuestion(again, factory);
  expect(relaunchSeeds).not.toHaveBeenCalled();
}, 30_000);

it('Yes shows no summary, starts the Advanced deck at 0 / 20 and keeps the 4 Basic answers stored', async () => {
  const { factory, el } = await basicWithFour(seedsOf(S, S2));
  await open(el, 'Advanced drill');
  const { schedules } = await readStored(factory);
  expect(schedules.size).toBe(4);

  click(buttonByText(el, 'Yes, discard it'));
  expect(el.textContent).not.toContain('Deck complete');
  expect(el.querySelector('dl.deck-summary')).toBeNull();
  await settle();
  expect(el.textContent).not.toContain('Deck complete');
  expect(el.querySelector('dl.deck-summary')).toBeNull();
  expect(heading(el)).toBe('Advanced drill');
  expect(progress(el)).toBe('0 / 20');
  const next = buildAdvancedDeck({ size: 20, schedules, unlocked: [1], now: T, seed: S2 })[0];
  expect(next).toBeDefined();
  expect(shownCodes(el)).toEqual(codesOf(next as { cards: readonly number[] }));

  const stored = await readStored(factory);
  expect(stored.answers).toHaveLength(4);
  expect(stored.answers.every((a) => a.deckId === deckId(T, S))).toBe(true);
  expect(stored.slot?.deckId).toBe(deckId(T, S2));
  expect(stored.slot?.position).toBe(0);

  await open(el, 'Back to Home');
  expect(heading(el)).toBe('LimitFlash');
  expect(resumeLink(el)).toBeNull();
  expect(el.textContent).not.toContain('Resume deck');
}, 30_000);

it('a deck discarded with Yes is stored with status discarded', async () => {
  const { factory, el } = await basicWithFour(seedsOf(S, S2));
  await open(el, 'Advanced drill');
  vi.mocked(Date.now).mockReturnValue(T + 5000);
  click(buttonByText(el, 'Yes, discard it'));
  await settle();

  const discarded = {
    ...startDeckRecord('basic', 20, T, S),
    status: 'discarded',
    endedAt: T + 5000,
  };
  const started = startDeckRecord('advanced', 20, T + 5000, S2);
  let { decks } = await readStored(factory);
  expect(decks).toHaveLength(2);
  expect(decks).toEqual(expect.arrayContaining([discarded, started]));

  cleanup();
  const again = await launch(factory, '');
  expect(heading(again)).toBe('LimitFlash');
  expect(resumeLink(again)).toBeNull();
  expect(again.textContent).not.toContain('Resume deck');
  ({ decks } = await readStored(factory));
  expect(decks.find((d) => d.id === discarded.id)).toEqual(discarded);
}, 30_000);

it('No starts no deck, keeps the record in progress and Home still shows Resume deck', async () => {
  const seeds = seedsOf(S);
  const { factory, el } = await basicWithFour(seeds);
  await open(el, 'Advanced drill');
  const before = await readStored(factory);

  click(buttonByText(el, 'No, keep it'));
  await settle();
  expect(location.hash).toBe('#/');
  expect(heading(el)).toBe('LimitFlash');
  expect(resumeLink(el)?.textContent).toBe('Resume deck');
  expect(resumeDetail(el)).toBe('Basic · 16 cards left');
  expect(seeds).toHaveBeenCalledTimes(1);
  const after = await readStored(factory);
  expect(after).toEqual(before);
  expect(after.decks).toEqual([startDeckRecord('basic', 20, T, S)]);
  expect(after.decks[0]).toMatchObject({ status: 'in-progress', endedAt: null });

  click(resumeLink(el));
  await settle();
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('4 / 20');
  expect(shownCodes(el)).toEqual(codesOf(basicDeck[4] as BasicDeckCard));
  expect(seeds).toHaveBeenCalledTimes(1);
}, 30_000);

it('with no unfinished deck opening a drill asks nothing and starts the deck', async () => {
  // (a) A fresh install.
  let factory = new IDBFactory();
  let el = await launch(factory, '#/advanced', seedsOf(S));
  expectNewDeck(el, 'Advanced drill');

  // (b) A Basic deck with 0 answers.
  factory = new IDBFactory();
  el = await launch(factory, '#/basic', seedsOf(S, S2));
  expectNewDeck(el, 'Basic drill');
  await open(el, 'Back to Home');
  expect(resumeLink(el)).toBeNull();
  await open(el, 'Basic drill');
  expectNewDeck(el, 'Basic drill');

  // (c) A Basic deck with 3 answers ended by End deck.
  factory = new IDBFactory();
  el = await launch(factory, '#/basic', seedsOf(S, S2));
  await answerBasic(el, 0, 3);
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(heading(el)).toBe('Deck complete');
  await open(el, 'Back to Home');
  await open(el, 'Advanced drill');
  expectNewDeck(el, 'Advanced drill');

  // (d) A relaunch over an in-progress Basic record with no slot (the TASK-7.6 orphan).
  factory = new IDBFactory();
  const record = startDeckRecord('basic', 20, T, S);
  let seeding = openProgressStore(factory);
  await seeding.putDeck(record);
  seeding.close();
  el = await launch(factory, '', seedsOf(S2));
  expect(resumeLink(el)).toBeNull();
  await open(el, 'Basic drill');
  expectNewDeck(el, 'Basic drill');

  // (e) A relaunch over a slot at position 4 whose record is discarded.
  factory = new IDBFactory();
  seeding = openProgressStore(factory);
  await seeding.putDeck({ ...record, status: 'discarded', endedAt: T });
  await seeding.writeSlot(
    'unfinishedDeck',
    unfinishedDeckOf(record, basicDeck, 4) as unknown as Parameters<typeof seeding.writeSlot>[1],
  );
  seeding.close();
  el = await launch(factory, '', seedsOf(S2));
  expect(resumeLink(el)).toBeNull();
  await open(el, 'Basic drill');
  expectNewDeck(el, 'Basic drill');
}, 30_000);

it('Resume deck continues the unfinished deck without asking', async () => {
  const { factory } = await basicWithFour(seedsOf(S));
  cleanup();
  const el = await launch(factory, '');
  click(resumeLink(el));
  await settle();
  expect(el.textContent).not.toContain(QUESTION);
  expect(heading(el)).toBe('Basic drill');
  expect(progress(el)).toBe('4 / 20');
  const { decks } = await readStored(factory);
  expect(decks).toEqual([startDeckRecord('basic', 20, T, S)]);
  expect(decks[0]?.status).toBe('in-progress');
}, 30_000);
