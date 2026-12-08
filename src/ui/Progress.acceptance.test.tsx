// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { chartAnswer, legalAnswers } from '../core/answer/answer';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { boundaryHands, type GradeLevel } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { TIERS, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { ROUTES, routeTableErrors } from './routes';
import { StoredProgressProvider } from './stored-progress';
import { SEVEN_STUB_ROUTES } from './stub-routes';

// TASK-9.1 (REQ-010.1, REQ-030.1–.3, REQ-030.6, REQ-030.8): the Progress screen.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const AT = 1765000000000;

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

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

/** Two cards forming `hand`: a pair or offsuit in clubs and diamonds, suited in clubs. */
function cardsOf(hand: HandClass): [Card, Card] {
  const high = RANK_CHARS.indexOf(hand.charAt(0));
  const low = RANK_CHARS.indexOf(hand.charAt(1));
  return [makeCard(high, 0), makeCard(low, hand.endsWith('s') ? 0 : 1)];
}

let clock = 0;

function record(
  card: Pick<AnsweredCard, 'mode' | 'hand' | 'spot' | 'answer' | 'retry'>,
  grade: GradeLevel,
): AnswerRecord {
  const lesson = card.mode === 'lesson';
  const built = buildAnswerRecord({
    ...card,
    cards: cardsOf(card.hand),
    answerMs: 1000,
    answeredAt: AT + clock++,
    deckId: lesson ? null : 'deck-1',
    lessonId: lesson ? 'lesson-1' : null,
  });
  expect(built.grade).toBe(grade);
  return built;
}

/** A Basic answer graded `grade`; 'timeout' is a time-out (Wrong). */
function basic(
  grade: GradeLevel | 'timeout',
  extra: { mode?: 'basic' | 'lesson'; retry?: boolean } = {},
): AnswerRecord {
  const mode = extra.mode ?? 'basic';
  const base = { mode, spot: null, retry: extra.retry };
  if (grade === 'timeout') return record({ ...base, hand: 'AA', answer: null }, 'wrong');
  if (grade === 'acceptable') {
    const hand = boundaryHands()[0] as HandClass;
    const i = TIERS.indexOf(tierOf(hand));
    const answer = TIERS[i === 0 ? 1 : i - 1];
    return record({ ...base, hand, answer: answer ?? null }, 'acceptable');
  }
  const answer = grade === 'correct' ? tierOf('AA') : 'trash';
  return record({ ...base, hand: 'AA', answer }, grade);
}

/** An Advanced AA answer in seat/situation, Correct or Wrong; 'timeout' is a time-out (Wrong). */
function advanced(
  seat: Seat,
  situation: Situation,
  grade: 'correct' | 'wrong' | 'timeout',
): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const right = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  const answer =
    grade === 'timeout'
      ? null
      : grade === 'correct'
        ? right
        : (legalAnswers(spot).find((a) => a !== right) ?? null);
  return record(
    { mode: 'advanced', hand: 'AA', spot, answer },
    grade === 'correct' ? 'correct' : 'wrong',
  );
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

function openProgress(answers: readonly AnswerRecord[]): HTMLElement {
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

/** [accuracy cell, based-on cell] of a mastery row. */
function row(el: HTMLElement, id: string): [string, string] {
  const tr = el.querySelector(`tr[data-category="${id}"]`);
  expect(tr, id).toBeTruthy();
  const cells = [...(tr as HTMLElement).querySelectorAll('td')].map((td) => td.textContent);
  return [cells[0] ?? '', cells[1] ?? ''];
}

const NOT_ENOUGH = 'Not enough cards yet';

it('Home lists Progress after Chart and before Settings, Progress opens and Back to Home returns', async () => {
  expect(ROUTES.map(({ id, label, path, order }) => ({ id, label, path, order }))).toContainEqual({
    id: 'progress',
    label: 'Progress',
    path: '/progress',
    order: 6,
  });
  expect(routeTableErrors(ROUTES)).toEqual([]);

  const labels = (el: HTMLElement) =>
    [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => a.textContent);

  history.replaceState(null, '', '/');
  const withStubs = [...ROUTES, ...SEVEN_STUB_ROUTES.filter(() => false)];
  expect(labels(mount(<App routes={withStubs} />))).toEqual([
    'Learn',
    'Basic drill',
    'Advanced drill',
    'Focus drill',
    'Chart',
    'Progress',
    'Settings',
  ]);

  const el = mount(<App />);
  const home = [
    'Learn',
    'Basic drill',
    'Advanced drill',
    'Focus drill',
    'Chart',
    'Progress',
    'Settings',
  ];
  expect(labels(el)).toEqual(home);

  await click([...el.querySelectorAll('a')].find((a) => a.textContent === 'Progress'));

  expect(location.hash).toBe('#/progress');
  expect([...el.querySelectorAll('h1')].map((h) => h.textContent)).toEqual(['Progress']);

  await click([...el.querySelectorAll('a')].find((a) => a.textContent === 'Back to Home'));

  expect(location.hash).toBe('#/');
  expect(labels(el)).toEqual(home);
});

it('a fresh install lists the 12 categories with Not enough cards yet and both storage notices', () => {
  history.replaceState(null, '', '/#/progress');
  const el = mount(<App />);
  const rows = [...el.querySelectorAll('tr[data-category]')];
  expect(rows.map((tr) => tr.querySelector('th')?.textContent)).toEqual([
    'Basic',
    'Advanced overall',
    'Early',
    'Middle',
    'Late',
    'Blinds',
    'Level 1',
    'Level 2',
    'Level 3',
    'Level 4',
    'Level 5',
    'Level 6',
  ]);
  for (const tr of rows) {
    expect(tr.querySelectorAll('td')[0]?.textContent).toBe(NOT_ENOUGH);
  }
  const text = el.textContent;
  expect(text).toContain('Progress is stored on this device only.');
  expect(text).toContain('Safari can clear this data when the app goes unopened for weeks.');
});

it('Basic mastery is over the last 50 of 60 answers', () => {
  const answers = [
    ...times(10, () => basic('wrong')),
    ...times(45, () => basic('correct')),
    ...times(2, () => basic('acceptable')),
    ...times(2, () => basic('wrong')),
    basic('timeout'),
  ];
  expect(answers).toHaveLength(60);
  expect(row(openProgress(answers), 'basic')).toEqual(['94.0% (2 Acceptable)', '50 cards']);
});

it('Advanced overall reads 75.0% over 12 answers', () => {
  const answers = [
    ...times(5, () => advanced('UTG', 'unopened', 'correct')),
    ...times(4, () => advanced('CO', 'limpers', 'correct')),
    ...times(2, () => advanced('HJ', 'unopened', 'wrong')),
    advanced('BTN', 'raise', 'wrong'),
  ];
  expect(row(openProgress(answers), 'advanced')).toEqual(['75.0% (0 Acceptable)', '12 cards']);
});

it('LJ unopened and BB limpers answers fill Middle, Blinds, Level 1 and Level 2 only', () => {
  const el = openProgress([
    ...times(10, () => advanced('LJ', 'unopened', 'correct')),
    ...times(10, () => advanced('BB', 'limpers', 'wrong')),
  ]);
  for (const id of ['middle', 'level-1']) {
    expect(row(el, id), id).toEqual(['100.0% (0 Acceptable)', '10 cards']);
  }
  for (const id of ['blinds', 'level-2']) {
    expect(row(el, id), id).toEqual(['0.0% (0 Acceptable)', '10 cards']);
  }
  expect(row(el, 'advanced')).toEqual(['50.0% (0 Acceptable)', '20 cards']);
  for (const id of ['basic', 'early', 'late', 'level-3', 'level-4', 'level-5', 'level-6']) {
    expect(row(el, id)[0], id).toBe(NOT_ENOUGH);
  }
});

it('Basic needs 10 answers before it shows a percentage', () => {
  const nine = times(9, () => basic('correct'));
  expect(row(openProgress(nine), 'basic')[0]).toBe(NOT_ENOUGH);
  expect(row(openProgress([...nine, basic('wrong')]), 'basic')).toEqual([
    '90.0% (0 Acceptable)',
    '10 cards',
  ]);
});

it('retry and lesson answers are left out of Basic mastery', () => {
  const answers = [
    ...times(10, () => basic('correct')),
    basic('wrong', { retry: true }),
    basic('wrong', { mode: 'lesson' }),
    basic('wrong', { mode: 'lesson' }),
    basic('wrong', { retry: true }),
    basic('wrong', { mode: 'lesson' }),
    basic('wrong', { mode: 'lesson' }),
    basic('wrong', { mode: 'lesson' }),
  ];
  expect(row(openProgress(answers), 'basic')).toEqual(['100.0% (0 Acceptable)', '10 cards']);
});

it('levels 1 to 3 show as unlocked and 4 to 6 as locked', () => {
  const levelItems = (el: HTMLElement) =>
    [...el.querySelectorAll('li[data-level]')].map((li) => [
      li.getAttribute('data-level'),
      li.getAttribute('data-unlocked'),
      li.textContent,
    ]);

  expect(levelItems(openProgress([]))).toEqual([
    ['1', 'true', 'Level 1 (unopened): unlocked'],
    ['2', 'false', 'Level 2 (limpers): locked'],
    ['3', 'false', 'Level 3 (raise): locked'],
    ['4', 'false', 'Level 4 (raise-and-calls): locked'],
    ['5', 'false', 'Level 5 (re-raise, re-raise-not-mine): locked'],
    ['6', 'false', 'Level 6 (blind-defence-early, blind-defence): locked'],
  ]);

  const answers = [
    ...times(5, () => advanced('UTG', 'unopened', 'wrong')),
    ...times(45, () => advanced('UTG', 'unopened', 'correct')),
    ...times(5, () => advanced('CO', 'limpers', 'wrong')),
    ...times(45, () => advanced('CO', 'limpers', 'correct')),
  ];
  expect(unlockedLevels(answers)).toEqual([1, 2, 3]);
  expect(levelItems(openProgress(answers))).toEqual([
    ['1', 'true', 'Level 1 (unopened): unlocked'],
    ['2', 'true', 'Level 2 (limpers): unlocked'],
    ['3', 'true', 'Level 3 (raise): unlocked'],
    ['4', 'false', 'Level 4 (raise-and-calls): locked'],
    ['5', 'false', 'Level 5 (re-raise, re-raise-not-mine): locked'],
    ['6', 'false', 'Level 6 (blind-defence-early, blind-defence): locked'],
  ]);
}, 30_000);
