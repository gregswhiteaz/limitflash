// @vitest-environment happy-dom
import { act, useState, type JSX, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { buildBasicDeck, type BasicDeckCard } from '../core/deck/deck';
import {
  buildAnswerRecord,
  TIME_OUT_ANSWER,
  type AnswerRecord,
} from '../core/record/answer-record';
import type { AnswerTimer } from '../core/settings/settings';
import type { Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { BROWSER_CLOCK, type Clock } from './countdown';
import { useDeckRun } from './deck-run';
import { StoredProgressProvider } from './stored-progress';
import { StoredSettingsProvider } from './stored-settings';

// TASK-10.5 D-2, A-4, A-5: the countdown's pause at exact zero and across repeated hides, and visibility ignored with
// the timer Off, after an answer and after unmount.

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

async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A manual clock with page visibility. `advance` fires due timers in order; `skip` moves time without firing. */
function fakeClock() {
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
  const clock = {
    now: () => now,
    setTimeout: (fn: () => void, ms: number) => {
      const id = nextId++;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout: (id: number) => {
      timers.delete(id);
    },
    hidden: () => isHidden,
    onVisibilityChange: vi.fn((fn: () => void) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    }),
    pending: () => timers.size,
    subscribers: () => listeners.size,
    hide() {
      isHidden = true;
      notify();
    },
    show() {
      isHidden = false;
      notify();
    },
    skip(ms: number) {
      now += ms;
    },
    advance(ms: number) {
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
  } satisfies Clock & Record<string, unknown>;
  return clock;
}

function inProviders(store: ProgressStore, timer: AnswerTimer, drill: ReactNode): ReactNode {
  return (
    <StoredSettingsProvider store={store} loaded={{ deckSize: 10, timer }}>
      <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
        {drill}
      </StoredProgressProvider>
    </StoredSettingsProvider>
  );
}

/** A Basic deck run with one Premium button; the time-out answers TIME_OUT_ANSWER. */
function RunHarness({
  clock,
  onTimeOut,
}: {
  readonly clock: Clock;
  readonly onTimeOut: () => void;
}): JSX.Element {
  const [seeds] = useState(() => () => S);
  const record = (answer: Tier | null): AnswerRecord =>
    buildAnswerRecord({
      mode: 'basic',
      hand: run.card.hand,
      cards: run.card.cards,
      spot: null,
      answer,
      answerMs: run.elapsed(),
      answeredAt: T,
      deckId: run.record.id,
      lessonId: null,
    });
  const run = useDeckRun<BasicDeckCard, Tier | typeof TIME_OUT_ANSWER>({
    mode: 'basic',
    build: (seed, now, size) => buildBasicDeck({ size, schedules: new Map(), now, seed }),
    seeds,
    onTimeOut: () => {
      onTimeOut();
      run.answer(TIME_OUT_ANSWER, record(null));
    },
    clock,
  });
  return (
    <>
      <p data-testid="left">{String(run.secondsLeft)}</p>
      <button type="button" onClick={() => run.answer('premium', record('premium'))}>
        Premium
      </button>
      <button type="button" onClick={run.next}>
        Continue
      </button>
    </>
  );
}

const left = (el: HTMLElement) => el.querySelector('[data-testid="left"]')?.textContent;
const premium = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Premium');
const continueButton = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Continue');

it('the countdown pauses at exact zero and across repeated hides', async () => {
  // (a) The deadline passes without its tick running, then the page hides: no time-out while hidden (A-4).
  let memory = createMemoryProgressStore();
  let clock = fakeClock();
  let onTimeOut = vi.fn();
  let el = mount(inProviders(memory, '3s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.skip(3000);
  clock.hide();
  expect(clock.pending()).toBe(0);
  clock.advance(10_000);
  expect(onTimeOut).not.toHaveBeenCalled();
  expect(left(el)).toBe('3');
  clock.show();
  expect(clock.pending()).toBe(1);
  clock.advance(0);
  expect(onTimeOut).toHaveBeenCalledTimes(1);
  await settle();
  expect((await memory.readAnswers())[0]).toMatchObject({ timedOut: true, answerMs: 3000 });

  // (b) Hidden 1000–4000 and 4500–9500: 5000 active ms end at 13 000.
  memory = createMemoryProgressStore();
  clock = fakeClock();
  onTimeOut = vi.fn();
  el = mount(inProviders(memory, '5s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.advance(1000);
  clock.hide();
  clock.advance(3000);
  clock.show();
  expect(left(el)).toBe('4');
  clock.advance(500);
  clock.hide();
  clock.advance(5000);
  clock.show();
  expect(left(el)).toBe('4');
  clock.advance(3499);
  expect(onTimeOut).not.toHaveBeenCalled();
  expect(left(el)).toBe('1');
  clock.advance(1);
  expect(onTimeOut).toHaveBeenCalledTimes(1);
  await settle();
  expect((await memory.readAnswers())[0]).toMatchObject({ timedOut: true, answerMs: 5000 });

  // (c) A second "hidden" event while hidden keeps the first hide time: hidden 1000–3000, so zero is at 7000.
  memory = createMemoryProgressStore();
  clock = fakeClock();
  onTimeOut = vi.fn();
  mount(inProviders(memory, '5s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.advance(1000);
  clock.hide();
  clock.advance(1000);
  clock.hide();
  clock.advance(1000);
  clock.show();
  clock.show();
  clock.advance(3999);
  expect(onTimeOut).not.toHaveBeenCalled();
  clock.advance(1);
  expect(onTimeOut).toHaveBeenCalledTimes(1);
  await settle();
}, 30_000);

it('hidden time on one card does not carry over to the next card', async () => {
  // Card 1 is hidden 1000–3000 and answered at 3500; card 2 appears at 3500 with its full 5 s.
  const memory = createMemoryProgressStore();
  const clock = fakeClock();
  const onTimeOut = vi.fn();
  const el = mount(inProviders(memory, '5s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.advance(1000);
  clock.hide();
  clock.advance(2000);
  clock.show();
  clock.advance(500);
  act(() => premium(el)?.click());
  await settle();
  act(() => continueButton(el)?.click());
  await settle();
  expect(left(el)).toBe('5');
  clock.advance(4999);
  expect(onTimeOut).not.toHaveBeenCalled();
  expect(left(el)).toBe('1');
  clock.advance(1);
  expect(onTimeOut).toHaveBeenCalledTimes(1);
  await settle();
  const answers = await memory.readAnswers();
  expect(answers).toHaveLength(2);
  expect(answers[0]).toMatchObject({ answer: 'premium', answerMs: 1500 });
  expect(answers[1]).toMatchObject({ timedOut: true, answerMs: 5000 });
}, 30_000);

it('visibility is ignored when the timer is off, after an answer and after unmount', async () => {
  // (a) Off: never subscribed, and the answer time is wall time, hidden time included.
  let memory = createMemoryProgressStore();
  let clock = fakeClock();
  clock.hide();
  let onTimeOut = vi.fn();
  let el = mount(inProviders(memory, 'off', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.advance(1000);
  clock.show();
  clock.advance(500);
  clock.hide();
  clock.advance(500);
  expect(clock.onVisibilityChange).not.toHaveBeenCalled();
  expect(left(el)).toBe('null');
  act(() => premium(el)?.click());
  await settle();
  expect((await memory.readAnswers())[0]).toMatchObject({ answer: 'premium', answerMs: 2000 });

  // (b) After an answer, hide and show start nothing.
  memory = createMemoryProgressStore();
  clock = fakeClock();
  onTimeOut = vi.fn();
  el = mount(inProviders(memory, '3s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  clock.advance(1000);
  act(() => premium(el)?.click());
  await settle();
  expect(clock.pending()).toBe(0);
  clock.hide();
  clock.advance(5000);
  clock.show();
  expect(clock.pending()).toBe(0);
  clock.advance(10_000);
  expect(left(el)).toBe('null');
  expect(onTimeOut).not.toHaveBeenCalled();
  expect(await memory.readAnswers()).toHaveLength(1);

  // (c) Unmount while hidden removes the listener; no timer is left.
  clock = fakeClock();
  onTimeOut = vi.fn();
  mount(
    inProviders(
      createMemoryProgressStore(),
      '3s',
      <RunHarness clock={clock} onTimeOut={onTimeOut} />,
    ),
  );
  await settle();
  expect(clock.subscribers()).toBe(1);
  clock.advance(1000);
  clock.hide();
  cleanup();
  expect(clock.subscribers()).toBe(0);
  expect(clock.pending()).toBe(0);
  clock.show();
  clock.advance(10_000);
  expect(onTimeOut).not.toHaveBeenCalled();
}, 30_000);

it('the browser clock reads and follows document visibility', () => {
  const setState = (state: DocumentVisibilityState): void => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => state });
  };
  try {
    setState('hidden');
    expect(BROWSER_CLOCK.hidden?.()).toBe(true);
    setState('visible');
    expect(BROWSER_CLOCK.hidden?.()).toBe(false);

    const listener = vi.fn();
    const unsubscribe = BROWSER_CLOCK.onVisibilityChange?.(listener);
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe?.();
    document.dispatchEvent(new Event('visibilitychange'));
    expect(listener).toHaveBeenCalledTimes(1);
  } finally {
    delete (document as { visibilityState?: unknown }).visibilityState;
  }
});
