// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatCard, makeCard } from '../core/cards/cards';
import { buildBasicDeck, type BasicDeckCard } from '../core/deck/deck';
import { startDeckRecord } from '../core/deck/deck-record';
import { resumableOf, type ResumableDeck } from '../core/deck/resume';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { BasicDrill } from './BasicDrill';
import { DeckSummary } from './deck-view';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.10 SPEC-07: rank-change rendering and session edge cases.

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

const rankLines = (el: Element) =>
  [...el.querySelectorAll('[data-part="rank-change"]')].map((n) => n.textContent);
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;

/** H95: 95 Correct Basic AA answers of deck 'old'. */
const H95: AnswerRecord[] = Array.from({ length: 95 }, (_, i) =>
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: null,
    answer: tierOf('AA'),
    answerMs: 1000,
    answeredAt: T - 100_000 + i,
    deckId: 'old',
    lessonId: null,
  }),
);

const S = 11;
const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });

const withStore = (store: ProgressStore) => (
  <StoredProgressProvider store={store} answers={H95} schedules={new Map()}>
    <BasicDrill seeds={seedsOf(S)} />
  </StoredProgressProvider>
);

/** Answers cards 1..n with their tier, pressing Continue after each but the last. */
async function answerCards(el: HTMLElement, n: number): Promise<void> {
  for (let i = 0; i < n; i++) {
    const card = deck[i] as BasicDeckCard;
    expect(shownCodes(el)).toEqual(codesOf(card));
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    if (i < n - 1) {
      click(buttonByText(el, 'Continue'));
      await settle();
    }
  }
}

describe('rank-change lines', () => {
  it('(a) DeckSummary renders each change after the level lines and before the actions', () => {
    const props = { answered: 0, total: 20, records: [], onAnother: () => undefined };
    const el = mount(
      <DeckSummary
        {...props}
        unlocked={[2]}
        rankChanges={[
          { from: 'novice', to: 'apprentice' },
          { from: 'apprentice', to: 'novice' },
        ]}
      />,
    );
    const level = el.querySelector('p.level-unlocked') as Element;
    const shown = [...el.querySelectorAll('p.rank-change')];
    expect(shown.map((n) => n.textContent)).toEqual([
      'Rank: Novice → Apprentice',
      'Rank: Apprentice → Novice',
    ]);
    expect(shown.map((n) => n.getAttribute('data-part'))).toEqual(['rank-change', 'rank-change']);
    expect(level.nextElementSibling).toBe(shown[0]);
    expect(shown[0]?.nextElementSibling).toBe(shown[1]);
    expect(shown[1]?.nextElementSibling).toBe(el.querySelector('.deck-actions'));

    const without = mount(<DeckSummary {...props} />).innerHTML;
    expect(mount(<DeckSummary {...props} rankChanges={[]} />).innerHTML).toBe(without);
    expect(without).not.toContain('rank-change');
  });

  it('(b) a resumed deck ended at once names the change made before the relaunch', async () => {
    const startedAt = T - 60_000;
    const record = startDeckRecord('basic', 20, startedAt, S);
    const cards = buildBasicDeck({ size: 20, schedules: new Map(), now: startedAt, seed: S });
    const earlier = cards.slice(0, 5).map((card, i) =>
      buildAnswerRecord({
        mode: 'basic',
        hand: card.hand,
        cards: card.cards,
        spot: null,
        answer: tierOf(card.hand),
        answerMs: 800,
        answeredAt: startedAt + i,
        deckId: record.id,
        lessonId: null,
      }),
    );
    const store = createMemoryProgressStore();
    await store.putDeck(record);
    const resume = resumableOf(record, S, cards, [], 5) as Extract<
      ResumableDeck,
      { readonly mode: 'basic' }
    >;
    const el = mount(
      <StoredProgressProvider store={store} answers={[...H95, ...earlier]} schedules={new Map()}>
        <BasicDrill seeds={seedsOf()} resume={resume} />
      </StoredProgressProvider>,
    );
    await settle();
    expect(rankLines(el)).toEqual([]);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(heading(el)).toBe('Deck complete');
    expect(rankLines(el)).toEqual(['Rank: Novice → Apprentice']);
  });

  it('(c) an answer whose write fails names no change', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const memory = createMemoryProgressStore();
    let writes = 0;
    const store: ProgressStore = {
      ...memory,
      addAnswer: async (record, best) => {
        if (++writes === 5) throw new Error('disk full');
        await memory.addAnswer(record, best);
      },
    };
    const el = mount(withStore(store));
    await settle();
    await answerCards(el, 5);
    expect(el.querySelector('section[aria-label="Feedback"]')).not.toBeNull();
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(heading(el)).toBe('Deck complete');
    expect(el.querySelector('.deck-progress')?.textContent).toBe('5 / 20');
    expect(rankLines(el)).toEqual([]);
  });

  it('(d) End deck while the changing answer is saving names the change once it is stored', async () => {
    const memory = createMemoryProgressStore();
    let writes = 0;
    let release = (): void => undefined;
    const held = new Promise<void>((resolve) => {
      release = resolve;
    });
    const store: ProgressStore = {
      ...memory,
      addAnswer: async (record, best) => {
        if (++writes === 5) await held;
        await memory.addAnswer(record, best);
      },
    };
    const el = mount(withStore(store));
    await settle();
    await answerCards(el, 5);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(heading(el)).not.toBe('Deck complete');
    release();
    await settle();
    expect(heading(el)).toBe('Deck complete');
    expect(rankLines(el)).toEqual(['Rank: Novice → Apprentice']);
  });

  it('(e) outside a StorageGate nothing is stored, so no change is named', async () => {
    const el = mount(
      <StoredAnswersContext.Provider value={H95}>
        <BasicDrill seeds={seedsOf(S)} />
      </StoredAnswersContext.Provider>,
    );
    await settle();
    await answerCards(el, 5);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(heading(el)).toBe('Deck complete');
    expect(el.querySelector('.deck-progress')?.textContent).toBe('5 / 20');
    expect(rankLines(el)).toEqual([]);
  });
});
