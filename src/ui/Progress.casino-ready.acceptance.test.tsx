// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chartAnswer } from '../core/answer/answer';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { LEVELS, unlockedLevels } from '../core/level/level';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.3 AC#3 (REQ-031.5): Progress shows Casino-ready.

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

/** Two cards forming `hand`: a pair or offsuit in clubs and diamonds, suited in clubs. */
function cardsOf(hand: HandClass): [Card, Card] {
  const high = RANK_CHARS.indexOf(hand.charAt(0));
  const low = RANK_CHARS.indexOf(hand.charAt(1));
  return [makeCard(high, 0), makeCard(low, hand.endsWith('s') ? 0 : 1)];
}

let clock = 0;

function record(
  card: Pick<AnsweredCard, 'mode' | 'hand' | 'spot' | 'answer'>,
  grade: 'correct' | 'wrong',
): AnswerRecord {
  const built = buildAnswerRecord({
    ...card,
    cards: cardsOf(card.hand),
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId: 'old',
    lessonId: null,
  });
  expect(built.grade).toBe(grade);
  return built;
}

const basicCorrect = (): AnswerRecord =>
  record({ mode: 'basic', hand: 'AA', spot: null, answer: tierOf('AA') }, 'correct');

/** A Correct Advanced AA answer in seat/situation. */
function advancedCorrect(seat: Seat, situation: Situation): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const answer = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  return record({ mode: 'advanced', hand: 'AA', spot, answer }, 'correct');
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

const rankText = (el: HTMLElement) => el.querySelector('strong[data-part="rank"]')?.textContent;

const SPOTS: readonly (readonly [Seat, Situation])[] = [
  ['UTG', 'unopened'],
  ['CO', 'limpers'],
  ['BTN', 'raise'],
  ['BTN', 'raise-and-calls'],
  ['BTN', 're-raise'],
  ['BTN', 're-raise-not-mine'],
  ['BB', 'blind-defence-early'],
  ['BB', 'blind-defence'],
];

function showProgress(answers: readonly AnswerRecord[]): HTMLElement {
  history.replaceState(null, '', '/#/progress');
  return mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
    >
      <App />
    </StoredProgressProvider>,
  );
}

it('Progress shows Casino-ready and drops to Solid after a Major error', () => {
  const answers = [
    ...times(100, basicCorrect),
    ...SPOTS.slice(0, 5).flatMap(([seat, situation]) =>
      times(50, () => advancedCorrect(seat, situation)),
    ),
    ...Array.from({ length: 200 }, (_, i) => {
      const [seat, situation] = SPOTS[i % SPOTS.length] as readonly [Seat, Situation];
      return advancedCorrect(seat, situation);
    }),
  ];
  expect(unlockedLevels(answers)).toEqual(LEVELS);
  expect(rankText(showProgress(answers))).toBe('Casino-ready');

  const major = record(
    { mode: 'advanced', hand: 'AA', spot: { seat: 'BTN', situation: 'raise' }, answer: 'fold' },
    'wrong',
  );
  expect(major.major).toBe(true);
  expect(rankText(showProgress([...answers, major]))).toBe('Solid');
}, 30_000);
