// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard } from '../core/deal/basic-deal';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from '../core/answer/answer';
import { readCell } from '../core/chart/full-ring';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { gradeAdvanced, gradeBasic } from '../core/grade/grade';
import { LESSONS } from '../core/lesson/lessons';
import { createRandom } from '../core/random/random';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, type CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { LessonPractice } from './LessonPractice';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.3 AC#1–AC#7: a 20-card deck with a progress count, its end, and the session it leaves behind.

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

const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const firstAdvancedAnswer = (el: HTMLElement) =>
  el.querySelector('[role="group"][aria-label="Your action"] button');
const answerButton = (el: HTMLElement, answer: Answer) =>
  [...el.querySelectorAll('[role="group"][aria-label="Your action"] button')].find(
    (b) => b.textContent === ANSWER_NAMES[answer],
  );
const levelOneDeck = (seed: number) =>
  buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed });
const correctAnswer = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;
/** The text of the element right after the h1. */
const underHeading = (el: HTMLElement) => el.querySelector('h1')?.nextElementSibling?.textContent;
const progressLines = (el: HTMLElement) =>
  [...el.querySelectorAll('*')].filter((n) => /^\d+ \/ \d+$/.test(n.textContent));

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** A tier that grades `hand` Wrong. */
const wrongTier = (hand: string): Tier =>
  TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') ?? 'trash';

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

function inProvider(store: ProgressStore, child: ReactNode): ReactNode {
  return (
    <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
      <Probe />
      {child}
    </StoredProgressProvider>
  );
}

it('a fresh Basic drill deals a deck of 20 cards and its progress starts at 0 / 20', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(21)} />));
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Basic drill');
  expect(underHeading(el)).toBe('0 / 20');

  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 21 });
  const shown: (string | null)[][] = [];
  while (shownCodes(el).length > 0) {
    shown.push(shownCodes(el));
    const card = deck[shown.length - 1] as BasicDeckCard;
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(shown).toHaveLength(20);
  expect(shown).toEqual(deck.map(codesOf));
  expect(new Set(deck.map((c) => c.key)).size).toBe(20);
  const decks = (await store.readDecks()) as { size: number }[];
  expect(decks).toHaveLength(1);
  expect(decks[0]?.size).toBe(20);
}, 30_000);

it('an Advanced deck of 20 reads 7 / 20 once 7 cards are answered', async () => {
  // Precondition: the first answer (Fold) of cards 0–6 is not Wrong, so no retry is added.
  for (const card of levelOneDeck(18).slice(0, 7)) {
    const first = legalAnswers(card.spot)[0] as Answer;
    expect(gradeAdvanced(card.spot, card.hand, first).grade).not.toBe('wrong');
  }
  const el = mount(inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(18)} />));
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Advanced drill');
  expect(underHeading(el)).toBe('0 / 20');
  for (let i = 1; i <= 7; i++) {
    click(firstAdvancedAnswer(el));
    await settle();
    expect(status(el), `answer ${i}`).not.toBeNull();
    expect(underHeading(el), `answer ${i}`).toBe(`${i} / 20`);
    if (i < 7) {
      click(buttonByText(el, 'Continue'));
      await settle();
    }
  }
  expect(underHeading(el)).toBe('7 / 20');
  const lines = progressLines(el);
  expect(lines).toHaveLength(1);
  expect(lines[0]?.closest('[role="status"]')).toBeNull();

  click(buttonByText(el, 'Continue'));
  await settle();
  expect(status(el)).toBeNull();
  expect(shownCodes(el)).toHaveLength(2);
  expect(underHeading(el)).toBe('7 / 20');
  expect(progressLines(el)).toHaveLength(1);
});

it('with 4 Basic cards due the first 4 dealt are those cards oldest due first and the other 16 are new', async () => {
  const due: [HandClass, number][] = [
    ['AA', T - 1000],
    ['72o', T - 4000],
    ['T9s', T - 2000],
    ['KQs', T - 3000],
  ];
  const factory = new IDBFactory();
  const seeding = openProgressStore(factory);
  for (const [hand, dueAt] of due) {
    await seeding.putEntry('schedules', cardKey(hand, null), { box: 1, dueAt, answeredAt: dueAt });
  }
  seeding.close();

  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(9)} />
    </StorageGate>,
  );
  await settle();
  const deck = buildBasicDeck({
    size: 20,
    schedules: new Map(
      due.map(([hand, dueAt]) => [cardKey(hand, null), { box: 1, dueAt, answeredAt: dueAt }]),
    ),
    now: T,
    seed: 9,
  });
  for (let i = 0; i < 4; i++) {
    expect(shownCodes(el), `card ${i}`).toEqual(codesOf(deck[i] as BasicDeckCard));
    click(buttonByText(el, 'Premium'));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }

  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  expect(answers.map((a) => a.hand)).toEqual(['72o', 'KQs', 'T9s', 'AA']);
  const slot = (await reader.readSlot('unfinishedDeck')) as { cards: { key: string }[] };
  reader.close();
  const keys = slot.cards.map((c) => c.key);
  expect(keys).toHaveLength(20);
  expect(keys.slice(0, 4)).toEqual(['basic:72o', 'basic:KQs', 'basic:T9s', 'basic:AA']);
  const rest = keys.slice(4);
  expect(new Set(rest).size).toBe(16);
  const dueKeys = due.map(([hand]) => cardKey(hand, null));
  for (const key of rest) expect(dueKeys).not.toContain(key);
});

it('a never-answered Basic card answered Correct is stored in box 2 due 1 day later', async () => {
  const factory = new IDBFactory();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(13)} />
    </StorageGate>,
  );
  await settle();
  const card = buildBasicDeck({
    size: 20,
    schedules: new Map(),
    now: T,
    seed: 13,
  })[0] as BasicDeckCard;
  expect(shownCodes(el)).toEqual(codesOf(card));
  click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
  await settle();
  expect(status(el)?.textContent).toContain('Correct');
  await settle();

  const reader = openProgressStore(factory);
  const schedules = await reader.readEntries('schedules');
  reader.close();
  expect(schedules.get(`basic:${card.hand}`)).toEqual({
    box: 2,
    dueAt: T + 86_400_000,
    answeredAt: T,
  });
});

it('a Basic card answered Wrong in a finished deck is dealt among the due cards at the start of the next deck', async () => {
  const store = createMemoryProgressStore();
  const tree = (key: string, seed: number) =>
    inProvider(store, <BasicDrill key={key} seeds={seedsOf(seed)} />);
  const el = mount(tree('first', 11));
  await settle();
  const deck1 = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 11 });
  const missed = (deck1[0] as BasicDeckCard).hand;
  // Card 0's retry comes back after 3 other cards, at index 4.
  const played = [...deck1.slice(0, 4), deck1[0] as BasicDeckCard, ...deck1.slice(4)];
  for (const [i, card] of played.entries()) {
    const tier = i === 0 ? wrongTier(card.hand) : tierOf(card.hand);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');

  act(() => root?.render(tree('second', 12)));
  await settle();
  const deck2 = buildBasicDeck({ size: 20, schedules: session.schedules, now: T, seed: 12 });
  const first = deck2[0] as BasicDeckCard;
  expect(first.hand).toBe(missed);
  expect(first.origin).toBe('due');
  expect(shownCodes(el)).toEqual(codesOf(first));
  expect(deck2.filter((c) => c.origin === 'due')).toHaveLength(1);
}, 30_000);

it('continuing after the 20th card deals no further card and ends the deck', async () => {
  for (const mode of ['basic', 'advanced'] as const) {
    const store = createMemoryProgressStore();
    const seeds = vi.fn(seedsOf(mode === 'basic' ? 17 : 18));
    const el = mount(
      inProvider(
        store,
        mode === 'basic' ? <BasicDrill seeds={seeds} /> : <AdvancedDrill seeds={seeds} />,
      ),
    );
    await settle();
    const basicDeck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 17 });
    const advancedDeck = levelOneDeck(18);
    for (let i = 0; i < 20; i++) {
      click(
        mode === 'basic'
          ? buttonByText(el, TIER_NAMES[tierOf((basicDeck[i] as BasicDeckCard).hand)])
          : answerButton(el, correctAnswer(advancedDeck[i] as AdvancedDeckCard)),
      );
      await settle();
      expect(status(el), `${mode} card ${i}`).not.toBeNull();
      click(buttonByText(el, 'Continue'));
      await settle();
    }

    const expectEnded = async (): Promise<void> => {
      expect(el.querySelectorAll('ul[aria-label="Hole cards"]'), mode).toHaveLength(0);
      expect(el.querySelector('[role="group"]'), mode).toBeNull();
      expect(buttonByText(el, 'Continue'), mode).toBeUndefined();
      expect(status(el), mode).toBeNull();
      const heading = el.querySelector('h1');
      expect(heading?.textContent, mode).toBe('Deck complete');
      expect(document.activeElement, mode).toBe(heading);
      expect(underHeading(el), mode).toBe('20 / 20');
      expect(seeds, mode).toHaveBeenCalledOnce();
      expect(await store.readDecks(), mode).toHaveLength(1);
      expect(await store.readAnswers(), mode).toHaveLength(20);
    };
    await expectEnded();
    const html = el.innerHTML;

    for (const key of ['Enter', ' ']) {
      act(() => {
        document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
      });
    }
    click(el.querySelector('h1'));
    await settle();
    expect(el.innerHTML, mode).toBe(html);
    await expectEnded();
  }
}, 30_000);

it('a card answered in lesson practice is not dealt as a new card in the next deck of the session', async () => {
  const lesson = LESSONS[0] as (typeof LESSONS)[number];
  const learned: HandClass[] = ['AA', 'KK', 'QQ', 'JJ'];
  const learnedKeys = learned.map((hand) => cardKey(hand, null));
  const cards = ['72o', ...learned].map((hand) => dealBasicCard(createRandom(1), hand));

  // Precondition: without the refresh the chosen deck would deal one of the learned hands as new.
  let S = 0;
  while (
    !buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S }).some((c) =>
      learnedKeys.includes(c.key),
    )
  ) {
    S += 1;
  }
  expect(
    buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S }).some((c) =>
      learnedKeys.includes(c.key),
    ),
  ).toBe(true);

  const store = createMemoryProgressStore();
  const done = vi.fn();
  const el = mount(
    inProvider(
      store,
      <LessonPractice key="lesson" lesson={lesson} cards={cards} store={store} onDone={done} />,
    ),
  );
  for (const [i, card] of cards.entries()) {
    const tier = i === 0 ? wrongTier(card.hand) : tierOf(card.hand);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(done).toHaveBeenCalledOnce();
  const stored = await store.readAnswers();
  expect(stored).toHaveLength(5);
  expect(session.answers).toEqual(stored);

  act(() => root?.render(inProvider(store, <BasicDrill key="drill" seeds={seedsOf(S)} />)));
  await settle();
  const deck = buildBasicDeck({ size: 20, schedules: session.schedules, now: T, seed: S });
  expect(deck[0]).toMatchObject({ hand: '72o', origin: 'due' });
  expect(shownCodes(el)).toEqual(codesOf(deck[0] as BasicDeckCard));
  const slot = (await store.readSlot('unfinishedDeck')) as { cards: { key: string }[] };
  const keys = slot.cards.map((c) => c.key);
  expect(keys).toEqual(deck.map((c) => c.key));
  for (const key of learnedKeys) expect(keys).not.toContain(key);
}, 30_000);
