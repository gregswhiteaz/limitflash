// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { legalAnswers } from '../core/answer/answer';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation } from '../core/chart/chart';
import type { HandClass } from '../core/chart/hand-class';
import type { DeckRecord } from '../core/deck/deck-record';
import { gradeAdvanced } from '../core/grade/grade';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from '../storage/memory-store';
import { Progress } from './Progress';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.11 AC#2, AC#4, AC#5, AC#6 (REQ-020.4, REQ-014.3, REQ-023.5): Progress counts Focus answers as Advanced.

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

afterEach(cleanup);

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

interface Answered {
  readonly mode: 'advanced' | 'focus';
  readonly hand: HandClass;
  readonly seat: Seat;
  readonly situation: Situation;
  readonly grade: 'correct' | 'wrong';
  readonly deckId: string;
  readonly retry?: boolean;
}

/** A graded answer of `hand` in the spot, picking the first legal answer the chart grades as `grade`. */
function answer({ mode, hand, seat, situation, grade, deckId, retry }: Answered): AnswerRecord {
  const spot = { seat, situation };
  const pick = legalAnswers(spot).find((a) => gradeAdvanced(spot, hand, a).grade === grade);
  if (pick === undefined) throw new Error(`No ${grade} answer for ${hand} in ${seat} ${situation}`);
  const built = buildAnswerRecord({
    mode,
    hand,
    cards: cardsOf(hand),
    spot,
    answer: pick,
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId,
    lessonId: null,
    retry,
  });
  expect(built.grade).toBe(grade);
  return built;
}

const deck = (id: string, mode: 'advanced' | 'focus', startedAt: number): DeckRecord => ({
  schemaVersion: 1,
  id,
  mode,
  size: 10,
  startedAt,
  endedAt: startedAt + 1,
  status: 'finished',
  ...(mode === 'focus' ? { filter: { group: 'any', level: 'any' } } : {}),
});

function show(answers: readonly AnswerRecord[], decks: readonly DeckRecord[] = []): HTMLElement {
  return mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
      decks={decks}
    >
      <Progress />
    </StoredProgressProvider>,
  );
}

const row = (el: HTMLElement, id: string) =>
  [...el.querySelectorAll(`tr[data-category="${id}"] td`)].map((td) => td.textContent);
const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-part="${name}"]`)?.textContent ?? null;

it('Advanced overall and Late count Focus answers', () => {
  const el = show([
    ...Array.from({ length: 6 }, () =>
      answer({
        mode: 'advanced',
        hand: 'AA',
        seat: 'CO',
        situation: 'unopened',
        grade: 'correct',
        deckId: 'a',
      }),
    ),
    ...Array.from({ length: 6 }, () =>
      answer({
        mode: 'focus',
        hand: 'AA',
        seat: 'BTN',
        situation: 'limpers',
        grade: 'correct',
        deckId: 'f',
      }),
    ),
  ]);
  expect(row(el, 'advanced')).toEqual(['100.0% (0 Acceptable)', '12 cards']);
  expect(row(el, 'late')).toEqual(['100.0% (0 Acceptable)', '12 cards']);
  expect(row(el, 'level-1')).toEqual(['Not enough cards yet', '6 cards']);
  expect(row(el, 'level-2')).toEqual(['Not enough cards yet', '6 cards']);
});

it('a Focus miss reviewed in an Advanced deck counts for recall', () => {
  const spot = { hand: 'KQo', seat: 'LJ', situation: 'unopened' } as const;
  const el = show([
    answer({ ...spot, mode: 'focus', grade: 'wrong', deckId: 'f1' }),
    answer({ ...spot, mode: 'advanced', grade: 'correct', deckId: 'a1' }),
  ]);
  expect(part(el, 'recall')).toBe('100.0% (0 Acceptable)');
  expect(part(el, 'recall-reviews')).toBe('1 review');
});

it('finished Focus decks join the chart and the total', () => {
  const decks = [
    deck('a1', 'advanced', T),
    deck('f1', 'focus', T + 1),
    deck('a2', 'advanced', T + 2),
  ];
  const el = show(
    decks.map((d) =>
      answer({
        mode: d.mode === 'focus' ? 'focus' : 'advanced',
        hand: 'AA',
        seat: 'LJ',
        situation: 'unopened',
        grade: 'correct',
        deckId: d.id,
      }),
    ),
    decks,
  );
  expect(el.querySelectorAll('svg[data-part="deck-chart"] circle')).toHaveLength(3);
  expect(part(el, 'decks-finished')).toBe('3');
});

it('a retry Focus Wrong leaves Advanced overall unchanged', () => {
  const el = show([
    ...Array.from({ length: 10 }, () =>
      answer({
        mode: 'advanced',
        hand: 'AA',
        seat: 'UTG',
        situation: 'unopened',
        grade: 'correct',
        deckId: 'a',
      }),
    ),
    answer({
      mode: 'focus',
      hand: '72o',
      seat: 'UTG',
      situation: 'unopened',
      grade: 'wrong',
      deckId: 'f',
      retry: true,
    }),
  ]);
  expect(row(el, 'advanced')).toEqual(['100.0% (0 Acceptable)', '10 cards']);
});
