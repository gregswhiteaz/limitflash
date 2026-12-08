// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../core/answer/answer';
import { formatCard, makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { priorActionFor } from '../core/deal/advanced-card';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { startDeckRecord, unfinishedDeckOf } from '../core/deck/deck-record';
import { resumableOf, type ResumableDeck } from '../core/deck/resume';
import { DEFAULT_FOCUS_FILTER } from '../core/focus/focus-filter';
import { gradeAdvanced, gradeText } from '../core/grade/grade';
import { createRandom } from '../core/random/random';
import { TIME_OUT_GRADE } from '../core/record/answer-record';
import { cardKey } from '../core/schedule/schedule';
import type { Settings } from '../core/settings/settings';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { AdvancedDecks, AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import type { Clock } from './countdown';
import { StorageGate } from './StorageGate';

// TASK-10.4 (REQ-008.1, REQ-033.2, REQ-034.1, REQ-034.2): with the answer timer on, each deck card counts down from
// when it is shown and is stored as timed out at zero; with it Off nothing changes.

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

/** Lets the store and React finish their queued work (real timers; the fake clock does not move). */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A manual clock: time moves only in `advance`, which fires each due timer in order, one act each. */
function fakeClock(): Clock & { advance(ms: number): void; pending(): number } {
  let now = 0;
  let nextId = 1;
  const timers = new Map<number, { readonly at: number; readonly fn: () => void }>();
  return {
    now: () => now,
    setTimeout: (fn, ms) => {
      const id = nextId++;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout: (id) => {
      timers.delete(id);
    },
    pending: () => timers.size,
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers].filter(([, t]) => t.at <= end).sort(([, a], [, b]) => a.at - b.at);
        const first = due[0];
        if (first === undefined) break;
        const [id, timer] = first;
        timers.delete(id);
        now = timer.at;
        act(() => timer.fn());
      }
      now = end;
    },
  };
}

const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return () => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  };
};

const timerText = (el: HTMLElement) => el.querySelector('[role="timer"]')?.textContent;
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const tierButtons = (el: HTMLElement) => [
  ...el.querySelectorAll('[role="group"][aria-labelledby="basic-prompt"] button'),
];
const answerButtons = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];
const lines = (el: HTMLElement) =>
  [...el.querySelectorAll('section[aria-label="Feedback"] dl.feedback-lines > div')].map((d) => [
    d.querySelector('dt')?.textContent,
    d.querySelector('dd')?.textContent,
  ]);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** A keyboard-style click (detail 0), which tap guards always let through. */
function keyClick(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => {
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
  });
}

async function seed(factory: IDBFactory, settings?: Settings): Promise<void> {
  if (settings === undefined) return;
  const store = openProgressStore(factory);
  await store.writeSlot('settings', settings as unknown as StoredValue);
  store.close();
}

async function storedAnswers(factory: IDBFactory) {
  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  reader.close();
  return answers;
}

/** The drill inside a StorageGate over `factory`, settled. */
async function launch(factory: IDBFactory, drill: ReactNode): Promise<HTMLElement> {
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>{drill}</StorageGate>,
  );
  await settle();
  return el;
}

const chartAnswerOf = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;
const basicDeckOf = (size: 10 | 20) =>
  buildBasicDeck({ size, schedules: new Map(), now: T, seed: S });
const advancedDeckOf = (size: 10 | 20) =>
  buildAdvancedDeck({ size, schedules: new Map(), unlocked: [1], now: T, seed: S });

it('a 3 s Basic card shows 3, then 2, then 1 whole seconds left', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '3s' });
  const clock = fakeClock();
  const el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);

  expect(el.querySelector('.deck-progress [role="timer"]')).not.toBeNull();
  expect(el.querySelector('[role="timer"]')?.className).toBe('countdown');
  const steps: [number, string][] = [
    [0, '3 s left'],
    [999, '3 s left'],
    [1, '2 s left'],
    [999, '2 s left'],
    [1, '1 s left'],
    [999, '1 s left'],
  ];
  for (const [ms, text] of steps) {
    clock.advance(ms);
    expect(timerText(el)).toBe(text);
    expect(tierButtons(el)).toHaveLength(5);
    expect(status(el)).toBeUndefined();
  }
});

it('a 5 s Advanced countdown starts when each card is shown, not when the screen opened', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 20, timer: '5s' });
  const clock = fakeClock();
  const deck = advancedDeckOf(20);
  const [card1, card2] = deck as [AdvancedDeckCard, AdvancedDeckCard];
  let el = await launch(factory, <AdvancedDrill seeds={seedsOf(S)} clock={clock} />);

  expect(shownCodes(el)).toEqual(codesOf(card1));
  click(buttonByText(el, ANSWER_NAMES[chartAnswerOf(card1)]));
  await settle();
  expect(status(el)).toBeDefined();
  clock.advance(4000);
  keyClick(buttonByText(el, 'Continue'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(card2));
  expect(timerText(el)).toBe('5 s left');
  clock.advance(4999);
  expect(timerText(el)).toBe('1 s left');
  expect(status(el)).toBeUndefined();
  clock.advance(1);
  await settle();
  expect(status(el)).toBe(gradeText(TIME_OUT_GRADE));
  expect(lines(el)[0]).toEqual(['Your answer', "Time's up"]);
  cleanup();

  // A stored unfinished deck: the discard question stays open 4 s before the new deck's card 1 shows.
  const other = new IDBFactory();
  await seed(other, { deckSize: 20, timer: '5s' });
  const record = startDeckRecord('advanced', 20, T, 7);
  const cards = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: 7,
  });
  const store = openProgressStore(other);
  await store.putDeck(record);
  await store.writeSlot(
    'unfinishedDeck',
    unfinishedDeckOf(record, cards, 5) as unknown as StoredValue,
  );
  store.close();
  const later = fakeClock();
  el = await launch(other, <AdvancedDrill seeds={seedsOf(S)} clock={later} />);
  expect(el.querySelector('h1')?.textContent).toBe('Discard the unfinished deck?');
  later.advance(4000);
  keyClick(buttonByText(el, 'Yes, discard it'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(card1));
  expect(timerText(el)).toBe('5 s left');
  later.advance(4999);
  expect(timerText(el)).toBe('1 s left');
  expect(status(el)).toBeUndefined();
}, 30_000);

const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };
const AA_UTG: AdvancedDeckCard = {
  spot: UTG_UNOPENED,
  hand: 'AA',
  cards: [makeCard(12, 3), makeCard(12, 2)],
  prior: priorActionFor(UTG_UNOPENED, createRandom(1)),
  key: cardKey('AA', UTG_UNOPENED),
  origin: 'new',
};

it('an Advanced AA UTG unopened card stores Time-out, Wrong, not Major, timed out', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 20, timer: '3s' });
  const cards = advancedDeckOf(20).map((c, i) => (i === 5 ? AA_UTG : c));
  const record = startDeckRecord('advanced', 20, T, S);
  const resume = resumableOf(record, S, cards, [], 5) as Extract<
    ResumableDeck,
    { mode: 'advanced' }
  >;
  const clock = fakeClock();
  const el = await launch(factory, <AdvancedDrill resume={resume} clock={clock} />);
  expect(shownCodes(el)).toEqual(codesOf(AA_UTG));
  clock.advance(2999);
  expect(timerText(el)).toBe('1 s left');
  clock.advance(1);
  await settle();

  const answers = await storedAnswers(factory);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({
    answer: 'Time-out',
    grade: 'wrong',
    major: false,
    timedOut: true,
    answerMs: 3000,
    mode: 'advanced',
    hand: 'AA',
    spot: { seat: 'UTG', situation: 'unopened' },
    deckId: record.id,
  });
  expect(status(el)).toBe('Wrong');
  expect(el.textContent).not.toContain('Major');
}, 30_000);

it('a Basic card that times out stores Time-out, Wrong and not Major', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '3s' });
  const clock = fakeClock();
  const el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);
  const card1 = basicDeckOf(10)[0] as BasicDeckCard;
  clock.advance(3000);
  await settle();

  const answers = await storedAnswers(factory);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({
    answer: 'Time-out',
    grade: 'wrong',
    major: false,
    timedOut: true,
    spot: null,
    mode: 'basic',
    hand: card1.hand,
    answerMs: 3000,
  });
  expect(status(el)).toBe('Wrong');
}, 30_000);

it('answering at 2 s of 5 s stops the countdown and records no time-out', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 20, timer: '5s' });
  const clock = fakeClock();
  const card1 = advancedDeckOf(20)[0] as AdvancedDeckCard;
  const el = await launch(factory, <AdvancedDrill seeds={seedsOf(S)} clock={clock} />);
  const answer = chartAnswerOf(card1);

  clock.advance(2000);
  expect(timerText(el)).toBe('3 s left');
  click(buttonByText(el, ANSWER_NAMES[answer]));
  await settle();
  expect(el.querySelector('[role="timer"]')).toBeNull();
  expect(status(el)).toBe(gradeText(gradeAdvanced(card1.spot, card1.hand, answer)));
  expect(clock.pending()).toBe(0);

  clock.advance(10_000);
  await settle();
  const answers = await storedAnswers(factory);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({
    timedOut: false,
    answerMs: 2000,
    answer,
    hand: card1.hand,
  });
  expect(el.textContent).not.toContain("Time's up");
  expect(el.querySelector('[role="timer"]')).toBeNull();
}, 30_000);

it('with the timer Off no countdown shows and the card never times out', async () => {
  for (const settings of [{ deckSize: 10, timer: 'off' } as const, undefined]) {
    for (const drill of ['basic', 'advanced'] as const) {
      const factory = new IDBFactory();
      await seed(factory, settings);
      const clock = fakeClock();
      const el = await launch(
        factory,
        drill === 'basic' ? (
          <BasicDrill seeds={seedsOf(S)} clock={clock} />
        ) : (
          <AdvancedDrill seeds={seedsOf(S)} clock={clock} />
        ),
      );
      const label = `${drill}, ${settings === undefined ? 'no settings' : 'Off'}`;
      clock.advance(60_000);
      await settle();
      expect(el.querySelector('[role="timer"]'), label).toBeNull();
      expect(el.querySelector('.countdown'), label).toBeNull();
      expect(status(el), label).toBeUndefined();
      expect(drill === 'basic' ? tierButtons(el) : answerButtons(el), label).not.toHaveLength(0);
      expect(await storedAnswers(factory), label).toHaveLength(0);
      expect(clock.pending(), label).toBe(0);
    }
  }
}, 30_000);

it("a time-out shows Time's up feedback in Basic, Advanced and Focus decks", async () => {
  // Basic.
  let factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '3s' });
  let clock = fakeClock();
  let el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);
  const basic = basicDeckOf(10)[0] as BasicDeckCard;
  clock.advance(3000);
  await settle();
  expect(lines(el)).toEqual([
    ['Your pick', "Time's up"],
    ["Hand's tier", TIER_NAMES[tierOf(basic.hand)]],
  ]);
  expect(status(el)).toBe('Wrong');
  // One card answered; the Wrong time-out adds its retry card to the total (spec §7, TASK-7.5).
  expect(progress(el)).toBe('1 / 11');
  expect(tierButtons(el)).toHaveLength(0);

  // Advanced and Focus: one AdvancedDecks each, with onAnswered called once with the time-out grade (A-3).
  for (const filter of [undefined, DEFAULT_FOCUS_FILTER]) {
    factory = new IDBFactory();
    await seed(factory, { deckSize: 10, timer: '3s' });
    clock = fakeClock();
    const onAnswered = vi.fn<(answered: AdvancedAnswered) => void>();
    el = await launch(
      factory,
      <AdvancedDecks seeds={seedsOf(S)} filter={filter} onAnswered={onAnswered} clock={clock} />,
    );
    const label = filter === undefined ? 'Advanced' : 'Focus';
    expect(el.querySelector('h1')?.textContent, label).toBe(`${label} drill`);
    clock.advance(3000);
    await settle();
    expect(lines(el)[0], label).toEqual(['Your answer', "Time's up"]);
    expect(status(el), label).toBe('Wrong');
    expect(el.textContent, label).not.toContain('Major');
    expect(el.querySelector('[aria-pressed="true"]'), label).toBeNull();
    expect(el.querySelector('.chart-grid'), label).not.toBeNull();
    expect(progress(el), label).toBe('1 / 11');
    expect(onAnswered, label).toHaveBeenCalledTimes(1);
    expect(onAnswered.mock.calls[0]?.[0].grade, label).toEqual(TIME_OUT_GRADE);
    expect(onAnswered.mock.calls[0]?.[0].record, label).toMatchObject({
      answer: 'Time-out',
      timedOut: true,
      mode: filter === undefined ? 'advanced' : 'focus',
    });
  }
}, 30_000);

it('each new card restarts the countdown and feedback shows none', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '10s' });
  const clock = fakeClock();
  const [card1, card2] = basicDeckOf(10) as [BasicDeckCard, BasicDeckCard];
  const el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);
  expect(timerText(el)).toBe('10 s left');
  clock.advance(4000);
  expect(timerText(el)).toBe('6 s left');
  click(buttonByText(el, TIER_NAMES[tierOf(card1.hand)]));
  await settle();
  expect(status(el)).toBeDefined();
  expect(el.querySelector('[role="timer"]')).toBeNull();
  clock.advance(20_000);
  expect(el.querySelector('[role="timer"]')).toBeNull();

  keyClick(buttonByText(el, 'Continue'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(card2));
  expect(timerText(el)).toBe('10 s left');
  clock.advance(9999);
  expect(timerText(el)).toBe('1 s left');
  expect((await storedAnswers(factory)).map((a) => a.answerMs)).toEqual([4000]);
}, 30_000);
