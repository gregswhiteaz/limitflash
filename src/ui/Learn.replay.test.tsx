// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { paragraphText } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { dealBasicPractice } from '../core/lesson/practice';
import { clockSeed, createRandom, createSeedSource } from '../core/random/random';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore, type StoredValue } from '../storage/progress-store';
import { App } from './App';
import { Learn } from './Learn';
import { LessonTicksProvider } from './lesson-ticks';
import { ROUTES, type RouteEntry } from './routes';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LESSON_1 = LESSONS[0] as (typeof LESSONS)[number];
const T = 1765000000000;
const TICK = { lessonId: 'lesson-1', completedAt: T };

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
const paragraphs = (el: HTMLElement) =>
  [...el.querySelectorAll('.lesson-page p')].map((p) => p.textContent);
const itemOf = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('ul[aria-label="Lessons"] > li')].find(
    (li) => li.querySelector('button')?.textContent === text,
  );

function expectTicked(el: HTMLElement): void {
  const ticks = el.querySelectorAll('.lesson-tick');
  expect(ticks).toHaveLength(1);
  expect(itemOf(el, '1 Hand tiers')?.contains(ticks[0] as Element)).toBe(true);
  expect(ticks[0]?.textContent).toBe('Completed');
}

function expectNotTicked(el: HTMLElement): void {
  expect(itemOf(el, '1 Hand tiers')).toBeDefined();
  expect(el.querySelector('.lesson-tick')).toBeNull();
}

/** Lesson 1 open at page 1: heading, position, page 1's paragraphs and no Previous. */
function expectPageOne(el: HTMLElement): void {
  expect(headings(el)).toEqual(['Hand tiers']);
  expect(position(el)).toBe('1 / 4');
  expect(paragraphs(el)).toEqual((LESSON_1.pages[0] ?? []).map(paragraphText));
  expect(buttonByText(el, 'Previous')).toBeUndefined();
}

async function nextTo(el: HTMLElement, page: number): Promise<void> {
  while (position(el) !== `${page} / 4`) await click(buttonByText(el, 'Next'));
}

/** Opens lesson 1 from the list, checks each page in turn, and answers its 5 practice cards Trash. */
async function playLesson1(el: HTMLElement): Promise<void> {
  await click(buttonByText(el, '1 Hand tiers'));
  expectPageOne(el);
  for (let page = 2; page <= 4; page++) {
    await click(buttonByText(el, 'Next'));
    expect(position(el)).toBe(`${page} / 4`);
    expect(paragraphs(el)).toEqual((LESSON_1.pages[page - 1] ?? []).map(paragraphText));
  }
  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Hand tiers practice']);
  for (let i = 1; i <= 5; i++) {
    expect(position(el)).toBe(`${i} / 5`);
    await click(buttonByText(el, 'Trash'));
    await click(buttonByText(el, 'Continue'));
  }
  expect(headings(el)).toEqual(['Learn']);
}

const mountLearn = (store: ProgressStore) =>
  mount(
    <LessonTicksProvider stored={new Map()}>
      <Learn store={store} seeds={createSeedSource(() => T)} />
    </LessonTicksProvider>,
  );

/** App with the learn route showing Learn on `store`, opened at #/learn. */
function mountApp(store: ProgressStore, stored: ReadonlyMap<string, StoredValue>): HTMLElement {
  const seeds = createSeedSource(() => T);
  const LearnScreen = () => <Learn store={store} seeds={seeds} />;
  const routes: RouteEntry[] = ROUTES.map((r) =>
    r.id === 'learn' ? { ...r, Screen: LearnScreen } : r,
  );
  history.replaceState(null, '', '/#/learn');
  return mount(
    <LessonTicksProvider stored={stored}>
      <App routes={routes} />
    </LessonTicksProvider>,
  );
}

async function backHomeThenLearn(el: HTMLElement): Promise<void> {
  await click(linkByText(el, 'Back to Home'));
  expect(location.hash).toBe('#/');
  await click(linkByText(el, 'Learn'));
  expect(headings(el)).toEqual(['Learn']);
}

it('a completed lesson 1 opens again at page 1 and its pages and practice can be gone through again', async () => {
  expect(LESSON_1.pages).toHaveLength(4);
  const el = mountLearn(createMemoryProgressStore());
  await playLesson1(el);
  await vi.waitFor(() => expectTicked(el));

  await playLesson1(el);
  expectTicked(el);
}, 30_000);

it('finishing a replay of completed lesson 1 stores 5 new lesson-1 records and keeps its one tick', async () => {
  const store = openProgressStore(new IDBFactory(), 'lf-replay-records');
  const el = mountLearn(store);
  await playLesson1(el);
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(5));
  await vi.waitFor(async () => expect((await store.readEntries('lessonTicks')).size).toBe(1));
  const completion = await store.readEntries('lessonTicks');
  const completedAt = expect.any(Number) as number;
  expect(completion).toStrictEqual(new Map([['lesson-1', { lessonId: 'lesson-1', completedAt }]]));

  await playLesson1(el);
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(10));
  await settle();
  const replayed = (await store.readAnswers()).slice(5);
  expect(replayed).toHaveLength(5);
  for (const record of replayed) {
    expect(record).toMatchObject({ mode: 'lesson', lessonId: 'lesson-1', deckId: null });
  }
  expect(await store.readEntries('lessonTicks')).toStrictEqual(completion);
  expectTicked(el);
  store.close();
}, 30_000);

it('leaving a replay of completed lesson 1 after page 2 keeps its tick', async () => {
  const store = openProgressStore(new IDBFactory(), 'lf-replay-leave');
  await store.putEntry('lessonTicks', 'lesson-1', TICK);
  const el = mountApp(store, new Map([['lesson-1', TICK]]));
  expect(headings(el)).toEqual(['Learn']);
  expectTicked(el);

  await click(buttonByText(el, '1 Hand tiers'));
  expectPageOne(el);
  await nextTo(el, 2);
  await click(buttonByText(el, 'All lessons'));
  expect(headings(el)).toEqual(['Learn']);
  expectTicked(el);

  await click(buttonByText(el, '1 Hand tiers'));
  expectPageOne(el);
  await nextTo(el, 2);
  await backHomeThenLearn(el);
  expectTicked(el);
  await settle();
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map([['lesson-1', TICK]]));
  expect(await store.readAnswers()).toEqual([]);
  store.close();
}, 30_000);

it('lesson 1 left unfinished on page 3 opens again at page 1', async () => {
  const el = mountApp(createMemoryProgressStore(), new Map());
  expectNotTicked(el);

  await click(buttonByText(el, '1 Hand tiers'));
  await nextTo(el, 3);
  await click(buttonByText(el, 'All lessons'));
  expectNotTicked(el);
  await click(buttonByText(el, '1 Hand tiers'));
  expectPageOne(el);

  await nextTo(el, 3);
  await backHomeThenLearn(el);
  expectNotTicked(el);
  await click(buttonByText(el, '1 Hand tiers'));
  expectPageOne(el);
}, 30_000);

it('each replay of lesson 1 deals its 5 cards from a new seed from the app seed source', async () => {
  const dealtHands = (seed: number) => dealBasicPractice(createRandom(seed)).map((c) => c.hand);

  // (a) A spy on a frozen-clock seed source: one new seed per practice.
  const spy = vi.fn(createSeedSource(() => T));
  const store = createMemoryProgressStore();
  const el = mount(<Learn store={store} seeds={spy} />);
  for (let k = 0; k < 3; k++) await playLesson1(el);
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(15));

  expect(spy).toHaveBeenCalledTimes(3);
  const seeds = spy.mock.results.map((r) => r.value as number);
  expect(seeds).toEqual([4063408640, 4063408641, 4063408642]);
  // Records 5k+1..5k+5 are exactly the deal for seeds[k].
  expect((await store.readAnswers()).map((r) => r.hand)).toEqual(seeds.flatMap(dealtHands));

  // (b) No seed hooks: the app seed source, under a frozen Date.
  vi.useFakeTimers({ toFake: ['Date'] });
  const frozen = Date.now() + 10 ** 9;
  vi.setSystemTime(frozen);
  const appStore = createMemoryProgressStore();
  const app = mount(<Learn store={appStore} />);
  await playLesson1(app);
  await playLesson1(app);
  await vi.waitFor(async () => expect(await appStore.readAnswers()).toHaveLength(10));
  expect((await appStore.readAnswers()).map((r) => r.hand)).toEqual(
    [clockSeed(frozen), clockSeed(frozen + 1)].flatMap(dealtHands),
  );
}, 30_000);
