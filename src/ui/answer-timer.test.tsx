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
import { TIER_NAMES, type Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { useCountdown, type Clock } from './countdown';
import { useDeckRun } from './deck-run';
import { StoredProgressProvider } from './stored-progress';
import { StoredSettingsProvider } from './stored-settings';

// TASK-10.4 D-4, D-5: one answer per card wins the click / key / time-out race, and the countdown's timer never
// outlives its card.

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

/** A memory store whose answer writes wait for `release`. */
function holdingStore() {
  const memory = createMemoryProgressStore();
  let release = (): void => undefined;
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  const store: ProgressStore = {
    ...memory,
    addAnswer: async (record, best) => {
      await held;
      await memory.addAnswer(record, best);
    },
  };
  return { store, memory, release: () => release() };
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

const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const answerButtons = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

function press(key: string): void {
  act(() => {
    document.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

const deck = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
const card1 = deck[0] as BasicDeckCard;

/** A Basic deck run with a tier button per tier; the time-out answers TIME_OUT_ANSWER. */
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
      <p data-testid="pick">{String(run.pick)}</p>
      <p data-testid="answers">{run.answers.map((a) => a.answer).join(',')}</p>
      <button type="button" onClick={() => run.answer('premium', record('premium'))}>
        Premium
      </button>
    </>
  );
}

it('exactly one answer per card wins the click and time-out race', async () => {
  // (a) A click at 2999 ms, its write still pending, then the deadline passes: the time-out never fires.
  let held = holdingStore();
  let clock = fakeClock();
  const onTimeOut = vi.fn();
  let el = mount(inProviders(held.store, '3s', <RunHarness clock={clock} onTimeOut={onTimeOut} />));
  await settle();
  expect(el.querySelector('[data-testid="left"]')?.textContent).toBe('3');
  clock.advance(2999);
  click(buttonByText(el, 'Premium'));
  expect(el.querySelector('[data-testid="left"]')?.textContent).toBe('null');
  expect(clock.pending()).toBe(0);
  clock.advance(5000);
  click(buttonByText(el, 'Premium'));
  held.release();
  await settle();
  expect(onTimeOut).not.toHaveBeenCalled();
  let stored = await held.memory.readAnswers();
  expect(stored).toHaveLength(1);
  expect(stored[0]).toMatchObject({ answer: 'premium', timedOut: false, answerMs: 2999 });
  expect(el.querySelector('[data-testid="pick"]')?.textContent).toBe('premium');

  // (b) The time-out fires first; a click and a key in the same tick, while its write is pending, are ignored.
  held = holdingStore();
  clock = fakeClock();
  el = mount(inProviders(held.store, '3s', <BasicDrill seeds={() => S} clock={clock} />));
  await settle();
  act(() => {
    clock.advance(3000);
    buttonByText(el, TIER_NAMES.premium)?.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '2', cancelable: true }));
  });
  held.release();
  await settle();
  stored = await held.memory.readAnswers();
  expect(stored.map((r) => r.answer)).toEqual(['Time-out']);
  expect(status(el)).toBe('Wrong');

  // (b') With no store the feedback shows at once; a click in the time-out's tick is still ignored.
  clock = fakeClock();
  const noStore = vi.fn();
  el = mount(
    <StoredSettingsProvider
      store={createMemoryProgressStore()}
      loaded={{ deckSize: 10, timer: '3s' }}
    >
      <RunHarness clock={clock} onTimeOut={noStore} />
    </StoredSettingsProvider>,
  );
  act(() => {
    clock.advance(3000);
    buttonByText(el, 'Premium')?.click();
  });
  expect(noStore).toHaveBeenCalledTimes(1);
  expect(el.querySelector('[data-testid="answers"]')?.textContent).toBe('Time-out');
  expect(el.querySelector('[data-testid="pick"]')?.textContent).toBe('Time-out');

  // (c) Leaving the screen (unmount) and End deck mid-countdown clear the timer; nothing is answered.
  const onZero = vi.fn();
  clock = fakeClock();
  function Countdown({ stopped }: { readonly stopped: boolean }): JSX.Element {
    const left = useCountdown({
      totalMs: 3000,
      card: 1,
      startedAt: () => 0,
      stopped,
      onZero,
      clock,
    });
    return <p>{String(left)}</p>;
  }
  el = mount(<Countdown stopped={false} />);
  clock.advance(1000);
  expect(el.textContent).toBe('2');
  expect(clock.pending()).toBe(1);
  act(() => root?.render(<Countdown stopped />));
  expect(el.textContent).toBe('null');
  expect(clock.pending()).toBe(0);
  act(() => root?.render(<Countdown stopped={false} />));
  expect(clock.pending()).toBe(1);
  cleanup();
  expect(clock.pending()).toBe(0);
  clock.advance(10_000);
  expect(onZero).not.toHaveBeenCalled();

  const memory = createMemoryProgressStore();
  clock = fakeClock();
  el = mount(inProviders(memory, '3s', <BasicDrill seeds={() => S} clock={clock} />));
  await settle();
  clock.advance(1500);
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(clock.pending()).toBe(0);
  clock.advance(10_000);
  await settle();
  expect(await memory.readAnswers()).toHaveLength(0);
}, 30_000);

it('after a time-out no key or click answers the card', async () => {
  // Basic: keys 1–5 and a tier click while the time-out's write is pending.
  let held = holdingStore();
  let clock = fakeClock();
  let el = mount(inProviders(held.store, '3s', <BasicDrill seeds={() => S} clock={clock} />));
  await settle();
  clock.advance(3000);
  for (const key of ['1', '2', '3', '4', '5']) press(key);
  click(buttonByText(el, TIER_NAMES.premium));
  held.release();
  await settle();
  expect((await held.memory.readAnswers()).map((r) => r.answer)).toEqual(['Time-out']);
  expect(status(el)).toBe('Wrong');
  for (const key of ['1', '2', '3', '4', '5']) press(key);
  await settle();
  expect(await held.memory.readAnswers()).toHaveLength(1);
  expect(card1.hand).toBe((await held.memory.readAnswers())[0]?.hand);

  // Advanced: F/C/K/R and an answer click during and after the write.
  held = holdingStore();
  clock = fakeClock();
  el = mount(inProviders(held.store, '3s', <AdvancedDrill seeds={() => S} clock={clock} />));
  await settle();
  clock.advance(3000);
  for (const key of ['f', 'c', 'k', 'r', 'F', 'C', 'K', 'R']) press(key);
  click(answerButtons(el)[0]);
  held.release();
  await settle();
  for (const key of ['f', 'c', 'k', 'r']) press(key);
  click(answerButtons(el)[0]);
  await settle();
  const stored = await held.memory.readAnswers();
  expect(stored.map((r) => r.answer)).toEqual(['Time-out']);
  expect(status(el)).toBe('Wrong');
  expect(answerButtons(el).length).toBeGreaterThan(0);
  expect(el.querySelector('[aria-pressed="true"]')).toBeNull();
}, 30_000);
