// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { dealRandomBasicCard } from '../core/deal/basic-deal';
import { dealLevelCard } from '../core/deal/level-deal';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import {
  startDeckRecord,
  unfinishedDeckOf,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import { resumableOf, type ResumableDeck } from '../core/deck/resume';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { gradeBasic } from '../core/grade/grade';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import {
  cardKey,
  scheduleAnswer,
  schedulesFrom,
  type CardSchedule,
} from '../core/schedule/schedule';
import type { DeckSize } from '../core/settings/settings';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { TAP_GUARD_MS } from './Feedback';
import { ROUTES } from './routes';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';
import { StoredSettingsContext, StoredSettingsProvider } from './stored-settings';

// TASK-7.15: deck mode of the drill screens (slot, write failures, pending saves, session refresh).
// TASK-7.3: the progress count and the deck end.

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

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** A tier that grades `hand` Wrong. */
const wrongTier = (hand: string): Tier =>
  TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') ?? 'trash';

/** The session state the drill's provider holds, as last rendered. */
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

function inProvider(store: ProgressStore, drill: ReactNode): ReactNode {
  return (
    <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
      <Probe />
      {drill}
    </StoredProgressProvider>
  );
}

it('the unfinished-deck slot holds the 20 cards and the count answered', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(3)} />));
  await settle();
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 3 });
  const record = startDeckRecord('basic', 20, T, 3);
  const slot = (await store.readSlot('unfinishedDeck')) as { cards: { key: string }[] };
  expect(slot).toEqual(unfinishedDeckOf(record, deck, 0));
  expect(slot.cards.map((c) => c.key)).toEqual(deck.map((c) => c.key));
  expect(slot.cards).toHaveLength(20);

  for (let i = 0; i < 2; i++) {
    click(buttonByText(el, TIER_NAMES[tierOf((deck[i] as BasicDeckCard).hand)]));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(await store.readSlot('unfinishedDeck')).toEqual(unfinishedDeckOf(record, deck, 2));
});

it('after the deck ends the next deck opened is built from the refreshed schedules', async () => {
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(11)} />));
  await settle();
  const deck1 = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 11 });
  const pick = (card: BasicDeckCard, i: number) =>
    i < 5 ? wrongTier(card.hand) : tierOf(card.hand);
  // The retries (answered Correct) leave the schedules alone.
  await playTiers(el, deck1, 11, pick);
  const expected = new Map<string, CardSchedule>(
    deck1.map((card, i) => [
      card.key,
      scheduleAnswer(undefined, gradeBasic(card.hand, pick(card, i)).grade, T),
    ]),
  );
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(shownCodes(el)).toEqual([]);
  expect(session.schedules).toEqual(expected);
  expect(await store.readEntries('schedules')).toEqual(expected);

  // Back to Home, then Basic drill again: a new mount in the same session (A-5).
  act(() => root?.render(inProvider(store, <BasicDrill key="second" seeds={seedsOf(12)} />)));
  await settle();
  const deck2 = buildBasicDeck({ size: 20, schedules: expected, now: T, seed: 12 });
  const next = deck2[0] as BasicDeckCard;
  expect(shownCodes(el)).toEqual(codesOf(next));
  expect(next.origin).toBe('due');
  expect(deck1.slice(0, 5).map((c) => c.hand)).toContain(next.hand);
  expect(deck2.slice(0, 5).map((c) => c.key)).toEqual(
    deck1
      .slice(0, 5)
      .map((c) => c.key)
      .sort(),
  );

  expect(await store.readDecks()).toEqual([
    { ...startDeckRecord('basic', 20, T, 11), status: 'finished', endedAt: T },
    startDeckRecord('basic', 20, T, 12),
  ]);
  const slot = (await store.readSlot('unfinishedDeck')) as { deckId: string; position: number };
  expect(slot).toEqual(unfinishedDeckOf(startDeckRecord('basic', 20, T, 12), deck2, 0));
  expect(slot.deckId).toBe('deck-1767225600000-12');
  expect(slot.position).toBe(0);
  expect(await store.readAnswers()).toHaveLength(25);
}, 30_000);

const progressOf = (el: HTMLElement) => el.querySelector('.deck-progress');

it('the progress counts a card once its feedback shows and the deck ends after the last card', async () => {
  // A held save: the count waits for the feedback.
  const memory = createMemoryProgressStore();
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const holding: ProgressStore = {
    ...memory,
    addAnswer: async (record) => {
      await held;
      await memory.addAnswer(record);
    },
  };
  const correctTier = (seed: number) =>
    TIER_NAMES[tierOf((basicDeckOf(seed)[0] as BasicDeckCard).hand)];
  let el = mount(inProvider(holding, <BasicDrill seeds={seedsOf(81)} />));
  await settle();
  const progress = progressOf(el);
  expect(progress?.textContent).toBe('0 / 20');
  expect(progress?.hasAttribute('role')).toBe(false);
  expect(progress?.hasAttribute('aria-live')).toBe(false);
  click(buttonByText(el, correctTier(81)));
  await settle();
  expect(status(el)).toBeNull();
  expect(progressOf(el)?.textContent).toBe('0 / 20');
  release();
  await settle();
  expect(status(el)).not.toBeNull();
  expect(progressOf(el)?.textContent).toBe('1 / 20');

  // A rejected save still counts the answer (A-2).
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const other = createMemoryProgressStore();
  const failing: ProgressStore = {
    ...other,
    addAnswer: () => Promise.reject(new Error('disk full')),
  };
  el = mount(inProvider(failing, <BasicDrill seeds={seedsOf(82)} />));
  await settle();
  click(buttonByText(el, correctTier(82)));
  await settle();
  expect(status(el)).not.toBeNull();
  expect(progressOf(el)?.textContent).toBe('1 / 20');

  // An Advanced deck ends the same way; a double click on the last Continue is harmless.
  const seeds = vi.fn(seedsOf(83));
  const store = createMemoryProgressStore();
  el = mount(inProvider(store, <AdvancedDrill seeds={seeds} />));
  await settle();
  const advancedDeck = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: 83,
  });
  for (let i = 0; i < 20; i++) {
    expect(progressOf(el)?.textContent, `card ${i}`).toBe(`${i} / 20`);
    const card = advancedDeck[i] as AdvancedDeckCard;
    const answer = chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand));
    click(buttonByText(el, ANSWER_NAMES[answer.answer]));
    await settle();
    expect(progressOf(el)?.textContent, `card ${i}`).toBe(`${i + 1} / 20`);
    const next = buttonByText(el, 'Continue');
    if (i < 19) {
      click(next);
    } else {
      // Pointer taps land once Feedback's tap guard has lapsed.
      await act(() => new Promise<void>((resolve) => setTimeout(resolve, TAP_GUARD_MS)));
      act(() => {
        for (const detail of [1, 2]) {
          next?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }));
        }
      });
    }
    await settle();
  }
  const heading = el.querySelector('h1');
  expect(heading?.textContent).toBe('Deck complete');
  expect(document.activeElement).toBe(heading);
  expect(progressOf(el)?.textContent).toBe('20 / 20');
  expect(shownCodes(el)).toEqual([]);
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Another deck']);
  expect(status(el)).toBeNull();
  expect(seeds).toHaveBeenCalledOnce();
  expect(await store.readDecks()).toHaveLength(1);
  expect(await store.readAnswers()).toHaveLength(20);
}, 30_000);

it('a rejected write is logged and the deck goes on', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const memory = createMemoryProgressStore();
  const diskFull = new Error('disk full');
  const failing: ProgressStore = { ...memory, addAnswer: () => Promise.reject(diskFull) };
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 21 });
  let el = mount(inProvider(failing, <BasicDrill seeds={seedsOf(21)} />));
  await settle();
  click(buttonByText(el, 'Premium'));
  await settle();
  expect(status(el)).not.toBeNull();
  expect(error).toHaveBeenCalledExactlyOnceWith('Answer could not be saved', diskFull);
  expect(await memory.readEntries('schedules')).toEqual(new Map());
  expect(await memory.readSlot('unfinishedDeck')).toMatchObject({ position: 0 });
  expect(session.answers).toEqual([]);
  expect(session.schedules).toEqual(new Map());
  click(buttonByText(el, 'Continue'));
  await settle();
  expect(status(el)).toBeNull();
  expect(shownCodes(el)).toEqual(codesOf(deck[1] as BasicDeckCard));

  error.mockClear();
  const other = createMemoryProgressStore();
  const deckFails: ProgressStore = { ...other, putDeck: () => Promise.reject(diskFull) };
  el = mount(inProvider(deckFails, <BasicDrill seeds={seedsOf(22)} />));
  await settle();
  expect(error).toHaveBeenCalledExactlyOnceWith('Deck progress could not be saved', diskFull);
  click(buttonByText(el, 'Premium'));
  await settle();
  expect(status(el)).not.toBeNull();
  expect(await other.readAnswers()).toHaveLength(1);
  expect((await other.readAnswers())[0]?.deckId).toBe('deck-1767225600000-22');
});

it('a second answer while the first is saving is ignored', async () => {
  const memory = createMemoryProgressStore();
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const store: ProgressStore = {
    ...memory,
    addAnswer: async (record) => {
      await held;
      await memory.addAnswer(record);
    },
  };
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(41)} />));
  await settle();
  click(buttonByText(el, 'Premium'));
  click(buttonByText(el, 'Trash'));
  // Enter on a focused button activates it with a detail-0 click.
  act(() => {
    buttonByText(el, 'Strong')?.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }),
    );
  });
  await settle();
  expect(status(el)).toBeNull();
  release();
  await settle();
  const answers = await memory.readAnswers();
  expect(answers).toHaveLength(1);
  expect(answers[0]?.answer).toBe('premium');
  const feedback = el.querySelector('section[aria-label="Feedback"]');
  expect(feedback?.textContent).toContain('Your pick');
  expect(feedback?.textContent).toContain('Premium');
  expect(feedback?.textContent).not.toContain('Trash');
});

it('only valid stored schedules feed the deck', async () => {
  const error = vi.spyOn(console, 'error');
  const factory = new IDBFactory();
  const raw = new Map<string, unknown>([
    ['basic:AA', { box: 1, dueAt: 5, answeredAt: 5 }],
    ['basic:KK', { due: 5, step: 2 }],
    ['basic:QQ', 1],
  ]);
  const seeding = openProgressStore(factory);
  await seeding.putEntry('schedules', 'basic:AA', { box: 1, dueAt: 5, answeredAt: 5 });
  await seeding.putEntry('schedules', 'basic:KK', { due: 5, step: 2 });
  await seeding.putEntry('schedules', 'basic:QQ', 1);
  seeding.close();

  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(51)} />
    </StorageGate>,
  );
  await settle();
  const deck = buildBasicDeck({ size: 20, schedules: schedulesFrom(raw), now: T, seed: 51 });
  expect(deck[0]?.hand).toBe('AA');
  expect(deck[0]?.origin).toBe('due');
  expect(shownCodes(el)).toEqual(codesOf(deck[0] as BasicDeckCard));
  expect(shownCodes(el).map((c) => c?.charAt(0))).toEqual(['A', 'A']);

  await settle();
  const reader = openProgressStore(factory);
  const slot = (await reader.readSlot('unfinishedDeck')) as { cards: { key: string }[] };
  expect(slot.cards.map((c) => c.key)).toEqual(deck.map((c) => c.key));
  reader.close();
  expect(error).not.toHaveBeenCalled();
});

it('a card answered Wrong is due first in the next deck of the session', async () => {
  const store = createMemoryProgressStore();
  const tree = (key: string, seed: number) =>
    inProvider(store, <BasicDrill key={key} seeds={seedsOf(seed)} />);
  const el = mount(tree('first', 61));
  await settle();
  const card = buildBasicDeck({
    size: 20,
    schedules: new Map(),
    now: T,
    seed: 61,
  })[0] as BasicDeckCard;
  click(buttonByText(el, TIER_NAMES[wrongTier(card.hand)]));
  await settle();
  const key = cardKey(card.hand, null);
  const wrong = { box: 1, dueAt: T, answeredAt: T };
  expect(session.schedules.get(key)).toEqual(wrong);
  expect((await store.readEntries('schedules')).get(key)).toEqual(wrong);

  act(() => root?.render(tree('second', 62)));
  await settle();
  click(buttonByText(el, 'Yes, discard it'));
  await settle();
  const next = buildBasicDeck({ size: 20, schedules: session.schedules, now: T, seed: 62 })[0];
  expect(next).toMatchObject({ hand: card.hand, origin: 'due' });
  const slot = (await store.readSlot('unfinishedDeck')) as {
    deckId: string;
    cards: { key: string }[];
  };
  expect(slot.deckId).toBe('deck-1767225600000-62');
  expect(slot.cards[0]?.key).toBe(key);
  expect(shownCodes(el)).toEqual(codesOf(next as BasicDeckCard));
});

it('test-hook drills deal the seeded stream and write nothing', async () => {
  const memory = createMemoryProgressStore();
  const spied: ProgressStore = {
    ...memory,
    addAnswer: vi.fn(memory.addAnswer),
    putDeck: vi.fn(memory.putDeck),
    putEntry: vi.fn(memory.putEntry),
    writeSlot: vi.fn(memory.writeSlot),
    clearProgress: vi.fn(memory.clearProgress),
    writePersistentStorage: vi.fn(memory.writePersistentStorage),
  };

  let el = mount(inProvider(spied, <BasicDrill seed={1} />));
  const basic = createRandom(1);
  for (let i = 0; i < 3; i++) {
    expect(shownCodes(el), `basic card ${i}`).toEqual(codesOf(dealRandomBasicCard(basic)));
    click(buttonByText(el, 'Premium'));
    expect(status(el)).not.toBeNull();
    click(buttonByText(el, 'Continue'));
  }

  el = mount(inProvider(spied, <AdvancedDrill seed={1} />));
  const advanced = createRandom(1);
  for (let i = 0; i < 3; i++) {
    expect(shownCodes(el), `advanced card ${i}`).toEqual(codesOf(dealLevelCard(advanced, [1])));
    click(el.querySelector('[role="group"][aria-label="Your action"] button'));
    expect(status(el)).not.toBeNull();
    click(buttonByText(el, 'Continue'));
  }
  await settle();

  for (const write of [
    spied.addAnswer,
    spied.putDeck,
    spied.putEntry,
    spied.writeSlot,
    spied.clearProgress,
    spied.writePersistentStorage,
  ]) {
    expect(write).not.toHaveBeenCalled();
  }
  expect(await memory.readAnswers()).toEqual([]);
  expect(await memory.readDecks()).toEqual([]);
});

it('outside a StorageGate a deck drill stores nothing and shows the feedback at once', () => {
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 71 });
  const el = mount(<BasicDrill seeds={seedsOf(71)} />);
  expect(shownCodes(el)).toEqual(codesOf(deck[0] as BasicDeckCard));
  const tierAt = (i: number) => TIER_NAMES[tierOf((deck[i] as BasicDeckCard).hand)];
  click(buttonByText(el, tierAt(0)));
  expect(status(el)).not.toBeNull();
  click(buttonByText(el, 'Continue'));
  expect(shownCodes(el)).toEqual(codesOf(deck[1] as BasicDeckCard));
  expect(progressOf(el)?.textContent).toBe('1 / 20');
  for (let i = 1; i < 20; i++) {
    click(buttonByText(el, tierAt(i)));
    click(buttonByText(el, 'Continue'));
  }
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(progressOf(el)?.textContent).toBe('20 / 20');
}, 30_000);

// TASK-7.4: the summary's records, the finished record and the summary's actions.

/** The summary's figure under `term`. */
const figure = (el: HTMLElement, term: string) =>
  [...el.querySelectorAll('dl.deck-summary dt')].find((dt) => dt.textContent === term)
    ?.nextElementSibling?.textContent;
const wrongHands = (el: HTMLElement) =>
  [...el.querySelectorAll('ul.wrong-cards [data-part="hand"]')].map((n) => n.textContent);
const countedOf = (el: HTMLElement) =>
  ['Correct', 'Acceptable', 'Wrong'].reduce((sum, term) => sum + Number(figure(el, term)), 0);

/** Answers each card of the deck of `seed` in played order (TASK-7.5 retries included) and continues it (the last
 *  only when `last`): a base card with `pick` (`i` = its base index), a retry card with its tier. `wait` settles
 *  the store between steps. */
async function playTiers(
  el: HTMLElement,
  deck: readonly BasicDeckCard[],
  seed: number,
  pick: (card: BasicDeckCard, i: number) => Tier,
  options: { readonly wait?: boolean; readonly last?: boolean } = {},
): Promise<void> {
  const { wait = true, last = true } = options;
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  let base = 0;
  for (let at = 0; at < deck.length + retries.length; at++) {
    const card = playedCards(deck, retries)[at] as BasicDeckCard;
    const isRetry = retries.some((r) => r.index === at);
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const tier = isRetry ? tierOf(card.hand) : pick(card, base++);
    click(buttonByText(el, TIER_NAMES[tier]));
    if (wait) await settle();
    expect(status(el), `card ${at}`).not.toBeNull();
    retries = addRetry(deck, retries, at, isWrong(gradeBasic(card.hand, tier)), seed);
    if (at < deck.length + retries.length - 1 || last) {
      click(buttonByText(el, 'Continue'));
      if (wait) await settle();
    }
  }
}

const basicDeckOf = (seed: number) =>
  buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed });

function dispatchClick(target: Element | null | undefined, detail: number): void {
  expect(target).toBeTruthy();
  act(() => {
    target?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  });
}

it('the summary counts every answer of the deck and the deck end is written once in order', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const diskFull = new Error('disk full');

  // A failed answer write still counts, in answer order (A-1); the session holds only the stored ones.
  const memory = createMemoryProgressStore();
  const deck1 = basicDeckOf(91);
  let added = 0;
  const failsFourth: ProgressStore = {
    ...memory,
    addAnswer: (record) => (added++ === 3 ? Promise.reject(diskFull) : memory.addAnswer(record)),
  };
  let el = mount(inProvider(failsFourth, <BasicDrill seeds={seedsOf(91)} />));
  await settle();
  await playTiers(el, deck1, 91, (card, i) =>
    i >= 2 && i <= 4 ? wrongTier(card.hand) : tierOf(card.hand),
  );
  expect(error).toHaveBeenCalledWith('Answer could not be saved', diskFull);
  expect(countedOf(el)).toBe(20);
  expect(figure(el, 'Wrong')).toBe('3');
  expect(wrongHands(el)).toEqual(deck1.slice(2, 5).map((c) => c.hand));
  // 20 cards and 3 retries, one write failed; the failed card's retry is stored.
  expect(session.answers).toHaveLength(22);
  expect(session.answers.filter((r) => !r.retry).map((r) => r.hand)).not.toContain(
    (deck1[3] as BasicDeckCard).hand,
  );

  // Outside a provider: the run's own records, nothing written.
  el = mount(<BasicDrill seeds={seedsOf(92)} />);
  await playTiers(el, basicDeckOf(92), 92, (card) => tierOf(card.hand), { wait: false });
  expect(countedOf(el)).toBe(20);
  expect(figure(el, 'Correct')).toBe('20');

  // Earlier session records of the deck come first (resume-ready, A-2).
  const deckId = startDeckRecord('basic', 20, T, 93).id;
  const earlier = (['72o', '83o'] as const).map((hand) =>
    buildAnswerRecord({
      mode: 'basic',
      hand,
      cards: dealRandomBasicCard(createRandom(1), [hand]).cards,
      spot: null,
      answer: 'premium',
      answerMs: 500,
      answeredAt: T - 1000,
      deckId,
      lessonId: null,
    }),
  );
  el = mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={earlier}
      schedules={new Map()}
    >
      <BasicDrill seeds={seedsOf(93)} />
    </StoredProgressProvider>,
  );
  await settle();
  const deck3 = basicDeckOf(93);
  await playTiers(el, deck3, 93, (card, i) => (i === 0 ? wrongTier(card.hand) : tierOf(card.hand)));
  expect(countedOf(el)).toBe(22);
  expect(wrongHands(el)).toEqual(['72o', '83o', (deck3[0] as BasicDeckCard).hand]);

  // A double click on the last Continue finishes the deck once; the actions ignore taps within the guard.
  const spied = createMemoryProgressStore();
  const putDeck = vi.fn(spied.putDeck);
  el = mount(inProvider({ ...spied, putDeck }, <BasicDrill seeds={seedsOf(94, 95)} />));
  await settle();
  await playTiers(el, basicDeckOf(94), 94, (card) => tierOf(card.hand), { last: false });
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, TAP_GUARD_MS)));
  const lastContinue = buttonByText(el, 'Continue');
  act(() => {
    for (const detail of [1, 2]) {
      lastContinue?.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
      );
    }
  });
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(putDeck).toHaveBeenCalledTimes(2);
  expect(putDeck.mock.calls[1]?.[0]).toMatchObject({ status: 'finished', endedAt: T });
  dispatchClick(buttonByText(el, 'Another deck'), 1);
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Basic drill');
  const next95 = buildBasicDeck({ size: 20, schedules: session.schedules, now: T, seed: 95 });
  expect(shownCodes(el)).toEqual(codesOf(next95[0] as BasicDeckCard));

  // A failed finished write is logged and the summary still shows (A-4).
  error.mockClear();
  const failingEnd = createMemoryProgressStore();
  el = mount(
    inProvider(
      {
        ...failingEnd,
        putDeck: (record) =>
          record.status === 'finished' ? Promise.reject(diskFull) : failingEnd.putDeck(record),
      },
      <BasicDrill seeds={seedsOf(96)} />,
    ),
  );
  await settle();
  await playTiers(el, basicDeckOf(96), 96, (card) => tierOf(card.hand));
  expect(error).toHaveBeenCalledExactlyOnceWith('Deck progress could not be saved', diskFull);
  expect(figure(el, 'Correct')).toBe('20');

  // Another deck queues its writes behind the finished deck's last writes (D-4).
  const ordered = createMemoryProgressStore();
  const calls: string[] = [];
  let hold = Promise.resolve();
  let release = (): void => undefined;
  el = mount(
    inProvider(
      {
        ...ordered,
        putDeck: async (record) => {
          calls.push(`deck ${record.id} ${record.status}`);
          await hold;
          await ordered.putDeck(record);
        },
        writeSlot: async (slot, value) => {
          const { deckId: id, position } = value as { deckId: string; position: number };
          calls.push(`slot ${id} ${String(position)}`);
          await hold;
          await ordered.writeSlot(slot, value);
        },
      },
      <BasicDrill seeds={seedsOf(97, 98)} />,
    ),
  );
  await settle();
  const deck7 = basicDeckOf(97);
  await playTiers(el, deck7.slice(0, 19), 97, (card) => tierOf(card.hand));
  // From the 20th answer on, every deck and slot write is held.
  hold = new Promise<void>((resolve) => {
    release = resolve;
  });
  click(buttonByText(el, TIER_NAMES[tierOf((deck7[19] as BasicDeckCard).hand)]));
  await settle();
  click(buttonByText(el, 'Continue'));
  await settle();
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  const old = 'deck-1767225600000-97';
  const next = 'deck-1767225600000-98';
  expect(el.querySelector('h1')?.textContent).toBe('Basic drill');
  expect(calls.at(-1)).toBe(`slot ${old} 20`);
  release();
  await settle();
  expect(calls.slice(-4)).toEqual([
    `slot ${old} 20`,
    `deck ${old} finished`,
    `deck ${next} in-progress`,
    `slot ${next} 0`,
  ]);
}, 30_000);

// TASK-7.5 SPEC-14: retry cards in the deck run.

it('retry cards in a deck run', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const deck = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: 101 });
  const first = deck[0] as BasicDeckCard;
  const retries = addRetry(deck, [], 0, true, 101);
  const tierAt = (i: number) => TIER_NAMES[tierOf((deck[i] as BasicDeckCard).hand)];
  /** Card 0 Wrong, cards 1–3 Correct: the retry is shown next. */
  async function playToRetry(el: HTMLElement): Promise<void> {
    for (let i = 0; i < 4; i++) {
      click(buttonByText(el, i === 0 ? TIER_NAMES[wrongTier(first.hand)] : tierAt(i)));
      await settle();
      click(buttonByText(el, 'Continue'));
      await settle();
    }
    expect(shownCodes(el)).toEqual(codesOf((retries[0] as DeckRetry<BasicDeckCard>).card));
  }

  // A failed write of the Wrong answer still adds its retry (A-6).
  const failing = createMemoryProgressStore();
  let el = mount(
    inProvider(
      { ...failing, addAnswer: () => Promise.reject(new Error('disk full')) },
      <BasicDrill seeds={seedsOf(101)} deckSize={10} />,
    ),
  );
  await settle();
  await playToRetry(el);
  expect(progressOf(el)?.textContent).toBe('4 / 11');

  // Outside a provider retries still happen.
  el = mount(<BasicDrill seeds={seedsOf(101)} deckSize={10} />);
  await playToRetry(el);
  expect(progressOf(el)?.textContent).toBe('4 / 11');

  // In a provider: the slot holds the retry; a retry answer writes no schedule; a double tap stores one record.
  const memory = createMemoryProgressStore();
  const putEntry = vi.fn(memory.putEntry);
  el = mount(
    inProvider({ ...memory, putEntry }, <BasicDrill seeds={seedsOf(101, 102)} deckSize={10} />),
  );
  await settle();
  const record = startDeckRecord('basic', 10, T, 101);
  click(buttonByText(el, TIER_NAMES[wrongTier(first.hand)]));
  await settle();
  const slot = (await memory.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck;
  expect(slot).toEqual(unfinishedDeckOf(record, deck, 1, retries));
  expect(slot.retries.map((r) => r.index)).toEqual([4]);
  click(buttonByText(el, 'Continue'));
  await settle();
  for (let i = 1; i < 4; i++) {
    click(buttonByText(el, tierAt(i)));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  const schedulesBefore = await memory.readEntries('schedules');
  expect(putEntry).toHaveBeenCalledTimes(4);
  click(buttonByText(el, TIER_NAMES[tierOf(first.hand)]));
  click(buttonByText(el, TIER_NAMES[wrongTier(first.hand)]));
  await settle();
  expect(putEntry).toHaveBeenCalledTimes(4);
  expect(await memory.readEntries('schedules')).toEqual(schedulesBefore);
  const answers = await memory.readAnswers();
  expect(answers).toHaveLength(5);
  expect(answers[4]).toMatchObject({ hand: first.hand, grade: 'correct', retry: true });
  expect(answers.slice(0, 4).map((a) => a.retry)).toEqual([false, false, false, false]);
  expect(await memory.readSlot('unfinishedDeck')).toEqual(
    unfinishedDeckOf(record, deck, 5, retries),
  );

  // "Another deck" starts with no retries.
  click(buttonByText(el, 'Continue'));
  await settle();
  for (let i = 4; i < 10; i++) {
    click(buttonByText(el, tierAt(i)));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  expect(progressOf(el)?.textContent).toBe('11 / 11');
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  expect(progressOf(el)?.textContent).toBe('0 / 10');
  expect(await memory.readSlot('unfinishedDeck')).toMatchObject({
    deckId: 'deck-1767225600000-102',
    position: 0,
    retries: [],
  });
}, 30_000);

// TASK-7.6 SPEC-08: session tracking of the resumable deck and resumed-run edge cases.

it('resuming a deck', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const memory = createMemoryProgressStore();
  let failing = false;
  const store: ProgressStore = {
    ...memory,
    addAnswer: (record) =>
      failing ? Promise.reject(new Error('disk full')) : memory.addAnswer(record),
    putDeck: vi.fn(memory.putDeck),
    writeSlot: vi.fn(memory.writeSlot),
  };
  const held: { unfinished: ResumableDeck | null } = { unfinished: null };
  function UnfinishedProbe(): null {
    const { unfinished } = useContext(StoredProgressContext);
    useEffect(() => {
      held.unfinished = unfinished;
    });
    return null;
  }
  const seeds = seedsOf(1, 2, 3);
  const routes = ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> } : route,
  );
  history.replaceState(null, '', '/#/basic');
  const el = mount(
    inProvider(
      store,
      <>
        <UnfinishedProbe />
        <App routes={routes} />
      </>,
    ),
  );
  await settle();
  const linkByText = (text: string) =>
    [...el.querySelectorAll('a')].find((a) => a.textContent === text);
  const detail = () => el.querySelector('#home-resume-detail')?.textContent;
  const tierOfShown = () => {
    const [a = '', b = ''] = shownCodes(el) as string[];
    const suited = a.charAt(1) === b.charAt(1) ? 's' : 'o';
    return TIER_NAMES[
      tierOf(a.charAt(0) + b.charAt(0) + (a.charAt(0) === b.charAt(0) ? '' : suited))
    ];
  };
  async function answerShown(): Promise<void> {
    click(buttonByText(el, tierOfShown()));
    await settle();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  async function open(text: string): Promise<void> {
    click(linkByText(text));
    await settle();
  }

  // After 1 answer and Back to Home, Home offers the deck without a relaunch.
  await answerShown();
  await open('Back to Home');
  expect(el.querySelector('.resume-deck a')?.textContent).toBe('Resume deck');
  expect(detail()).toBe('Basic · 19 cards left');

  // Opening Basic drill again starts a new deck: no entry until it has an answer (TASK-7.9: Yes discards the first deck).
  await open('Basic drill');
  click(buttonByText(el, 'Yes, discard it'));
  await settle();
  await open('Back to Home');
  expect(el.querySelector('.resume-deck')).toBeNull();
  await open('Basic drill');
  await answerShown();
  await open('Back to Home');
  expect(detail()).toBe('Basic · 19 cards left');
  expect(held.unfinished?.record.id).toBe('deck-1767225600000-3');

  // A resumed run writes no record or slot at mount.
  vi.mocked(store.putDeck).mockClear();
  vi.mocked(store.writeSlot).mockClear();
  vi.mocked(Date.now).mockReturnValue(T + 5000);
  await open('Resume deck');
  expect(location.hash).toBe('#/resume');
  expect(progressOf(el)?.textContent).toBe('1 / 20');
  const deck3 = basicDeckOf(3);
  expect(shownCodes(el)).toEqual(codesOf(deck3[1] as BasicDeckCard));
  expect(store.putDeck).not.toHaveBeenCalled();
  expect(store.writeSlot).not.toHaveBeenCalled();

  // A failed answer write leaves the resumable deck unchanged.
  const before = held.unfinished;
  failing = true;
  await answerShown();
  failing = false;
  expect(held.unfinished).toBe(before);
  expect(held.unfinished?.position).toBe(1);
  expect(store.writeSlot).not.toHaveBeenCalled();

  // Played to the end: the finished record keeps its startedAt.
  for (let i = 2; i < 20; i++) await answerShown();
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(held.unfinished).toBeNull();
  const decks = (await memory.readDecks()) as unknown as DeckRecord[];
  expect(decks.find((d) => d.id === 'deck-1767225600000-3')).toEqual({
    ...startDeckRecord('basic', 20, T, 3),
    status: 'finished',
    endedAt: T + 5000,
  });

  // Another deck after a resumed deck starts a new deck.
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  expect(progressOf(el)?.textContent).toBe('0 / 20');
  // The resume screen's drill draws the app's seeds; the new deck starts now.
  expect(await memory.readSlot('unfinishedDeck')).toMatchObject({
    deckId: expect.stringMatching(/^deck-1767225605000-\d+$/) as unknown,
    position: 0,
  });

  // #/resume with nothing to resume shows Home.
  history.replaceState(null, '', '/#/resume');
  const home = mount(inProvider(createMemoryProgressStore(), <App routes={routes} />));
  expect(home.querySelector('h1')?.textContent).toBe('LimitFlash');
  expect(home.querySelectorAll('nav[aria-label="Activities"] a')).toHaveLength(7);
  expect(home.querySelector('.resume-deck')).toBeNull();
}, 30_000);

// TASK-7.7 SPEC-07: ending a deck early.

it('ending a deck early', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const diskFull = new Error('disk full');
  const summaryCount = (el: HTMLElement) => el.querySelector('h1')?.nextElementSibling?.textContent;
  const finishedOf = async (store: ProgressStore) =>
    ((await store.readDecks()) as unknown as DeckRecord[]).filter((d) => d.status === 'finished');

  // (a) End deck while the answer is saving: the deck ends once it is stored, without its feedback (A-3).
  const memory = createMemoryProgressStore();
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const writes: string[] = [];
  const spying: ProgressStore = {
    ...memory,
    addAnswer: async (record) => {
      writes.push('addAnswer');
      await held;
      await memory.addAnswer(record);
    },
    putEntry: async (store, key, value) => {
      writes.push(`putEntry ${store}`);
      await memory.putEntry(store, key, value);
    },
    writeSlot: async (slot, value) => {
      writes.push('writeSlot');
      await memory.writeSlot(slot, value);
    },
    putDeck: async (record) => {
      writes.push(`putDeck ${record.status}`);
      await memory.putDeck(record);
    },
  };
  const deckA = basicDeckOf(111);
  let el = mount(inProvider(spying, <BasicDrill seeds={seedsOf(111)} />));
  await settle();
  writes.length = 0;
  click(buttonByText(el, 'Premium'));
  click(buttonByText(el, 'End deck'));
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Basic drill');
  expect(status(el)).toBeNull();
  release();
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(summaryCount(el)).toBe('1 / 20');
  expect(countedOf(el)).toBe(1);
  expect(status(el)).toBeNull();
  expect(el.querySelector('section[aria-label="Feedback"]')).toBeNull();
  expect(writes).toEqual(['addAnswer', 'putEntry schedules', 'writeSlot', 'putDeck finished']);
  const firstA = deckA[0] as BasicDeckCard;
  expect(await memory.readAnswers()).toHaveLength(1);
  expect([...(await memory.readEntries('schedules')).keys()]).toEqual([cardKey(firstA.hand, null)]);
  expect(await finishedOf(memory)).toHaveLength(1);

  // (b) The same with a rejected answer write: logged, still counted, and the deck still finishes.
  const rejecting = createMemoryProgressStore();
  el = mount(
    inProvider(
      { ...rejecting, addAnswer: () => Promise.reject(diskFull) },
      <BasicDrill seeds={seedsOf(112)} />,
    ),
  );
  await settle();
  click(buttonByText(el, 'Premium'));
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(error).toHaveBeenCalledWith('Answer could not be saved', diskFull);
  expect(summaryCount(el)).toBe('1 / 20');
  expect(countedOf(el)).toBe(1);
  expect(await rejecting.readAnswers()).toHaveLength(0);
  expect(await finishedOf(rejecting)).toHaveLength(1);

  // (c) Right after a Wrong answer's feedback shows, its new retry is dropped.
  const deckC = basicDeckOf(113);
  el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(113)} />));
  await settle();
  click(buttonByText(el, TIER_NAMES[wrongTier((deckC[0] as BasicDeckCard).hand)]));
  await settle();
  expect(progressOf(el)?.textContent).toBe('1 / 21');
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(summaryCount(el)).toBe('1 / 20');
  expect(figure(el, 'Wrong')).toBe('1');
  expect(el.querySelector('ul.retry-cards')).toBeNull();

  // (d) Outside a provider: the summary shows and nothing is stored (A-5).
  el = mount(<BasicDrill seeds={seedsOf(114)} />);
  const deckD = basicDeckOf(114);
  for (const card of deckD.slice(0, 2)) {
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    click(buttonByText(el, 'Continue'));
  }
  click(buttonByText(el, 'End deck'));
  expect(summaryCount(el)).toBe('2 / 20');
  expect(figure(el, 'Correct')).toBe('2');

  // (e) A resumed deck ended at once: its 5 session answers count and the record keeps its startedAt.
  const startedAt = T - 60_000;
  const resumedRecord = startDeckRecord('basic', 20, startedAt, 115);
  const deckE = buildBasicDeck({ size: 20, schedules: new Map(), now: startedAt, seed: 115 });
  const earlier = deckE.slice(0, 5).map((card, i) =>
    buildAnswerRecord({
      mode: 'basic',
      hand: card.hand,
      cards: card.cards,
      spot: null,
      answer: i === 0 ? wrongTier(card.hand) : tierOf(card.hand),
      answerMs: 800,
      answeredAt: startedAt + i,
      deckId: resumedRecord.id,
      lessonId: null,
    }),
  );
  const resumedStore = createMemoryProgressStore();
  await resumedStore.putDeck(resumedRecord);
  const resume = resumableOf(resumedRecord, 115, deckE, [], 5) as Extract<
    ResumableDeck,
    { readonly mode: 'basic' }
  >;
  el = mount(
    <StoredProgressProvider store={resumedStore} answers={earlier} schedules={new Map()}>
      <BasicDrill seeds={seedsOf()} resume={resume} />
    </StoredProgressProvider>,
  );
  await settle();
  expect(progressOf(el)?.textContent).toBe('5 / 20');
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(summaryCount(el)).toBe('5 / 20');
  expect(countedOf(el)).toBe(5);
  expect(figure(el, 'Wrong')).toBe('1');
  expect(await resumedStore.readDecks()).toEqual([
    { ...resumedRecord, status: 'finished', endedAt: T },
  ]);

  // (f) Another deck after End deck starts at 0 / 20, its record put after the ended deck's finished record.
  const ordered = createMemoryProgressStore();
  const putDeck = vi.fn(ordered.putDeck);
  el = mount(inProvider({ ...ordered, putDeck }, <BasicDrill seeds={seedsOf(116, 117)} />));
  await settle();
  click(buttonByText(el, 'End deck'));
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Basic drill');
  expect(progressOf(el)?.textContent).toBe('0 / 20');
  expect(putDeck.mock.calls.map(([record]) => `${record.id} ${record.status}`)).toEqual([
    'deck-1767225600000-116 in-progress',
    'deck-1767225600000-116 finished',
    'deck-1767225600000-117 in-progress',
  ]);

  // (g) A failed finished-record write is logged and the summary stays.
  error.mockClear();
  const failingEnd = createMemoryProgressStore();
  el = mount(
    inProvider(
      {
        ...failingEnd,
        putDeck: (record) =>
          record.status === 'finished' ? Promise.reject(diskFull) : failingEnd.putDeck(record),
      },
      <BasicDrill seeds={seedsOf(118)} />,
    ),
  );
  await settle();
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(error).toHaveBeenCalledExactlyOnceWith('Deck progress could not be saved', diskFull);
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(summaryCount(el)).toBe('0 / 20');
});

// TASK-7.13: a new deck takes the Settings deck size once, when it starts.

let changeDeckSize: (size: DeckSize) => void = () => undefined;
function SettingsProbe(): null {
  const { setDeckSize } = useContext(StoredSettingsContext);
  useEffect(() => {
    changeDeckSize = setDeckSize;
  });
  return null;
}

function withSettings(store: ProgressStore, deckSize: DeckSize, drill: ReactNode): ReactNode {
  return (
    <StoredSettingsProvider store={store} loaded={{ deckSize, timer: 'off' }}>
      <SettingsProbe />
      {inProvider(store, drill)}
    </StoredSettingsProvider>
  );
}

it('a deck size change while a deck is mounted applies only to the next deck', async () => {
  const store = createMemoryProgressStore();
  const el = mount(withSettings(store, 20, <BasicDrill seeds={seedsOf(141, 142)} />));
  await settle();
  expect(progressOf(el)?.textContent).toBe('0 / 20');
  const card = basicDeckOf(141)[0] as BasicDeckCard;
  click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
  await settle();
  act(() => changeDeckSize(30));
  await settle();
  expect(progressOf(el)?.textContent).toBe('1 / 20');
  expect(await store.readDecks()).toMatchObject([{ size: 20 }]);

  click(buttonByText(el, 'End deck'));
  dispatchClick(buttonByText(el, 'Another deck'), 0);
  await settle();
  expect(progressOf(el)?.textContent).toBe('0 / 30');
  expect(await store.readSlot('settings')).toEqual({ deckSize: 30, timer: 'off' });
});

it('an explicit deckSize prop overrides the Settings deck size', async () => {
  const store = createMemoryProgressStore();
  const el = mount(withSettings(store, 50, <BasicDrill seeds={seedsOf(143)} deckSize={10} />));
  await settle();
  expect(progressOf(el)?.textContent).toBe('0 / 10');
  expect(await store.readDecks()).toMatchObject([{ size: 10 }]);
});
