// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, type Answer } from '../core/answer/answer';
import { formatCard, makeCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { buildAdvancedDeck, type AdvancedDeckCard } from '../core/deck/deck';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { DeckSummary } from './deck-view';
import { Feedback, type FeedbackProps } from './Feedback';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressProvider } from './stored-progress';

// TASK-7.8 SPEC-07: notice rendering and session edge cases.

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
const answerButton = (el: HTMLElement, answer: Answer) =>
  [...el.querySelectorAll('[role="group"][aria-label="Your action"] button')].find(
    (b) => b.textContent === ANSWER_NAMES[answer],
  );

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const notices = (el: Element) =>
  [...el.querySelectorAll('[data-part="level-unlocked"]')].map((n) => n.textContent);

/** Markup with each generated id replaced by its order of first appearance, so separate mounts compare equal. */
function normalized(el: HTMLElement): string {
  const ids = new Map<string, string>();
  return el.innerHTML.replace(
    /(id|aria-describedby)="([^"]*)"/g,
    (_, attr: string, value: string) => {
      const mapped = value
        .split(' ')
        .map((id) => {
          if (!ids.has(id)) ids.set(id, `id${ids.size}`);
          return ids.get(id);
        })
        .join(' ');
      return `${attr}="${mapped}"`;
    },
  );
}

const correctAnswer = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

/** H49: 5 Fold (Wrong) then 44 Raise (Correct) AA answers at UTG unopened, deck 'old'. */
const H49: AnswerRecord[] = Array.from({ length: 49 }, (_, i) =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: i < 5 ? 'fold' : 'raise',
    answerMs: 1000,
    answeredAt: T - 100_000 + i,
    deckId: 'old',
    lessonId: null,
  }),
);

const S = 11;
const deck = buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S });
const first = deck[0] as AdvancedDeckCard;

const withStore = (store: ProgressStore) => (
  <StoredProgressProvider store={store} answers={H49} schedules={new Map()}>
    <AdvancedDrill seeds={seedsOf(S)} />
  </StoredProgressProvider>
);

describe('level-unlocked notices', () => {
  const base: FeedbackProps = {
    grade: { grade: 'correct', major: false },
    lines: [{ label: 'Chart', value: 'Raise' }],
    reason: 'A reason.',
    onContinue: () => undefined,
  };

  it('(a) Feedback renders each notice after the reason and adds it to Continue’s description', () => {
    const el = mount(<Feedback {...base} notices={['A', 'B']} />);
    const section = el.querySelector('section') as HTMLElement;
    const children = [...section.children];
    const reason = section.querySelector('.feedback-reason') as Element;
    const shown = [...section.querySelectorAll('p.feedback-notice')];
    expect(shown.map((n) => n.textContent)).toEqual(['A', 'B']);
    expect(shown.map((n) => n.getAttribute('data-part'))).toEqual([
      'level-unlocked',
      'level-unlocked',
    ]);
    const at = (n: Element) => children.indexOf(n);
    const continueButton = section.querySelector('.feedback-continue') as Element;
    expect(at(reason)).toBeLessThan(at(shown[0] as Element));
    expect(at(shown[0] as Element)).toBeLessThan(at(shown[1] as Element));
    expect(at(shown[1] as Element)).toBeLessThan(at(continueButton));

    const grade = section.querySelector('.feedback-grade') as Element;
    const lines = section.querySelector('.feedback-lines') as Element;
    expect(continueButton.getAttribute('aria-describedby')?.split(' ')).toEqual([
      grade.id,
      reason.id,
      lines.id,
      (shown[0] as Element).id,
      (shown[1] as Element).id,
    ]);
    expect(new Set(shown.map((n) => n.id)).size).toBe(2);

    const without = normalized(mount(<Feedback {...base} />));
    expect(normalized(mount(<Feedback {...base} notices={[]} />))).toBe(without);
    expect(without).not.toContain('feedback-notice');
  });

  it('(b) DeckSummary renders one line per unlocked level between the figures and the actions', () => {
    const props = { answered: 0, total: 20, records: [], onAnother: () => undefined };
    const el = mount(<DeckSummary {...props} unlocked={[2, 3]} />);
    const shown = [...el.querySelectorAll('p.level-unlocked')];
    expect(shown.map((n) => n.textContent)).toEqual([
      'Level 2 unlocked: limpers',
      'Level 3 unlocked: raise',
    ]);
    const figures = el.querySelector('dl.deck-summary') as Element;
    const actions = el.querySelector('.deck-actions') as Element;
    expect(figures.nextElementSibling).toBe(shown[0]);
    expect(shown[1]?.nextElementSibling).toBe(actions);

    const without = normalized(mount(<DeckSummary {...props} />));
    expect(normalized(mount(<DeckSummary {...props} unlocked={[]} />))).toBe(without);
    expect(without).not.toContain('level-unlocked');
  });

  it('(c) an answer whose write fails shows no notice, and its summary none', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const memory = createMemoryProgressStore();
    let writes = 0;
    const store: ProgressStore = {
      ...memory,
      addAnswer: async (record) => {
        if (writes++ === 0) throw new Error('disk full');
        await memory.addAnswer(record);
      },
    };
    const el = mount(withStore(store));
    await settle();
    expect(shownCodes(el)).toEqual(codesOf(first));
    click(answerButton(el, correctAnswer(first)));
    await settle();
    expect(el.querySelector('section[aria-label="Feedback"]')).not.toBeNull();
    expect(notices(el)).toEqual([]);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
    expect(notices(el)).toEqual([]);
  });

  it('(d) End deck while the unlocking answer is saving: the summary names the level', async () => {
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
    const el = mount(withStore(store));
    await settle();
    click(answerButton(el, correctAnswer(first)));
    await settle();
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(el.querySelector('h1')?.textContent).not.toBe('Deck complete');
    release();
    await settle();
    expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
    expect(notices(el)).toEqual(['Level 2 unlocked: limpers']);
  });

  it('(f) an earlier deck’s unlock is not repeated in the new deck’s summary', async () => {
    const h50: AnswerRecord[] = [
      ...H49,
      buildAnswerRecord({
        mode: 'advanced',
        hand: 'AA',
        cards: [makeCard(12, 2), makeCard(12, 3)],
        spot: { seat: 'UTG', situation: 'unopened' },
        answer: 'raise',
        answerMs: 1000,
        answeredAt: T - 100_000 + 49,
        deckId: 'old',
        lessonId: null,
      }),
    ];
    const next = buildAdvancedDeck({
      size: 20,
      schedules: new Map(),
      unlocked: [1, 2],
      now: T,
      seed: S,
    })[0] as AdvancedDeckCard;
    const el = mount(
      <StoredProgressProvider
        store={createMemoryProgressStore()}
        answers={h50}
        schedules={new Map()}
      >
        <AdvancedDrill seeds={seedsOf(S)} />
      </StoredProgressProvider>,
    );
    await settle();
    expect(shownCodes(el)).toEqual(codesOf(next));
    click(answerButton(el, correctAnswer(next)));
    await settle();
    expect(notices(el)).toEqual([]);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
    expect(notices(el)).toEqual([]);
  });

  it('(e) outside a StorageGate nothing is stored, so no notice shows', async () => {
    const el = mount(
      <StoredAnswersContext.Provider value={H49}>
        <AdvancedDrill seeds={seedsOf(S)} />
      </StoredAnswersContext.Provider>,
    );
    await settle();
    expect(shownCodes(el)).toEqual(codesOf(first));
    click(answerButton(el, correctAnswer(first)));
    await settle();
    expect(el.querySelector('section[aria-label="Feedback"]')).not.toBeNull();
    expect(notices(el)).toEqual([]);
  });
});
