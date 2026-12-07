// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIERS, tierOf } from '../core/tier/tier';
import { Progress } from './Progress';
import { StoredAnswersContext } from './stored-answers';

// TASK-9.4 AC#1, AC#2, AC#7 (REQ-030.7, REQ-030.9): missed-card recall on Progress.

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

/** A Basic answer of `hand`: the right tier, or a tier at least two steps off. */
function basic(hand: HandClass, grade: 'correct' | 'wrong', retry = false): AnswerRecord {
  const right = tierOf(hand);
  const built = buildAnswerRecord({
    mode: 'basic',
    hand,
    cards: cardsOf(hand),
    spot: null,
    answer: grade === 'correct' ? right : TIERS.indexOf(right) <= 2 ? 'trash' : 'premium',
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId: 'old',
    lessonId: null,
    retry,
  });
  expect(built.grade).toBe(grade);
  return built;
}

function show(answers: readonly AnswerRecord[]): HTMLElement {
  return mount(
    <StoredAnswersContext.Provider value={answers}>
      <Progress />
    </StoredAnswersContext.Provider>,
  );
}

const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-part="${name}"]`)?.textContent ?? null;

it('Progress shows missed-card recall with its reviews and 80% target', () => {
  let el = show([
    basic('AKo', 'wrong'),
    basic('72o', 'wrong'),
    basic('AKo', 'correct'),
    basic('72o', 'wrong'),
  ]);
  expect(el.querySelector('strong[data-part="recall"]')?.textContent).toBe('50.0% (0 Acceptable)');
  expect(part(el, 'recall-reviews')).toBe('2 reviews');
  expect(part(el, 'recall-target')).toBe('Target: 80%. Below target');

  const headings = [...el.querySelectorAll('h2, table')].map((n) =>
    n.tagName === 'TABLE' ? 'table' : n.textContent,
  );
  const at = headings.indexOf('Missed-card recall');
  expect(headings.slice(at - 2, at + 2)).toEqual([
    'Mastery',
    'table',
    'Missed-card recall',
    'Levels',
  ]);

  const hands = ['AA', 'KK', 'QQ', 'JJ', 'TT', '99', '88', '77', 'AKs', 'AQs'];
  el = show([
    ...hands.map((h) => basic(h, 'wrong')),
    ...hands.map((h, i) => basic(h, i < 8 ? 'correct' : 'wrong')),
  ]);
  expect(part(el, 'recall')).toBe('80.0% (0 Acceptable)');
  expect(part(el, 'recall-reviews')).toBe('10 reviews');
  expect(part(el, 'recall-mark')).toBe('Target met');

  el = show([basic('AKo', 'wrong'), basic('AKo', 'correct', true)]);
  expect(part(el, 'recall')).toBe('— (0 Acceptable)');
  expect(part(el, 'recall-reviews')).toBe('0 reviews');
  expect(part(el, 'recall-target')).toBe('Target: 80%');
  expect(el.querySelector('[data-part="recall-mark"]')).toBeNull();
});
