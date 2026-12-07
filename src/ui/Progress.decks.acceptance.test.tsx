// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import type { DeckRecord, DeckStatus } from '../core/deck/deck-record';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIERS, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { Progress } from './Progress';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.5 AC#1–AC#6 (REQ-030.4, REQ-030.5, REQ-023.7, REQ-014.3): the Decks section of Progress.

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

/** A Basic answer of AA in `deckId`: the right tier, or a tier at least two steps off. */
function basic(deckId: string, grade: 'correct' | 'wrong', retry = false): AnswerRecord {
  const right = tierOf('AA');
  const built = buildAnswerRecord({
    mode: 'basic',
    hand: 'AA',
    cards: cardsOf('AA'),
    spot: null,
    answer: grade === 'correct' ? right : TIERS.indexOf(right) <= 2 ? 'trash' : 'premium',
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId,
    lessonId: null,
    retry,
  });
  expect(built.grade).toBe(grade);
  return built;
}

/** A Correct Advanced answer (AA raises unopened from LJ) in `deckId`. */
function advanced(deckId: string): AnswerRecord {
  const built = buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: cardsOf('AA'),
    spot: { seat: 'LJ', situation: 'unopened' },
    answer: 'raise',
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId,
    lessonId: null,
  });
  expect(built.grade).toBe('correct');
  return built;
}

function lesson(): AnswerRecord {
  return buildAnswerRecord({
    mode: 'lesson',
    hand: 'AA',
    cards: cardsOf('AA'),
    spot: null,
    answer: tierOf('AA'),
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId: null,
    lessonId: 'lesson-1',
  });
}

const deck = (id: string, startedAt: number, status: DeckStatus = 'finished'): DeckRecord => ({
  schemaVersion: 1,
  id,
  mode: 'basic',
  size: 10,
  startedAt,
  endedAt: status === 'in-progress' ? null : startedAt + 1,
  status,
});

const scored = (deckId: string, correct: number, wrong: number): AnswerRecord[] => [
  ...Array.from({ length: correct }, () => basic(deckId, 'correct')),
  ...Array.from({ length: wrong }, () => basic(deckId, 'wrong')),
];

function show(decks: readonly DeckRecord[], answers: readonly AnswerRecord[]): HTMLElement {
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

const rows = (el: HTMLElement) =>
  [...el.querySelectorAll('[data-part="deck-points"] tbody tr')].map((tr) => [
    tr.querySelector('th')?.textContent,
    tr.querySelector('td')?.textContent,
  ]);
const circles = (el: HTMLElement) => el.querySelectorAll('svg[data-part="deck-chart"] circle');
const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-part="${name}"]`)?.textContent ?? null;

it('Progress shows the last 30 finished decks and the totals', () => {
  // AC#1: 35 finished decks; deck i (1..35) scores i/40, given in shuffled order.
  const ordered = Array.from({ length: 35 }, (_, k) => deck(`d${String(k + 1)}`, T + k));
  const shuffled = ordered.map((_, k) => ordered[(k * 8) % 35] as DeckRecord);
  let el = show(
    shuffled,
    ordered.flatMap((d, k) => scored(d.id, k + 1, 40 - (k + 1))),
  );
  expect(circles(el)).toHaveLength(30);
  expect(rows(el)).toEqual(
    Array.from({ length: 30 }, (_, i) => [
      `Deck ${String(i + 1)}`,
      `${((100 * (i + 6)) / 40).toFixed(1)}%`,
    ]),
  );
  expect(rows(el)[0]).toEqual(['Deck 1', '15.0%']);
  expect(rows(el)[29]).toEqual(['Deck 30', '87.5%']);

  // AC#2
  el = show(
    [deck('c', 3), deck('a', 1), deck('b', 2)],
    [...scored('c', 10, 0), ...scored('a', 8, 2), ...scored('b', 9, 1)],
  );
  expect(rows(el)).toEqual([
    ['Deck 1', '80.0%'],
    ['Deck 2', '90.0%'],
    ['Deck 3', '100.0%'],
  ]);
  expect(circles(el)).toHaveLength(3);
  const h2s = [...el.querySelectorAll('h2')].map((h) => h.textContent);
  expect(h2s.indexOf('Decks')).toBeGreaterThan(h2s.indexOf('Levels'));
  expect(h2s.indexOf('Levels')).toBeGreaterThan(-1);

  // AC#3: the retry Wrong is left out.
  el = show([deck('r', 1)], [...scored('r', 9, 1), basic('r', 'wrong', true)]);
  expect(rows(el)).toEqual([['Deck 1', '90.0%']]);

  // AC#4
  el = show(
    [deck('f1', 1), deck('x', 2, 'discarded'), deck('f2', 3), deck('p', 4, 'in-progress')],
    ['f1', 'x', 'f2', 'p'].flatMap((id) => scored(id, 3, 1)),
  );
  expect(rows(el)).toHaveLength(2);
  expect(part(el, 'decks-finished')).toBe('2');

  // AC#5: 120 Basic and Advanced answers over finished, discarded and in-progress decks, 3 retries, 5 lessons.
  const ids = ['f', 'x', 'p'];
  el = show(
    [deck('f', 1), deck('x', 2, 'discarded'), deck('p', 3, 'in-progress')],
    [
      ...Array.from({ length: 120 }, (_, i) =>
        i % 2 === 0
          ? basic(ids[i % 3] as string, i % 4 === 0 ? 'wrong' : 'correct')
          : advanced(ids[i % 3] as string),
      ),
      ...Array.from({ length: 3 }, () => basic('f', 'wrong', true)),
      ...Array.from({ length: 5 }, lesson),
    ],
  );
  expect(part(el, 'cards-answered')).toBe('120');

  // AC#6: a fresh install, no provider.
  history.replaceState(null, '', '/#/progress');
  el = mount(<App />);
  expect(el.querySelector('h1')?.textContent).toBe('Progress');
  expect(circles(el)).toHaveLength(0);
  expect(el.querySelector('svg[data-part="deck-chart"]')).toBeNull();
  expect(part(el, 'cards-answered')).toBe('0');
  expect(part(el, 'decks-finished')).toBe('0');
  expect(part(el, 'deck-chart-empty')).toBe('Finish a deck to see its accuracy here.');
});
