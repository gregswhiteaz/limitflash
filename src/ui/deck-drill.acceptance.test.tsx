// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, legalAnswers, type Answer } from '../core/answer/answer';
import { formatCard, makeCard } from '../core/cards/cards';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { gradeAdvanced } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import type { CardSchedule } from '../core/schedule/schedule';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.15 AC#1–AC#4: the drill routes play stored decks.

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

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const firstAdvancedAnswer = (el: HTMLElement) =>
  el.querySelector('[role="group"][aria-label="Your action"] button');

it('starting an Advanced or a Basic drill stores a deck record with its id, mode, size 20, start time, no end time and status in-progress', async () => {
  for (const mode of ['advanced', 'basic'] as const) {
    const store = createMemoryProgressStore();
    const seeds = seedsOf(4242);
    mount(
      <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
        {mode === 'advanced' ? <AdvancedDrill seeds={seeds} /> : <BasicDrill seeds={seeds} />}
      </StoredProgressProvider>,
    );
    await settle();
    expect(await store.readDecks(), mode).toEqual([
      {
        schemaVersion: 1,
        id: 'deck-1767225600000-4242',
        mode,
        size: 20,
        startedAt: 1767225600000,
        endedAt: null,
        status: 'in-progress',
      },
    ]);
  }
});

it('an answer record holding the deck id is stored before its feedback renders', async () => {
  for (const mode of ['basic', 'advanced'] as const) {
    const memory = createMemoryProgressStore();
    const events: string[] = [];
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const store: ProgressStore = {
      ...memory,
      addAnswer: async (record) => {
        await held;
        await memory.addAnswer(record);
        events.push('answer stored');
      },
    };
    const el = mount(
      <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
        {mode === 'advanced' ? (
          <AdvancedDrill seeds={seedsOf(7)} />
        ) : (
          <BasicDrill seeds={seedsOf(7)} />
        )}
      </StoredProgressProvider>,
    );
    await settle();
    const observer = new MutationObserver(() => {
      if (status(el) !== null && !events.includes('feedback rendered')) {
        events.push('feedback rendered');
      }
    });
    observer.observe(el, { childList: true, subtree: true });

    click(mode === 'advanced' ? firstAdvancedAnswer(el) : buttonByText(el, 'Premium'));
    await settle();
    expect(status(el), mode).toBeNull();
    expect(await memory.readAnswers(), mode).toEqual([]);

    release();
    await settle();
    observer.disconnect();
    expect(status(el), mode).not.toBeNull();
    expect(events, mode).toEqual(['answer stored', 'feedback rendered']);
    const answers = await memory.readAnswers();
    const decks = (await memory.readDecks()) as { id: string }[];
    expect(answers, mode).toHaveLength(1);
    expect(decks, mode).toHaveLength(1);
    expect(answers[0]?.deckId, mode).toBe(decks[0]?.id);
    expect(answers[0]?.mode, mode).toBe(mode);
  }
});

it('three answered cards are still stored with the deck id after the page closes', async () => {
  const factory = new IDBFactory();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(31)} />
    </StorageGate>,
  );
  await settle();
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 31 });
  for (let i = 0; i < 3; i++) {
    expect(shownCodes(el)).toEqual(codesOf(deck[i] as BasicDeckCard));
    click(buttonByText(el, 'Strong'));
    await settle();
    expect(status(el)).not.toBeNull();
    click(buttonByText(el, 'Continue'));
    await settle();
  }
  cleanup();

  const reopened = openProgressStore(factory);
  const answers = await reopened.readAnswers();
  const decks = (await reopened.readDecks()) as { id: string }[];
  expect(decks).toHaveLength(1);
  expect(answers).toHaveLength(3);
  for (const answer of answers) expect(answer.deckId).toBe(decks[0]?.id);
  expect(answers.map((a) => a.hand)).toEqual(deck.slice(0, 3).map((c) => c.hand));
  reopened.close();
});

/** 50 level-1 AA UTG unopened answers: the oldest 6 Wrong (Fold), then 44 Correct (Raise). */
const FIXTURE: AnswerRecord[] = Array.from({ length: 50 }, (_, i) =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: i < 6 ? 'fold' : 'raise',
    answerMs: 1000,
    answeredAt: T - 1000 + i,
    deckId: 'd',
    lessonId: null,
  }),
);

it('one more Correct level-1 answer in the session unlocks level 2 for the next Advanced deck', async () => {
  expect(FIXTURE.filter((r) => r.grade === 'correct')).toHaveLength(44);
  expect(FIXTURE[0]?.grade).toBe('wrong');
  expect(unlockedLevels(FIXTURE)).toEqual([1]);

  const S1 = 1;
  const deck1 = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: S1,
  });
  const first = deck1[0] as AdvancedDeckCard;
  const correct = legalAnswers(first.spot).find(
    (a) => gradeAdvanced(first.spot, first.hand, a).grade === 'correct',
  );
  expect(correct).toBeDefined();
  // Precondition: the first answer (Fold) to card 1 is not Wrong, so no card of this deck is due again at T.
  const second = deck1[1] as AdvancedDeckCard;
  expect(
    gradeAdvanced(second.spot, second.hand, legalAnswers(second.spot)[0] as Answer).grade,
  ).not.toBe('wrong');

  let session: { answers: readonly AnswerRecord[]; schedules: ReadonlyMap<string, CardSchedule> } =
    { answers: [], schedules: new Map() };
  function Probe(): null {
    session = {
      answers: useContext(StoredAnswersContext),
      schedules: useContext(StoredProgressContext).schedules,
    };
    return null;
  }
  const store = createMemoryProgressStore();
  const answered = vi.fn<(answered: AdvancedAnswered) => void>();
  const tree = (drillKey: string, seeds: () => number) => (
    <StoredProgressProvider store={store} answers={FIXTURE} schedules={new Map()}>
      <Probe />
      <AdvancedDrill key={drillKey} seeds={seeds} onAnswered={answered} />
    </StoredProgressProvider>
  );

  const el = mount(tree('first', seedsOf(S1)));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(first));
  expect(first.spot.situation).toBe('unopened');
  click(buttonByText(el, ANSWER_NAMES[correct ?? 'fold']));
  await settle();
  expect(status(el)).not.toBeNull();
  expect(answered.mock.calls[0]?.[0].card).toEqual(first);
  expect(answered.mock.calls[0]?.[0].record.grade).toBe('correct');
  expect(session.answers).toHaveLength(51);
  expect(unlockedLevels(session.answers)).toEqual([1, 2]);

  // The current deck's cards do not change.
  click(buttonByText(el, 'Continue'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(deck1[1] as AdvancedDeckCard));
  click(firstAdvancedAnswer(el));
  await settle();
  expect(answered.mock.calls[1]?.[0].card).toEqual(deck1[1]);

  // Back to Home, then Advanced drill again: a new deck from the refreshed session.
  const oracle = (seed: number) =>
    buildAdvancedDeck({ size: 20, schedules: session.schedules, unlocked: [1, 2], now: T, seed });
  let S2 = 0;
  while (S2 < 1000 && (oracle(S2)[0] as AdvancedDeckCard).spot.situation !== 'limpers') S2 += 1;
  const next = oracle(S2)[0] as AdvancedDeckCard;
  expect(next.spot.situation).toBe('limpers');

  act(() => root?.render(tree('second', seedsOf(S2))));
  await settle();
  click(buttonByText(el, 'Yes, discard it'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(next));
  click(firstAdvancedAnswer(el));
  await settle();
  expect(answered.mock.calls[2]?.[0].card).toEqual(next);
  expect(session.answers).toHaveLength(53);
}, 30_000);
