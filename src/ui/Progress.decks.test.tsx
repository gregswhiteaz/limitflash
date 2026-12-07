// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { buildBasicDeck } from '../core/deck/deck';
import type { DeckRecord } from '../core/deck/deck-record';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { BasicDrill } from './BasicDrill';
import { Progress } from './Progress';
import { StoredProgressProvider } from './stored-progress';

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

/** Lets the store and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

function click(el: Element | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);

const finished = (id: string, startedAt: number): DeckRecord => ({
  schemaVersion: 1,
  id,
  mode: 'basic',
  size: 10,
  startedAt,
  endedAt: startedAt + 1,
  status: 'finished',
});

/** A Basic AA answer in `deckId`: Premium is Correct, Trash is Wrong. */
function aa(deckId: string, correct: boolean): AnswerRecord {
  return buildAnswerRecord({
    mode: 'basic',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: null,
    answer: correct ? tierOf('AA') : 'trash',
    answerMs: 1000,
    answeredAt: T,
    deckId,
    lessonId: null,
  });
}

function show(decks: readonly unknown[], answers: readonly AnswerRecord[], extra?: ReactNode) {
  return mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
      decks={decks}
    >
      {extra}
      <Progress />
    </StoredProgressProvider>,
  );
}

const circleAt = (el: HTMLElement) =>
  [...el.querySelectorAll('svg[data-part="deck-chart"] circle')].map((c) => [
    c.getAttribute('cx'),
    c.getAttribute('cy'),
  ]);
const polyline = (el: HTMLElement) =>
  el.querySelector('svg[data-part="deck-chart"] polyline')?.getAttribute('points') ?? null;
const part = (el: HTMLElement, name: string) =>
  el.querySelector(`[data-part="${name}"]`)?.textContent ?? null;
const rows = (el: HTMLElement) =>
  [...el.querySelectorAll('[data-part="deck-points"] tbody tr')].map((tr) => [
    tr.querySelector('th')?.textContent,
    tr.querySelector('td')?.textContent,
  ]);

it('chart geometry, a deck finished in session and invalid deck records', async () => {
  // One slot, one point at 50%.
  let el = show([finished('a', 1)], [aa('a', true), aa('a', false)]);
  expect(circleAt(el)).toEqual([['176', '72']]);
  expect(polyline(el)).toBeNull();
  const svg = el.querySelector('svg[data-part="deck-chart"]');
  expect(svg?.getAttribute('aria-hidden')).toBe('true');
  expect(svg?.getAttribute('viewBox')).toBe('0 0 320 160');

  // Three slots at 100%, 0% and 50%.
  el = show(
    [finished('a', 1), finished('b', 2), finished('c', 3)],
    [aa('a', true), aa('b', false), aa('c', true), aa('c', false)],
  );
  expect(circleAt(el)).toEqual([
    ['40', '8'],
    ['176', '136'],
    ['312', '72'],
  ]);
  expect(polyline(el)).toBe('40,8 176,136 312,72');

  // A deck finished in this session shows without a remount.
  const deck = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
  const first = deck[0];
  expect(first).toBeDefined();
  el = show([], [], <BasicDrill deckSize={10} seeds={() => S} />);
  await settle();
  expect(part(el, 'decks-finished')).toBe('0');
  click(buttonByText(el, TIER_NAMES[tierOf(first?.hand ?? 'AA')]));
  await settle();
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(part(el, 'decks-finished')).toBe('1');
  expect(part(el, 'cards-answered')).toBe('1');
  expect(rows(el)).toEqual([['Deck 1', '100.0%']]);

  // An invalid stored deck record is skipped.
  el = show([{ ...finished('bad', 1), status: 'done' }, finished('ok', 2)], []);
  expect(part(el, 'decks-finished')).toBe('1');
  expect(part(el, 'deck-chart-empty')).toBe('Finish a deck to see its accuracy here.');
});
