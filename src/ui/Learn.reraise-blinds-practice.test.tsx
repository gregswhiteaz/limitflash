// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { SEATS } from '../core/chart/chart';
import type { DealtAdvancedCard } from '../core/deal/advanced-card';
import { unlockedLevels } from '../core/level/level';
import type { Lesson } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { dealAdvancedPractice } from '../core/lesson/practice';
import { actionLine } from '../core/prior-action/action-line';
import { createRandom } from '../core/random/random';
import type { AnswerRecord } from '../core/record/answer-record';
import { scheduleAnswer, type CardSchedule } from '../core/schedule/schedule';
import { seatLabel } from '../core/seat/seat-group';
import { createMemoryProgressStore } from '../storage/memory-store';
import { Learn } from './Learn';
import { LessonPractice } from './LessonPractice';
import { LessonTicksProvider } from './lesson-ticks';
import { StoredAnswersContext } from './stored-answers';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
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

/** Lets the memory store and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const lessonButtons = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Lessons"] button')].map((b) => b.textContent);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const answerTexts = (el: HTMLElement) =>
  [
    ...(el.querySelector('[role="group"][aria-label="Your action"]')?.querySelectorAll('button') ??
      []),
  ].map((b) => b.textContent);
const status = (el: HTMLElement) => el.querySelector('.feedback-grade[role="status"]');
const feedbackLines = (el: HTMLElement) =>
  [...el.querySelectorAll('dl.feedback-lines dt, dl.feedback-lines dd')].map((n) => n.textContent);
const actionLineText = (el: HTMLElement) =>
  el.querySelector('[data-part="action-line"]')?.textContent;

function lessonByNumber(n: number): Lesson {
  const lesson = LESSONS.find((l) => l.number === n);
  expect(lesson).toBeDefined();
  return lesson as Lesson;
}

const SEVEN = [
  '1 Hand tiers',
  '2 Position and seat groups',
  '3 Folded to you',
  '4 Behind limpers',
  '5 Facing a raise',
  '6 Re-raises',
  '7 Playing the blinds',
];

it('the Learn screen lists all 7 lessons in order and lessons 6 and 7 end in Start practice after 4 pages', async () => {
  const el = mount(<Learn store={createMemoryProgressStore()} />);
  expect(headings(el)).toEqual(['Learn']);
  expect(lessonButtons(el)).toEqual(SEVEN);

  for (const [number, title] of [
    [6, 'Re-raises'],
    [7, 'Playing the blinds'],
  ] as const) {
    await click(buttonByText(el, `${number} ${title}`));
    expect(headings(el)).toEqual([title]);
    expect(position(el)).toBe('1 / 4');
    for (let k = 0; k < 3; k++) await click(buttonByText(el, 'Next'));
    expect(position(el)).toBe('4 / 4');
    expect(buttonByText(el, 'Next')).toBeUndefined();
    expect(buttonByText(el, 'Previous')).toBeDefined();
    expect(buttonByText(el, 'All lessons')).toBeDefined();
    expect(buttonByText(el, 'Start practice')).toBeDefined();
    await click(buttonByText(el, 'All lessons'));
    expect(headings(el)).toEqual(['Learn']);
  }
});

it("with only level 1 unlocked lesson 6's practice deals re-raise and re-raise-not-mine cards and is not blocked", async () => {
  expect(unlockedLevels([])).toEqual([1]);
  const store = createMemoryProgressStore();
  const expected = dealAdvancedPractice(createRandom(7), ['re-raise', 're-raise-not-mine']);
  expect(new Set(expected.map((c) => c.spot.situation))).toEqual(
    new Set(['re-raise', 're-raise-not-mine']),
  );
  const el = mount(
    <StoredAnswersContext.Provider value={[]}>
      <LessonTicksProvider stored={new Map()}>
        <Learn store={store} seed={7} />
      </LessonTicksProvider>
    </StoredAnswersContext.Provider>,
  );
  await click(buttonByText(el, '6 Re-raises'));
  while (buttonByText(el, 'Next')) await click(buttonByText(el, 'Next'));
  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Re-raises practice']);
  expect(position(el)).toBe('1 / 5');

  for (let i = 1; i <= 5; i++) {
    const card = expected[i - 1] as DealtAdvancedCard;
    expect(position(el)).toBe(`${i} / 5`);
    expect(el.querySelector('[data-part="your-seat"]')?.textContent).toBe(
      seatLabel(card.spot.seat),
    );
    expect(actionLineText(el)).toBe(actionLine(card.prior, card.spot.seat));
    expect(actionLineText(el)).toContain('re-raises');
    expect(answerTexts(el)).toEqual(['Fold', 'Call', 'Raise']);
    await click(buttonByText(el, 'Fold'));
    expect(status(el)).toBeTruthy();
    await click(buttonByText(el, 'Continue'));
  }

  expect(headings(el)).toEqual(['Learn']);
  expect(el.querySelector('p[role="status"].lesson-completed')?.textContent).toBe(
    'Re-raises completed',
  );
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(5));
  const records = await store.readAnswers();
  expect(records.map((r) => [r.spot?.seat, r.spot?.situation, r.hand])).toEqual(
    expected.map((c) => [c.spot.seat, c.spot.situation, c.hand]),
  );
  for (const r of records) {
    expect(r.mode).toBe('lesson');
    expect(r.lessonId).toBe('lesson-6');
    expect(r.deckId).toBeNull();
  }
}, 30_000);

it('a lesson 6 card JJ in BB re-raise is graded, recorded and scheduled under adv:BB:re-raise:JJ', async () => {
  const jj: DealtAdvancedCard = {
    spot: { seat: 'BB', situation: 're-raise' },
    hand: 'JJ',
    cards: [makeCard(9, 3), makeCard(9, 2)],
    prior: [
      { seat: 'UTG', kind: 'limp' },
      { seat: 'UTG+1', kind: 'limp' },
      ...SEATS.slice(SEATS.indexOf('MP'), SEATS.indexOf('SB')).map((seat) => ({
        seat,
        kind: 'fold' as const,
      })),
      { seat: 'SB', kind: 'complete' },
      { seat: 'BB', kind: 'raise' },
      { seat: 'UTG', kind: 'fold' },
      { seat: 'UTG+1', kind: 're-raise' },
      { seat: 'SB', kind: 'fold' },
    ],
  };
  const others = dealAdvancedPractice(createRandom(99), ['re-raise', 're-raise-not-mine']).filter(
    (c) => !(c.hand === 'JJ' && c.spot.seat === 'BB' && c.spot.situation === 're-raise'),
  );
  const cards = [jj, ...others].slice(0, 5);
  expect(cards).toHaveLength(5);

  const store = createMemoryProgressStore();
  const seeded: CardSchedule = { box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 };
  await store.putEntry('schedules', 'adv:BB:re-raise:JJ', { ...seeded });

  const el = mount(
    <LessonPractice
      lesson={lessonByNumber(6)}
      advancedCards={cards}
      store={store}
      onDone={() => undefined}
    />,
  );
  expect(headings(el)).toEqual(['Re-raises practice']);
  expect(actionLineText(el)).toBe(
    "UTG limps, UTG+1 limps, SB completes, you raise, UTG+1 re-raises. You're on the BB.",
  );
  expect(answerTexts(el)).toEqual(['Fold', 'Call', 'Raise']);

  await click(buttonByText(el, 'Call'));
  expect(buttonByText(el, 'Call')?.getAttribute('aria-pressed')).toBe('true');
  expect(status(el)?.textContent).toBe('Acceptable');
  expect(feedbackLines(el)).toEqual(['Your answer', 'Call', 'Chart', 'Raise (Call also OK)']);
  expect(el.querySelector('[data-part="reason"]')?.textContent).toBe(
    'Facing a re-raise of your raise in BB (Blinds), cap with a pair of jacks.',
  );

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(1));
  const [record] = (await store.readAnswers()) as [AnswerRecord];
  expect(record).toMatchObject({
    mode: 'lesson',
    hand: 'JJ',
    spot: { seat: 'BB', situation: 're-raise' },
    answer: 'call',
    grade: 'acceptable',
    major: false,
    deckId: null,
    lessonId: 'lesson-6',
  });
  const expectedSchedule = scheduleAnswer(seeded, 'acceptable', record.answeredAt);
  expect(expectedSchedule.box).toBe(2);
  await vi.waitFor(async () =>
    expect((await store.readEntries('schedules')).get('adv:BB:re-raise:JJ')).toEqual(
      expectedSchedule,
    ),
  );
});
