// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../core/answer/answer';
import { readCell } from '../core/chart/full-ring';
import { buildAdvancedDeck, type AdvancedDeckCard } from '../core/deck/deck';
import { gradeAdvanced, gradeText } from '../core/grade/grade';
import type { Settings } from '../core/settings/settings';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import type { Clock } from './countdown';
import { StorageGate } from './StorageGate';

// TASK-10.5 (REQ-034.3): while the answer timer is on, a deck card's countdown pauses while the page is hidden and
// resumes with the same time left when it is shown again.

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

/** A manual clock with page visibility: time moves only in `advance`, which fires each due timer in order. */
function fakeClock(): Clock & {
  advance(ms: number): void;
  pending(): number;
  hide(): void;
  show(): void;
} {
  let now = 0;
  let nextId = 1;
  let isHidden = false;
  const timers = new Map<number, { readonly at: number; readonly fn: () => void }>();
  const listeners = new Set<() => void>();
  const notify = (): void => {
    act(() => {
      for (const fn of [...listeners]) fn();
    });
  };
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
    hidden: () => isHidden,
    onVisibilityChange: (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    pending: () => timers.size,
    hide() {
      isHidden = true;
      notify();
    },
    show() {
      isHidden = false;
      notify();
    },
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
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const tierButtons = (el: HTMLElement) => [
  ...el.querySelectorAll('[role="group"][aria-labelledby="basic-prompt"] button'),
];
const lines = (el: HTMLElement) =>
  [...el.querySelectorAll('section[aria-label="Feedback"] dl.feedback-lines > div')].map((d) => [
    d.querySelector('dt')?.textContent,
    d.querySelector('dd')?.textContent,
  ]);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

async function seed(factory: IDBFactory, settings: Settings): Promise<void> {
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
const advancedDeckOf = (size: 10 | 20) =>
  buildAdvancedDeck({ size, schedules: new Map(), unlocked: [1], now: T, seed: S });

it('hidden for 10 s at 1.2 s of a 5 s card resumes with 3.8 s left', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '5s' });
  const clock = fakeClock();
  const el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);

  clock.advance(1200);
  clock.hide();
  clock.advance(10_000);
  await settle();
  expect(status(el)).toBeUndefined();
  clock.show();
  expect(timerText(el)).toBe('4 s left');
  expect(tierButtons(el)).toHaveLength(5);

  clock.advance(3600);
  await settle();
  expect(status(el)).toBeUndefined();
  expect(timerText(el)).toBe('1 s left');
  clock.advance(200);
  await settle();
  expect(status(el)).toBe('Wrong');
  expect(lines(el)[0]).toEqual(['Your pick', "Time's up"]);
}, 30_000);

it('hidden at 2.5 s of a 3 s card never times out while hidden and times out 0.5 s after show', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 20, timer: '3s' });
  const clock = fakeClock();
  const el = await launch(factory, <AdvancedDrill seeds={seedsOf(S)} clock={clock} />);

  clock.advance(2500);
  clock.hide();
  expect(clock.pending()).toBe(0);
  clock.advance(5000);
  await settle();
  expect(status(el)).toBeUndefined();
  expect(await storedAnswers(factory)).toHaveLength(0);
  expect(clock.pending()).toBe(0);

  clock.show();
  clock.advance(300);
  await settle();
  expect(status(el)).toBeUndefined();
  clock.advance(200);
  await settle();
  expect(status(el)).toBe('Wrong');
  expect(lines(el)[0]).toEqual(['Your answer', "Time's up"]);
  const answers = await storedAnswers(factory);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({ timedOut: true, answerMs: 3000 });
}, 30_000);

it('an answer after a pause and resume is graded against the chart with no time-out', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 20, timer: '5s' });
  const clock = fakeClock();
  const card1 = advancedDeckOf(20)[0] as AdvancedDeckCard;
  const el = await launch(factory, <AdvancedDrill seeds={seedsOf(S)} clock={clock} />);
  const answer = chartAnswerOf(card1);

  clock.advance(1000);
  clock.hide();
  clock.advance(20_000);
  clock.show();
  clock.advance(1000);
  expect(timerText(el)).toBe('3 s left');
  click(buttonByText(el, ANSWER_NAMES[answer]));
  await settle();
  expect(status(el)).toBe(gradeText(gradeAdvanced(card1.spot, card1.hand, answer)));
  expect(el.textContent).not.toContain("Time's up");

  clock.advance(10_000);
  await settle();
  const answers = await storedAnswers(factory);
  expect(answers).toHaveLength(1);
  expect(answers[0]).toMatchObject({ answer, timedOut: false, answerMs: 2000 });
  expect(el.textContent).not.toContain("Time's up");
}, 30_000);

it('a card first shown while hidden keeps its full time until shown', async () => {
  const factory = new IDBFactory();
  await seed(factory, { deckSize: 10, timer: '5s' });
  const clock = fakeClock();
  clock.hide();
  const el = await launch(factory, <BasicDrill seeds={seedsOf(S)} clock={clock} />);

  clock.advance(30_000);
  await settle();
  expect(status(el)).toBeUndefined();
  expect(timerText(el)).toBe('5 s left');
  expect(clock.pending()).toBe(0);

  clock.show();
  clock.advance(4999);
  await settle();
  expect(status(el)).toBeUndefined();
  expect(timerText(el)).toBe('1 s left');
  clock.advance(1);
  await settle();
  expect(status(el)).toBe('Wrong');
  expect((await storedAnswers(factory))[0]).toMatchObject({ timedOut: true, answerMs: 5000 });
}, 30_000);
