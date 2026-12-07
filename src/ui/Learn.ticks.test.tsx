// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { LESSONS } from '../core/lesson/lessons';
import { dealBasicPractice } from '../core/lesson/practice';
import { createRandom } from '../core/random/random';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { App } from './App';
import { Learn } from './Learn';
import { LessonTicksProvider } from './lesson-ticks';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LESSON_1 = LESSONS[0] as (typeof LESSONS)[number];
const SEED = 7;
const DEALT = dealBasicPractice(createRandom(SEED));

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

/** Lets fake-indexeddb and React finish their queued work. */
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
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const gradeText = (el: HTMLElement) => el.querySelector('.feedback-grade')?.textContent;
const statusLine = (el: HTMLElement) => el.querySelector('p[role="status"].lesson-completed');
/** The lesson list item holding the button `text`. */
const itemOf = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('ul[aria-label="Lessons"] > li')].find(
    (li) => li.querySelector('button')?.textContent === text,
  );

/** A tier 2+ steps from the hand's own tier, so the answer is graded Wrong. */
function wrongTier(card: (typeof DEALT)[number]): Tier {
  return TIERS.indexOf(tierOf(card.hand)) <= 2 ? 'trash' : 'premium';
}

async function startPractice(el: HTMLElement): Promise<void> {
  await click(buttonByText(el, '1 Hand tiers'));
  while (buttonByText(el, 'Next')) await click(buttonByText(el, 'Next'));
  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Hand tiers practice']);
}

/** Answers card i (1-based) Wrong. */
async function answerWrong(el: HTMLElement, i: number): Promise<void> {
  expect(position(el)).toBe(`${i} / 5`);
  await click(buttonByText(el, TIER_NAMES[wrongTier(DEALT[i - 1] as (typeof DEALT)[number])]));
  expect(gradeText(el)?.startsWith('Wrong')).toBe(true);
}

function expectTicked(el: HTMLElement, text: string): void {
  const tick = itemOf(el, text)?.querySelector('.lesson-tick');
  expect(tick?.textContent).toBe('Completed');
}

function expectNotTicked(el: HTMLElement, text: string): void {
  const item = itemOf(el, text);
  expect(item).toBeDefined();
  expect(item?.querySelector('.lesson-tick')).toBeNull();
  expect(item?.textContent).not.toContain('Completed');
  expect(item?.querySelector('button')?.hasAttribute('aria-describedby')).toBe(false);
}

/** App with the learn route showing Learn on `store` with SEED, opened at #/learn. */
function mountApp(store: ProgressStore): HTMLElement {
  const LearnScreen = () => <Learn store={store} seed={SEED} />;
  const routes: RouteEntry[] = ROUTES.map((r) =>
    r.id === 'learn' ? { ...r, Screen: LearnScreen } : r,
  );
  history.replaceState(null, '', '/#/learn');
  return mount(
    <LessonTicksProvider stored={new Map()}>
      <App routes={routes} />
    </LessonTicksProvider>,
  );
}

it('all 5 practice cards answered Wrong still complete lesson 1 with a tick', async () => {
  const store = openProgressStore(new IDBFactory(), 'lf-ticks-wrong');
  const el = mount(
    <LessonTicksProvider stored={new Map()}>
      <Learn store={store} seed={SEED} />
    </LessonTicksProvider>,
  );
  expectNotTicked(el, '1 Hand tiers');
  await startPractice(el);

  const before = Date.now();
  for (let i = 1; i <= 4; i++) {
    await answerWrong(el, i);
    await click(buttonByText(el, 'Continue'));
  }
  await answerWrong(el, 5);
  const after = Date.now();

  await vi.waitFor(async () => expect((await store.readEntries('lessonTicks')).size).toBe(1));
  const ticks = await store.readEntries('lessonTicks');
  const tick = ticks.get('lesson-1') as { lessonId: string; completedAt: number };
  expect(ticks).toStrictEqual(
    new Map([['lesson-1', { lessonId: 'lesson-1', completedAt: tick.completedAt }]]),
  );
  expect(Number.isSafeInteger(tick.completedAt)).toBe(true);
  expect(tick.completedAt).toBeGreaterThanOrEqual(before);
  expect(tick.completedAt).toBeLessThanOrEqual(after);
  // Still on the 5th card's feedback.
  expect(headings(el)).toEqual(['Hand tiers practice']);
  expect(buttonByText(el, 'Continue')).toBeDefined();

  await click(buttonByText(el, 'Continue'));
  expect(headings(el)).toEqual(['Learn']);
  expectTicked(el, '1 Hand tiers');
  store.close();
}, 30_000);

it("leaving lesson 1's practice after 4 answers shows no tick", async () => {
  const store = openProgressStore(new IDBFactory(), 'lf-ticks-four');
  const el = mountApp(store);
  await startPractice(el);
  for (let i = 1; i <= 4; i++) {
    await answerWrong(el, i);
    await click(buttonByText(el, 'Continue'));
  }
  expect(position(el)).toBe('5 / 5');

  await click(linkByText(el, 'Back to Home'));
  expect(location.hash).toBe('#/');
  await click(linkByText(el, 'Learn'));

  expect(headings(el)).toEqual(['Learn']);
  expectNotTicked(el, '1 Hand tiers');
  expect(el.querySelector('[role="status"]')).toBeNull();
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(4));
  await settle();
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map());
  expectNotTicked(el, '1 Hand tiers');
  store.close();
}, 30_000);

it('answering the 5th card completes the lesson even when the learner leaves before Continue', async () => {
  const store = openProgressStore(new IDBFactory(), 'lf-ticks-leave');
  const el = mountApp(store);
  await startPractice(el);
  for (let i = 1; i <= 4; i++) {
    await answerWrong(el, i);
    await click(buttonByText(el, 'Continue'));
  }
  await answerWrong(el, 5);

  await click(linkByText(el, 'Back to Home'));
  await click(linkByText(el, 'Learn'));

  expect(headings(el)).toEqual(['Learn']);
  await vi.waitFor(() => expectTicked(el, '1 Hand tiers'));
  expect(statusLine(el)).toBeNull();
  expect((await store.readEntries('lessonTicks')).has('lesson-1')).toBe(true);
  store.close();
}, 30_000);

it('only the completed lesson shows a tick, labelled Completed, loaded from storage', async () => {
  const factory = new IDBFactory();
  const seeded = openProgressStore(factory);
  await seeded.putEntry('lessonTicks', 'lesson-1', {
    lessonId: 'lesson-1',
    completedAt: 1765000000000,
  });
  await seeded.putEntry('lessonTicks', 'lesson-3', true);
  seeded.close();
  const lesson3 = { ...LESSON_1, id: 'lesson-3', number: 3, title: 'Folded to you' };

  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <Learn lessons={[LESSON_1, lesson3]} />
    </StorageGate>,
  );
  await vi.waitFor(async () => {
    await settle();
    expect(headings(el)).toEqual(['Learn']);
  });

  const ticks = el.querySelectorAll('.lesson-tick');
  expect(ticks).toHaveLength(1);
  const tick = ticks[0] as HTMLElement;
  expect(itemOf(el, '1 Hand tiers')?.contains(tick)).toBe(true);
  expect(tick.textContent).toBe('Completed');
  expect(tick.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  const button = buttonByText(el, '1 Hand tiers');
  expect(tick.id).not.toBe('');
  expect(button?.getAttribute('aria-describedby')).toBe(tick.id);
  expect(button?.textContent).toBe('1 Hand tiers');
  expectNotTicked(el, '3 Folded to you');
  expect(statusLine(el)).toBeNull();
});

it('after the 5th Continue Learn says the lesson is completed, even when the tick cannot be saved', async () => {
  const store = createMemoryProgressStore();
  const el = mount(
    <LessonTicksProvider stored={new Map()}>
      <Learn store={store} seed={SEED} />
    </LessonTicksProvider>,
  );
  await startPractice(el);
  for (let i = 1; i <= 5; i++) {
    await click(buttonByText(el, 'Trash'));
    await click(buttonByText(el, 'Continue'));
  }

  expect(headings(el)).toEqual(['Learn']);
  expect(statusLine(el)?.textContent).toBe('Hand tiers completed');
  await vi.waitFor(() => expectTicked(el, '1 Hand tiers'));

  await click(buttonByText(el, '1 Hand tiers'));
  expect(headings(el)).toEqual(['Hand tiers']);
  await click(buttonByText(el, 'All lessons'));
  expect(headings(el)).toEqual(['Learn']);
  expect(statusLine(el)).toBeNull();
  expectTicked(el, '1 Hand tiers');

  // A tick write that fails is logged, and the session still shows the tick.
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const error = new Error('disk full');
  const memory = createMemoryProgressStore();
  const failing: ProgressStore = {
    ...memory,
    putEntry: (name, key, value) =>
      name === 'lessonTicks' ? Promise.reject(error) : memory.putEntry(name, key, value),
  };
  const other = mount(
    <LessonTicksProvider stored={new Map()}>
      <Learn store={failing} seed={SEED} />
    </LessonTicksProvider>,
  );
  await startPractice(other);
  for (let i = 1; i <= 5; i++) {
    await click(buttonByText(other, 'Trash'));
    await click(buttonByText(other, 'Continue'));
  }

  expect(headings(other)).toEqual(['Learn']);
  expect(statusLine(other)?.textContent).toBe('Hand tiers completed');
  await vi.waitFor(() => expectTicked(other, '1 Hand tiers'));
  expect(consoleError).toHaveBeenCalledWith('Lesson tick could not be saved', error);
  expect(consoleError).toHaveBeenCalledTimes(1);
  expect(await memory.readEntries('lessonTicks')).toStrictEqual(new Map());
  expect(await memory.readAnswers()).toHaveLength(5);
}, 30_000);
