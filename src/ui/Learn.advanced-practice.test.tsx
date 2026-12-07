// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { unlockedLevels } from '../core/level/level';
import type { Lesson } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { dealAdvancedPractice } from '../core/lesson/practice';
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

/** A click with the given detail: 0 as a keyboard activation fires, >= 1 for a real pointer tap. */
function press(el: Element | null | undefined, detail: number): void {
  expect(el).toBeTruthy();
  act(() => {
    (el as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    );
  });
}

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const lessonButtons = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Lessons"] button')].map((b) => b.textContent);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const answerGroup = (el: HTMLElement) =>
  el.querySelector('[role="group"][aria-label="Your action"]');
const answerTexts = (el: HTMLElement) =>
  [...(answerGroup(el)?.querySelectorAll('button') ?? [])].map((b) => b.textContent);
const status = (el: HTMLElement) => el.querySelector('.feedback-grade[role="status"]');
const feedbackLines = (el: HTMLElement) =>
  [...el.querySelectorAll('dl.feedback-lines dt, dl.feedback-lines dd')].map((n) => n.textContent);

function lessonByNumber(n: number): Lesson {
  const lesson = LESSONS.find((l) => l.number === n);
  expect(lesson).toBeDefined();
  return lesson as Lesson;
}

async function toLastPage(el: HTMLElement, text: string): Promise<void> {
  await click(buttonByText(el, text));
  while (buttonByText(el, 'Next')) await click(buttonByText(el, 'Next'));
  expect(buttonByText(el, 'Start practice')).toBeDefined();
}

const ACTION_LINE =
  /^(You're first to act|Folded to you)\. You're on the (UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB)\.$/;

it('the Learn screen lists 1 Hand tiers, 2 Position and seat groups and 3 Folded to you in that order', () => {
  const el = mount(<Learn store={createMemoryProgressStore()} />);
  expect(headings(el)).toEqual(['Learn']);
  expect(lessonButtons(el)).toEqual([
    '1 Hand tiers',
    '2 Position and seat groups',
    '3 Folded to you',
    '4 Behind limpers',
    '5 Facing a raise',
    '6 Re-raises',
    '7 Playing the blinds',
  ]);
});

it("with only level 1 unlocked lesson 3's practice deals 5 unopened Advanced cards and is not blocked", async () => {
  expect(unlockedLevels([])).toEqual([1]);
  const store = createMemoryProgressStore();
  const expected = dealAdvancedPractice(createRandom(7), ['unopened']);
  const el = mount(
    <StoredAnswersContext.Provider value={[]}>
      <LessonTicksProvider stored={new Map()}>
        <Learn store={store} seed={7} />
      </LessonTicksProvider>
    </StoredAnswersContext.Provider>,
  );
  await toLastPage(el, '3 Folded to you');
  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Folded to you practice']);
  expect(position(el)).toBe('1 / 5');

  for (let i = 1; i <= 5; i++) {
    const card = expected[i - 1] as DealtAdvancedCard;
    expect(position(el)).toBe(`${i} / 5`);
    expect(el.querySelector('[data-part="action-line"]')?.textContent).toMatch(ACTION_LINE);
    expect(answerTexts(el)).toEqual(['Fold', 'Call', 'Raise']);
    expect(el.querySelector('[data-part="your-seat"]')?.textContent).toBe(
      seatLabel(card.spot.seat),
    );
    expect(
      el.querySelector('.table-seats li[aria-current="true"]')?.getAttribute('data-seat'),
    ).toBe(card.spot.seat);
    expect(el.querySelector('ul[aria-label="Hole cards"]')?.children).toHaveLength(2);
    await click(buttonByText(el, 'Fold'));
    expect(status(el)).toBeTruthy();
    await click(buttonByText(el, 'Continue'));
  }

  expect(headings(el)).toEqual(['Learn']);
  expect(el.querySelector('p[role="status"].lesson-completed')?.textContent).toBe(
    'Folded to you completed',
  );
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(5));
  const records = await store.readAnswers();
  expect(records.map((r) => [r.spot?.seat, r.hand])).toEqual(
    expected.map((c) => [c.spot.seat, c.hand]),
  );
  for (const r of records) {
    expect(r.mode).toBe('lesson');
    expect(r.lessonId).toBe('lesson-3');
    expect(r.deckId).toBeNull();
    expect(r.spot?.situation).toBe('unopened');
    expect(r.answer).toBe('fold');
  }
}, 30_000);

it('a lesson 3 card AJo in UTG unopened is graded as Advanced, shows Advanced feedback, and is recorded and scheduled under adv:UTG:unopened:AJo', async () => {
  const utg = { seat: 'UTG', situation: 'unopened' } as const;
  const ajo: DealtAdvancedCard = {
    spot: utg,
    hand: 'AJo',
    cards: [makeCard(12, 2), makeCard(9, 1)],
    prior: priorActionFor(utg),
  };
  expect(ajo.prior).toEqual([]);
  const others = dealAdvancedPractice(createRandom(99), ['unopened']).filter(
    (c) => !(c.hand === 'AJo' && c.spot.seat === 'UTG'),
  );
  const cards = [ajo, ...others].slice(0, 5);
  expect(cards).toHaveLength(5);

  const store = createMemoryProgressStore();
  const seeded: CardSchedule = { box: 2, dueAt: 1765000000000, answeredAt: 1764990000000 };
  await store.putEntry('schedules', 'adv:UTG:unopened:AJo', { ...seeded });

  const el = mount(
    <LessonPractice
      lesson={lessonByNumber(3)}
      advancedCards={cards}
      store={store}
      onDone={() => undefined}
    />,
  );
  expect(headings(el)).toEqual(['Folded to you practice']);
  expect(headings(el)).not.toContain('Advanced drill');
  expect(el.querySelector('[data-part="action-line"]')?.textContent).toBe(
    "You're first to act. You're on the UTG.",
  );

  await click(buttonByText(el, 'Raise'));
  expect(buttonByText(el, 'Raise')?.getAttribute('aria-pressed')).toBe('true');
  expect(status(el)?.textContent).toBe('Correct');
  expect(feedbackLines(el)).toEqual(['Your answer', 'Raise', 'Chart', 'Raise (Fold also OK)']);
  expect(el.querySelector('[data-part="reason"]')?.textContent).toBe(
    'Unopened pot in UTG (Early), raise with ace-jack offsuit.',
  );

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(1));
  const [record] = (await store.readAnswers()) as [AnswerRecord];
  expect(record).toMatchObject({
    mode: 'lesson',
    hand: 'AJo',
    spot: { seat: 'UTG', situation: 'unopened' },
    answer: 'raise',
    grade: 'correct',
    major: false,
    deckId: null,
    lessonId: 'lesson-3',
  });
  const expectedSchedule = scheduleAnswer(seeded, 'correct', record.answeredAt);
  expect(expectedSchedule.box).toBe(3);
  await vi.waitFor(async () =>
    expect((await store.readEntries('schedules')).get('adv:UTG:unopened:AJo')).toEqual(
      expectedSchedule,
    ),
  );
});

it("a pointer click on Start practice guards lesson 2's first card and a keyboard press does not", async () => {
  const pointerStore = createMemoryProgressStore();
  const addAnswer = vi.spyOn(pointerStore, 'addAnswer');
  const pointer = mount(<Learn store={pointerStore} seed={1} />);
  await toLastPage(pointer, '2 Position and seat groups');
  press(buttonByText(pointer, 'Start practice'), 1);
  expect(headings(pointer)).toEqual(['Position and seat groups practice']);
  expect(answerGroup(pointer)?.hasAttribute('data-tap-guard')).toBe(true);
  press(buttonByText(pointer, 'Fold'), 1);
  await settle();
  expect(status(pointer)).toBeNull();
  expect(addAnswer).not.toHaveBeenCalled();

  const keyboard = mount(<Learn store={createMemoryProgressStore()} seed={1} />);
  await toLastPage(keyboard, '2 Position and seat groups');
  press(buttonByText(keyboard, 'Start practice'), 0);
  expect(headings(keyboard)).toEqual(['Position and seat groups practice']);
  expect(answerGroup(keyboard)?.hasAttribute('data-tap-guard')).toBe(false);
});
