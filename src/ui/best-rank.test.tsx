// @vitest-environment happy-dom
import { act, useContext, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { rankOf } from '../core/rank/rank';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { StoredValue } from '../storage/progress-store';
import {
  StoredProgressContext,
  StoredProgressProvider,
  type StoredProgressValue,
} from './stored-progress';

// TASK-9.8 SPEC-08: the provider seeds its best rank from the loaded slot and the launch rank.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;

afterEach(() => {
  act(() => root?.unmount());
  root = undefined;
  vi.restoreAllMocks();
});

let at = 0;
const basic = (correct: boolean): AnswerRecord =>
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot: null,
    answer: correct ? 'premium' : 'trash',
    answerMs: 1000,
    answeredAt: 1765000000000 + at++,
    deckId: 'd',
    lessonId: null,
  });
const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

let context: StoredProgressValue | undefined;

function Probe(): null {
  const value = useContext(StoredProgressContext);
  useEffect(() => {
    context = value;
  });
  return null;
}

function mount(answers: readonly AnswerRecord[], highestRank?: StoredValue): void {
  root = createRoot(document.createElement('div'));
  act(() =>
    root?.render(
      <StoredProgressProvider
        store={createMemoryProgressStore()}
        answers={answers}
        schedules={new Map()}
        highestRank={highestRank}
      >
        <Probe />
      </StoredProgressProvider>,
    ),
  );
}

const best = () => context?.best;

it('the provider seeds the best from the stored slot and the current rank', () => {
  const apprentice = times(100, () => basic(true));
  expect(rankOf(apprentice)).toBe('apprentice');
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);

  // An existing learner with no stored best.
  mount(apprentice);
  expect(best()).toBe('apprentice');
  act(() => root?.unmount());

  // A stored best above the current rank.
  mount([], 'regular');
  expect(best()).toBe('regular');
  act(() => root?.unmount());

  // A stored best below the current rank.
  mount(apprentice, 'novice');
  expect(best()).toBe('apprentice');
  act(() => root?.unmount());
  expect(error).not.toHaveBeenCalled();

  // Invalid slots are ignored and logged once each.
  for (const invalid of ['Regular', 42, {}] as StoredValue[]) {
    error.mockClear();
    mount(apprentice, invalid);
    expect(best()).toBe('apprentice');
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith('Stored best rank is invalid; ignoring', invalid);
    act(() => root?.unmount());
  }

  // The default context, outside any provider.
  root = createRoot(document.createElement('div'));
  act(() => root?.render(<Probe />));
  expect(best()).toBe('novice');
  expect(context?.bestAfter(basic(true))).toBe('novice');
  act(() => root?.unmount());

  // bestAfter includes every record recorded so far, even before a render, and the best never goes down.
  mount(times(98, () => basic(true)));
  expect(best()).toBe('novice');
  expect(context?.bestAfter(basic(true))).toBe('novice');
  act(() => {
    context?.recordAnswer(basic(true), null);
    expect(context?.bestAfter(basic(true))).toBe('apprentice');
    context?.recordAnswer(basic(true), null);
  });
  expect(best()).toBe('apprentice');
  act(() => {
    for (const wrong of times(16, () => basic(false))) context?.recordAnswer(wrong, null);
  });
  expect(best()).toBe('apprentice');
  expect(context?.bestAfter(basic(false))).toBe('apprentice');
});
