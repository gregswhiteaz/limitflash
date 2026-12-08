// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { ProgressStore } from '../storage/progress-store';
import { createMemoryProgressStore } from '../storage/memory-store';
import { Learn } from './Learn';
import { LessonTicksProvider } from './lesson-ticks';
import { StoredAnswersContext } from './stored-answers';
import { StoredSettingsProvider } from './stored-settings';

// TASK-3.11 AC#1, AC#3 (REQ-034.4): with the answer timer at 3 s, lesson practice cards show no countdown, never
// time out and store records with timed-out false.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'performance'],
  });
});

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

function mountLearn(store: ProgressStore): HTMLElement {
  return mount(
    <StoredSettingsProvider store={store} loaded={{ deckSize: 20, timer: '3s' }}>
      <StoredAnswersContext.Provider value={[]}>
        <LessonTicksProvider stored={new Map()}>
          <Learn store={store} seed={7} />
        </LessonTicksProvider>
      </StoredAnswersContext.Provider>
    </StoredSettingsProvider>,
  );
}

/** Lets the memory store and React finish their queued work without moving the fake clock. */
async function settle(): Promise<void> {
  for (let i = 0; i < 10; i++) await act(() => vi.advanceTimersByTimeAsync(0));
}

async function wait5s(): Promise<void> {
  await act(() => vi.advanceTimersByTimeAsync(5000));
}

/** A keyboard-style click (detail 0), so no tap guard ever drops it. */
async function press(el: Element | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => {
    (el as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }),
    );
  });
  await settle();
}

const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const countdowns = (el: HTMLElement) => el.querySelectorAll('[role="timer"], .countdown').length;
const feedbackStatus = (el: HTMLElement) => el.querySelector('.feedback-grade[role="status"]');

async function startPractice(el: HTMLElement, lessonButton: string): Promise<void> {
  await press(buttonByText(el, lessonButton));
  while (buttonByText(el, 'Next')) await press(buttonByText(el, 'Next'));
  await press(buttonByText(el, 'Start practice'));
}

it('with the timer at 3 s lesson 1 practice shows no countdown and is still answerable after 5 s', async () => {
  const el = mountLearn(createMemoryProgressStore());
  await startPractice(el, '1 Hand tiers');
  expect(headings(el)).toEqual(['Hand tiers practice']);
  expect(position(el)).toBe('1 / 5');
  expect(countdowns(el)).toBe(0);

  await wait5s();
  expect(countdowns(el)).toBe(0);
  expect(el.querySelector('[role="status"]')).toBeNull();
  const tiers = [...el.querySelectorAll('.tier-answers button')] as HTMLButtonElement[];
  expect(tiers).toHaveLength(5);
  for (const b of tiers) expect(b.disabled).toBe(false);

  await press(tiers[0]);
  expect(feedbackStatus(el)).toBeTruthy();
  const lines = [...el.querySelectorAll('dl.feedback-lines dt, dl.feedback-lines dd')].map(
    (n) => n.textContent,
  );
  expect(lines[0]).toBe('Your pick');
  expect(lines[1]).toBe('Premium');
  expect(lines[1]).not.toBe("Time's up");
});

it('with the timer at 3 s lesson 3 practice stores five records none of them timed out', async () => {
  const store = createMemoryProgressStore();
  const el = mountLearn(store);
  await startPractice(el, '3 Folded to you');
  expect(headings(el)).toEqual(['Folded to you practice']);

  for (let i = 1; i <= 5; i++) {
    expect(position(el)).toBe(`${i} / 5`);
    expect(countdowns(el)).toBe(0);
    await wait5s();
    expect(countdowns(el)).toBe(0);
    expect(el.querySelector('[role="status"]')).toBeNull();
    const answers = [
      ...el.querySelectorAll('[role="group"][aria-label="Your action"] button'),
    ] as HTMLButtonElement[];
    expect(answers.length).toBeGreaterThan(0);
    for (const b of answers) expect(b.disabled).toBe(false);
    await press(answers[0]);
    expect(feedbackStatus(el)).toBeTruthy();
    expect(countdowns(el)).toBe(0);
    await press(buttonByText(el, 'Continue'));
  }

  expect(headings(el)).toEqual(['Learn']);
  expect(el.querySelector('p[role="status"].lesson-completed')?.textContent).toBe(
    'Folded to you completed',
  );
  const records = await store.readAnswers();
  expect(records).toHaveLength(5);
  for (const r of records) {
    expect(r.mode).toBe('lesson');
    expect(r.lessonId).toBe('lesson-3');
    expect(r.timedOut).toBe(false);
    expect(r.answer).not.toBe('Time-out');
  }
});
