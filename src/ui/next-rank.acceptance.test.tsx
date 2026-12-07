// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatPercent, type Accuracy } from '../core/accuracy/accuracy';
import { chartAnswer, legalAnswers } from '../core/answer/answer';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { LEVELS, unlockedLevels } from '../core/level/level';
import { evaluateRank, rankOf, type RankId } from '../core/rank/rank';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.9 AC#1–AC#6 (REQ-031.7): Progress shows the next rank and each condition of its rule.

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

/** An Advanced AA answer in seat/situation, Correct or Wrong (a legal non-chart answer). */
function advanced(seat: Seat, situation: Situation, grade: 'correct' | 'wrong'): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const right = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  const answer =
    grade === 'correct' ? right : (legalAnswers(spot).find((a) => a !== right) ?? null);
  return record({ mode: 'advanced', hand: 'AA', spot, answer }, grade);
}

/** A timed-out Advanced AA answer: Wrong, never Major. */
function timedOut(seat: Seat, situation: Situation): AnswerRecord {
  const built = record(
    { mode: 'advanced', hand: 'AA', spot: { seat, situation }, answer: null },
    'wrong',
  );
  expect(built.major).toBe(false);
  return built;
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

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

function showProgress(answers: readonly AnswerRecord[], highestRank?: RankId): HTMLElement {
  history.replaceState(null, '', '/#/progress');
  return mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
      highestRank={highestRank}
    >
      <App />
    </StoredProgressProvider>,
  );
}

const nextRank = (el: HTMLElement) => el.querySelector('[data-part="next-rank"]')?.textContent;

/** Each condition row as [text, met]. */
const rows = (el: HTMLElement) =>
  [...el.querySelectorAll('ul.next-rank-conditions li')].map((li) => [
    li.querySelector('[data-part="condition-text"]')?.textContent,
    li.getAttribute('data-met'),
  ]);

/** The Advanced accuracy over the last `window` counted cards of `answers`, as shown. */
function advancedPercent(answers: readonly AnswerRecord[], rank: RankId, window: number): string {
  const result = evaluateRank(answers)
    .rules.find((r) => r.rank === rank)
    ?.conditions.find((c) => c.condition.kind === 'accuracy');
  expect(result?.condition).toMatchObject({ pool: 'advanced', window });
  return formatPercent(result?.value as Accuracy);
}

/** SPEC-02: Apprentice with levels 1 and 2 unlocked and 80.0% over the last 100 Advanced cards. */
const apprenticeHistory = (): AnswerRecord[] => [
  ...times(100, basicCorrect),
  ...times(50, () => advanced('UTG', 'unopened', 'correct')),
  ...times(20, () => advanced('CO', 'limpers', 'wrong')),
  ...times(30, () => advanced('CO', 'limpers', 'correct')),
];

const APPRENTICE_ROWS = [
  ['Apprentice met: yes', 'true'],
  ['Levels 1 to 3 unlocked: no (2 of 3)', 'false'],
  ['Advanced accuracy over the last 100 cards: 80.0% (needs 85.0%)', 'false'],
];

it('a fresh install shows the Apprentice conditions', () => {
  const el = showProgress([]);
  expect(nextRank(el)).toBe('Apprentice');
  expect(rows(el)).toEqual([
    ['Basic accuracy over the last 100 cards: — (needs 85.0%)', 'false'],
    ['Basic cards answered: 0 (needs 100)', 'false'],
  ]);
  expect(el.querySelector('ul.next-rank-conditions')?.getAttribute('aria-label')).toBe(
    'Conditions for Apprentice',
  );
  expect(el.querySelector('ul.next-rank-conditions li')?.textContent).toBe(
    '✗ Not met: Basic accuracy over the last 100 cards: — (needs 85.0%)',
  );
  expect(el.querySelector('[data-part="next-rank-top"]')).toBeNull();
});

it('an Apprentice with levels 1 and 2 at 80.0% sees the Regular conditions', () => {
  const answers = apprenticeHistory();
  expect(rankOf(answers)).toBe('apprentice');
  expect(unlockedLevels(answers)).toEqual([1, 2]);
  const el = showProgress(answers);
  expect(nextRank(el)).toBe('Regular');
  expect(rows(el)).toEqual(APPRENTICE_ROWS);
  expect(el.querySelector('ul.next-rank-conditions li')?.textContent).toBe(
    '✓ Met: Apprentice met: yes',
  );
});

it('a Regular with 5 levels at 88.0% sees the Solid conditions', () => {
  const answers = [
    ...times(100, basicCorrect),
    ...times(50, () => advanced('UTG', 'unopened', 'correct')),
    ...times(50, () => advanced('CO', 'limpers', 'correct')),
    ...times(50, () => advanced('BTN', 'raise', 'correct')),
    ...times(9, () => advanced('BTN', 'raise-and-calls', 'wrong')),
    ...times(50, () => advanced('BTN', 'raise-and-calls', 'correct')),
    ...Array.from({ length: 100 }, (_, i) =>
      advanced('BTN', 're-raise', i % 7 === 0 ? 'wrong' : 'correct'),
    ),
  ];
  expect(rankOf(answers)).toBe('regular');
  expect(unlockedLevels(answers)).toEqual([1, 2, 3, 4, 5]);
  expect(advancedPercent(answers, 'regular', 100)).toBe('85.0%');
  expect(evaluateRank(answers).rules[2]?.conditions[2]?.value).toMatchObject({
    answered: 200,
    correct: 176,
  });
  const el = showProgress(answers);
  expect(nextRank(el)).toBe('Solid');
  expect(rows(el)).toEqual([
    ['Regular met: yes', 'true'],
    ['All 6 levels unlocked: no (5 of 6)', 'false'],
    ['Advanced accuracy over the last 200 cards: 88.0% (needs 90.0%)', 'false'],
  ]);
}, 30_000);

it('a Solid at 93.5% with 7 situations and 1 Major sees the Casino-ready conditions', () => {
  const seven = SPOTS.filter(([, situation]) => situation !== 'blind-defence');
  const answers = [
    ...times(100, basicCorrect),
    ...SPOTS.slice(0, 5).flatMap(([seat, situation]) =>
      times(50, () => advanced(seat, situation, 'correct')),
    ),
    ...Array.from({ length: 200 }, (_, i) => {
      const [seat, situation] = seven[i % seven.length] as readonly [Seat, Situation];
      if (i === 198) {
        expect(situation).toBe('raise');
        return record(
          { mode: 'advanced', hand: 'AA', spot: { seat, situation }, answer: 'fold' },
          'wrong',
        );
      }
      // 12 time-outs, at i = 0, 16, …, 176.
      if (i % 16 === 0 && i < 192) return timedOut(seat, situation);
      return advanced(seat, situation, 'correct');
    }),
  ];
  expect(answers.at(-2)?.major).toBe(true);
  expect(answers.filter((a) => a.major)).toHaveLength(1);
  expect(answers.filter((a) => a.timedOut)).toHaveLength(12);
  expect(unlockedLevels(answers)).toEqual(LEVELS);
  expect(rankOf(answers)).toBe('solid');
  const el = showProgress(answers);
  expect(nextRank(el)).toBe('Casino-ready');
  expect(rows(el)).toEqual([
    ['Solid met: yes', 'true'],
    ['Advanced accuracy over the last 200 cards: 93.5% (needs 95.0%)', 'false'],
    ['Situations in the last 200 cards: 7 of 8 (needs 8)', 'false'],
    ['Major errors in the last 100 cards: 1 (needs 0)', 'false'],
  ]);
}, 30_000);

it('an Apprentice with best Solid sees the Regular conditions', () => {
  const answers = apprenticeHistory();
  expect(rankOf(answers)).toBe('apprentice');
  const el = showProgress(answers, 'solid');
  expect(el.querySelector('strong[data-part="best-rank"]')?.textContent).toBe('Solid');
  expect(nextRank(el)).toBe('Regular');
  expect(rows(el)).toEqual(APPRENTICE_ROWS);
});

it('Casino-ready shows Top rank reached instead of conditions', () => {
  const answers = [
    ...times(100, basicCorrect),
    ...SPOTS.slice(0, 5).flatMap(([seat, situation]) =>
      times(50, () => advanced(seat, situation, 'correct')),
    ),
    ...Array.from({ length: 200 }, (_, i) => {
      const [seat, situation] = SPOTS[i % SPOTS.length] as readonly [Seat, Situation];
      return advanced(seat, situation, 'correct');
    }),
  ];
  expect(rankOf(answers)).toBe('casino-ready');
  const el = showProgress(answers);
  expect(el.querySelector('[data-part="next-rank-top"]')?.textContent).toBe('Top rank reached');
  expect(el.querySelector('[data-part="next-rank"]')).toBeNull();
  expect(el.querySelector('ul.next-rank-conditions')).toBeNull();
}, 30_000);
