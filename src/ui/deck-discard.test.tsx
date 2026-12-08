// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { dealLevelCard } from '../core/deal/level-deal';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { startDeckRecord, unfinishedDeckOf } from '../core/deck/deck-record';
import { resumableOf, type ResumableDeck } from '../core/deck/resume';
import { createRandom } from '../core/random/random';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.9 SPEC-07: DiscardGate's write order, failure, No, mode pairs, tap guards and when it never asks.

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
  history.replaceState(null, '', '/#/advanced');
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
  return vi.fn(() => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  });
};

const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const detail = (el: HTMLElement) => el.querySelector('.discard-detail')?.textContent;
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

/** A click with `detail` (>= 1: a pointer tap; 0: keyboard activation). */
function dispatchClick(target: Element | null | undefined, detail: number): void {
  expect(target).toBeTruthy();
  act(() => {
    target?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }));
  });
}

const basicCards = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });
const basicRecord = startDeckRecord('basic', 20, T, S);
/** A Basic deck with 4 answers: "Basic · 16 cards left". */
const basicUnfinished = resumableOf(basicRecord, S, basicCards, [], 4) as ResumableDeck;
const advancedCards = buildAdvancedDeck({
  size: 20,
  schedules: new Map(),
  unlocked: [1],
  now: T,
  seed: S,
});
const advancedRecord = startDeckRecord('advanced', 20, T, S);
/** An Advanced deck with 3 answers: "Advanced · 17 cards left". */
const advancedUnfinished = resumableOf(advancedRecord, S, advancedCards, [], 3) as ResumableDeck;

/** A memory store whose every write is logged in call order. */
function spyingStore() {
  const memory = createMemoryProgressStore();
  const calls: [string, unknown][] = [];
  const store: ProgressStore = {
    ...memory,
    addAnswer: vi.fn(async (record) => {
      calls.push(['addAnswer', record]);
      return memory.addAnswer(record);
    }),
    putDeck: vi.fn(async (record) => {
      calls.push(['putDeck', record]);
      return memory.putDeck(record);
    }),
    writeSlot: vi.fn(async (slot, value) => {
      calls.push(['writeSlot', value]);
      return memory.writeSlot(slot, value);
    }),
  };
  return { store, calls };
}

/** The provider's `unfinished`, as last rendered. */
let seen: ResumableDeck | null = null;
function Probe(): null {
  const { unfinished } = useContext(StoredProgressContext);
  useEffect(() => {
    seen = unfinished;
  });
  return null;
}

function inProvider(
  store: ProgressStore,
  unfinished: ResumableDeck | null,
  drill: ReactNode,
): ReactNode {
  return (
    <StoredProgressProvider
      store={store}
      answers={[]}
      schedules={new Map()}
      unfinished={unfinished}
    >
      <Probe />
      {drill}
    </StoredProgressProvider>
  );
}

describe('discard gate', () => {
  it('(a) writes nothing before Yes, then the discarded record, the new record and the new slot in order', async () => {
    const { store, calls } = spyingStore();
    const seeds = seedsOf(S2);
    const el = mount(inProvider(store, basicUnfinished, <AdvancedDrill seeds={seeds} />));
    await settle();
    expect(heading(el)).toBe(QUESTION);
    expect(detail(el)).toBe('Basic · 16 cards left');
    expect(calls).toEqual([]);
    expect(seeds).not.toHaveBeenCalled();

    vi.mocked(Date.now).mockReturnValue(T + 9);
    click(buttonByText(el, 'Yes, discard it'));
    await settle();
    const started = startDeckRecord('advanced', 20, T + 9, S2);
    const cards = buildAdvancedDeck({
      size: 20,
      schedules: new Map(),
      unlocked: [1],
      now: T + 9,
      seed: S2,
    });
    expect(calls).toEqual([
      ['putDeck', { ...basicRecord, status: 'discarded', endedAt: T + 9 }],
      ['putDeck', started],
      ['writeSlot', unfinishedDeckOf(started, cards, 0)],
    ]);
    expect(heading(el)).toBe('Advanced drill');
    expect(progress(el)).toBe('0 / 20');
    expect(seen).toBeNull();
  });

  it('(b) a failed discard write is logged once and the new deck still starts', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { store } = spyingStore();
    await store.putDeck(basicRecord);
    const diskFull = new Error('disk full');
    vi.mocked(store.putDeck).mockRejectedValueOnce(diskFull);
    const el = mount(inProvider(store, basicUnfinished, <BasicDrill seeds={seedsOf(S2)} />));
    await settle();
    click(buttonByText(el, 'Yes, discard it'));
    await settle();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('Deck progress could not be saved', diskFull);
    expect(heading(el)).toBe('Basic drill');
    expect(progress(el)).toBe('0 / 20');
    expect(await store.readDecks()).toEqual([basicRecord, startDeckRecord('basic', 20, T, S2)]);
  });

  it('(c) No goes to Home and writes nothing', async () => {
    const { store, calls } = spyingStore();
    const seeds = seedsOf(S2);
    const el = mount(inProvider(store, basicUnfinished, <AdvancedDrill seeds={seeds} />));
    await settle();
    click(buttonByText(el, 'No, keep it'));
    await settle();
    expect(location.hash).toBe('#/');
    expect(calls).toEqual([]);
    expect(seeds).not.toHaveBeenCalled();
    expect(seen).toBe(basicUnfinished);
  });

  it('(d) every mode pair asks, with the unfinished deck mode in the detail', async () => {
    const cases = [
      [advancedUnfinished, 'basic', 'Advanced · 17 cards left'],
      [basicUnfinished, 'basic', 'Basic · 16 cards left'],
      [advancedUnfinished, 'advanced', 'Advanced · 17 cards left'],
      [basicUnfinished, 'advanced', 'Basic · 16 cards left'],
    ] as const;
    for (const [unfinished, mode, text] of cases) {
      const { store, calls } = spyingStore();
      const drill =
        mode === 'basic' ? (
          <BasicDrill seeds={seedsOf(S2)} />
        ) : (
          <AdvancedDrill seeds={seedsOf(S2)} />
        );
      const el = mount(inProvider(store, unfinished, drill));
      await settle();
      expect(heading(el), text).toBe(QUESTION);
      expect(detail(el)).toBe(text);
      expect(calls).toEqual([]);
    }
  });

  it('(e) taps are guarded on the question and on the first card after Yes, keyboard activation is not', async () => {
    for (const mode of ['basic', 'advanced'] as const) {
      const { store } = spyingStore();
      const drill =
        mode === 'basic' ? (
          <BasicDrill seeds={seedsOf(S2)} />
        ) : (
          <AdvancedDrill seeds={seedsOf(S2)} />
        );
      const el = mount(inProvider(store, basicUnfinished, drill));
      expect(el.querySelector('.discard-actions')?.hasAttribute('data-tap-guard')).toBe(true);
      dispatchClick(buttonByText(el, 'Yes, discard it'), 1);
      dispatchClick(buttonByText(el, 'No, keep it'), 1);
      await settle();
      expect(heading(el), mode).toBe(QUESTION);
      expect(location.hash).toBe('#/advanced');

      dispatchClick(buttonByText(el, 'Yes, discard it'), 0);
      await settle();
      expect(progress(el), mode).toBe('0 / 20');
      const basicFirst = buildBasicDeck({
        size: 20,
        schedules: new Map(),
        now: T,
        seed: S2,
      })[0] as BasicDeckCard;
      const advancedFirst = buildAdvancedDeck({
        size: 20,
        schedules: new Map(),
        unlocked: [1],
        now: T,
        seed: S2,
      })[0] as AdvancedDeckCard;
      const { spot, hand } = advancedFirst;
      expect(shownCodes(el), mode).toEqual(codesOf(mode === 'basic' ? basicFirst : advancedFirst));
      // The chart-correct answer, so no retry card is added and the progress reads 1 / 20.
      const answer = buttonByText(
        el,
        mode === 'basic'
          ? TIER_NAMES[tierOf(basicFirst.hand)]
          : ANSWER_NAMES[chartAnswer(spot, readCell(spot.seat, spot.situation, hand)).answer],
      );
      dispatchClick(answer, 1);
      await settle();
      expect(status(el), mode).toBeNull();
      dispatchClick(answer, 0);
      await settle();
      expect(status(el), mode).not.toBeNull();
      expect(progress(el), mode).toBe('1 / 20');
    }
  });

  it('(f) the running deck and Another deck never ask', async () => {
    const { store } = spyingStore();
    const el = mount(inProvider(store, null, <BasicDrill seeds={seedsOf(S, S2)} deckSize={10} />));
    await settle();
    const cards = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
    for (const [i, card] of cards.entries()) {
      expect(shownCodes(el)).toEqual(codesOf(card));
      click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
      await settle();
      if (i === 0) expect(seen).not.toBeNull();
      expect(el.textContent).not.toContain(QUESTION);
      click(buttonByText(el, 'Continue'));
      await settle();
    }
    expect(heading(el)).toBe('Deck complete');
    click(buttonByText(el, 'Another deck'));
    await settle();
    expect(el.textContent).not.toContain(QUESTION);
    expect(heading(el)).toBe('Basic drill');
    expect(progress(el)).toBe('0 / 10');
  }, 30_000);

  it('(g) stream drills never ask, and without a provider no drill asks', async () => {
    const { store, calls } = spyingStore();
    let el = mount(inProvider(store, basicUnfinished, <BasicDrill seed={1} />));
    expect(heading(el)).toBe('Basic drill');
    expect(shownCodes(el)).toHaveLength(2);
    const card = dealLevelCard(createRandom(1), [1]);
    el = mount(inProvider(store, basicUnfinished, <AdvancedDrill card={card} />));
    expect(heading(el)).toBe('Advanced drill');
    expect(shownCodes(el)).toEqual(codesOf(card));
    await settle();
    expect(calls).toEqual([]);

    el = mount(<BasicDrill seeds={seedsOf(S2)} />);
    expect(heading(el)).toBe('Basic drill');
    expect(progress(el)).toBe('0 / 20');
    el = mount(<AdvancedDrill seeds={seedsOf(S2)} />);
    expect(heading(el)).toBe('Advanced drill');
    expect(progress(el)).toBe('0 / 20');
  });
});
