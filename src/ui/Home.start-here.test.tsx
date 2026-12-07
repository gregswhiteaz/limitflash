// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import {
  buildAnswerRecord,
  RECORD_MODES,
  type AnswerRecord,
  type RecordMode,
} from '../core/record/answer-record';
import { createAppStorage, type AppStorage } from '../storage/app-storage';
import { openProgressStore } from '../storage/progress-store';
import { App } from './App';
import { Learn } from './Learn';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

// TASK-3.5 (REQ-010.4, REQ-010.5): Home marks Learn "Start here" until any card is answered or any lesson is
// completed, derived from the session's stored answers and lesson ticks.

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
const activityLinks = (el: HTMLElement) => [
  ...el.querySelectorAll('nav[aria-label="Activities"] a'),
];
const markers = (el: HTMLElement) => el.querySelectorAll('.start-here');

/** StorageGate + App over `storage`, opened on Home; resolves once Home shows. */
async function launch(storage: AppStorage, routes?: readonly RouteEntry[]): Promise<HTMLElement> {
  history.replaceState(null, '', '/#/');
  const el = mount(
    <StorageGate storage={storage}>
      <App routes={routes} />
    </StorageGate>,
  );
  await vi.waitFor(async () => {
    await settle();
    expect(headings(el)).toEqual(['LimitFlash']);
  });
  return el;
}

function expectMarker(el: HTMLElement, label = ''): void {
  const found = markers(el);
  expect(found, label).toHaveLength(1);
  const marker = found[0] as HTMLElement;
  expect(marker.textContent, label).toBe('Start here');
  expect(marker.closest('a'), label).toBeNull();
  expect(marker.hasAttribute('tabindex'), label).toBe(false);
  const learn = marker.closest('li')?.querySelector('a');
  expect(learn?.getAttribute('href'), label).toBe('#/learn');
  expect(learn?.textContent, label).toBe('Learn');
  expect(marker.id, label).not.toBe('');
  expect(learn?.getAttribute('aria-describedby'), label).toBe(marker.id);
  const described = activityLinks(el).filter((a) => a.hasAttribute('aria-describedby'));
  expect(described, label).toEqual([learn]);
}

function expectNoMarker(el: HTMLElement, label = ''): void {
  expect(headings(el), label).toEqual(['LimitFlash']);
  expect(markers(el), label).toHaveLength(0);
  expect(el.textContent, label).not.toContain('Start here');
  const described = activityLinks(el).filter((a) => a.hasAttribute('aria-describedby'));
  expect(described, label).toEqual([]);
  expect(linkByText(el, 'Learn'), label).toBeDefined();
}

/** Opens Basic drill from Home, answers Premium, waits for the feedback and goes Back to Home. */
async function answerOneBasicCard(el: HTMLElement): Promise<void> {
  await click(linkByText(el, 'Basic drill'));
  await vi.waitFor(async () => {
    await settle();
    expect(buttonByText(el, 'Premium')).toBeDefined();
  });
  await click(buttonByText(el, 'Premium'));
  await vi.waitFor(async () => {
    await settle();
    expect(el.querySelector('.feedback-grade')).not.toBeNull();
  });
  await click(linkByText(el, 'Back to Home'));
  expect(location.hash).toBe('#/');
}

function recordOf(mode: RecordMode): AnswerRecord {
  const lesson = mode === 'lesson';
  const spotted = mode === 'advanced' || mode === 'focus';
  return buildAnswerRecord({
    mode,
    hand: 'QQ',
    cards: [makeCard(10, 0), makeCard(10, 2)],
    spot: spotted ? { seat: 'UTG', situation: 'unopened' } : null,
    answer: spotted ? 'raise' : 'premium',
    answerMs: 900,
    answeredAt: AT,
    deckId: lesson ? null : 'deck-1',
    lessonId: lesson ? 'lesson-1' : null,
  });
}

it('a fresh install marks Learn Start here, described by the link', async () => {
  const el = await launch(createAppStorage(openProgressStore(new IDBFactory())));
  expectMarker(el);
}, 30_000);

it('one Basic deck answer removes Start here on return to Home', async () => {
  const factory = new IDBFactory();
  const el = await launch(createAppStorage(openProgressStore(factory)));
  expectMarker(el);

  await answerOneBasicCard(el);

  expectNoMarker(el);
  const answers = await openProgressStore(factory).readAnswers();
  expect(answers).toHaveLength(1);
  expect(answers[0]?.mode).toBe('basic');
}, 30_000);

it('one lesson practice answer removes Start here before the lesson is completed', async () => {
  const factory = new IDBFactory();
  const storage = createAppStorage(openProgressStore(factory));
  const LearnScreen = () => <Learn store={storage.current()} seed={7} />;
  const routes = ROUTES.map((r) => (r.id === 'learn' ? { ...r, Screen: LearnScreen } : r));
  const el = await launch(storage, routes);
  expectMarker(el);

  await click(linkByText(el, 'Learn'));
  await click(buttonByText(el, '1 Hand tiers'));
  while (buttonByText(el, 'Next')) await click(buttonByText(el, 'Next'));
  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Hand tiers practice']);
  expect(el.querySelector('.lesson-position')?.textContent).toBe('1 / 5');
  await click(buttonByText(el, 'Trash'));
  expect(el.querySelector('.feedback-grade')).not.toBeNull();
  await click(linkByText(el, 'Back to Home'));

  await vi.waitFor(() => expectNoMarker(el));
  const store = openProgressStore(factory);
  const answers = await store.readAnswers();
  expect(answers).toHaveLength(1);
  expect(answers[0]?.mode).toBe('lesson');
  expect(await store.readEntries('lessonTicks')).toStrictEqual(new Map());
}, 30_000);

it('a stored lesson tick without answers hides Start here; an invalid tick does not', async () => {
  const ticked = new IDBFactory();
  const seeded = openProgressStore(ticked);
  await seeded.putEntry('lessonTicks', 'lesson-1', { lessonId: 'lesson-1', completedAt: AT });
  seeded.close();
  expectNoMarker(await launch(createAppStorage(openProgressStore(ticked))), 'valid tick');

  const invalid = new IDBFactory();
  const bad = openProgressStore(invalid);
  await bad.putEntry('lessonTicks', 'lesson-1', true);
  bad.close();
  expectMarker(await launch(createAppStorage(openProgressStore(invalid))), 'invalid tick');
}, 30_000);

it('one stored answer record of any mode hides Start here at launch', async () => {
  for (const mode of RECORD_MODES) {
    const factory = new IDBFactory();
    const seeded = openProgressStore(factory);
    await seeded.addAnswer(recordOf(mode));
    seeded.close();
    expectNoMarker(await launch(createAppStorage(openProgressStore(factory))), mode);
  }
}, 30_000);

it('with storage unavailable Start here follows the session and returns on relaunch', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const el = await launch(createAppStorage(openProgressStore(undefined)));
  expect(el.querySelector('header.storage-notice')).not.toBeNull();
  expectMarker(el, 'launch');

  await answerOneBasicCard(el);
  expectNoMarker(el, 'after one answer');

  const relaunched = await launch(createAppStorage(openProgressStore(undefined)));
  expect(relaunched.querySelector('header.storage-notice')).not.toBeNull();
  expectMarker(relaunched, 'relaunch');
  for (const [first] of consoleError.mock.calls) expect(first).toBe('Progress could not be loaded');
}, 30_000);

it('resetting unreadable progress brings Start here back', async () => {
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const factory = new IDBFactory();
  const seeded = openProgressStore(factory);
  await seeded.addAnswer(recordOf('basic'));
  await seeded.addAnswer({ bad: true } as unknown as AnswerRecord);
  seeded.close();

  history.replaceState(null, '', '/#/');
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App />
    </StorageGate>,
  );
  await vi.waitFor(async () => {
    await settle();
    expect(headings(el)).toEqual(["Your progress couldn't be loaded"]);
  });
  expect(consoleError.mock.calls.map(([first]) => first as unknown)).toContain(
    'Progress could not be loaded',
  );

  await click(buttonByText(el, 'Reset'));
  expect(headings(el)).toEqual(['Reset progress?']);
  await click(buttonByText(el, 'Reset'));
  await vi.waitFor(async () => {
    await settle();
    expect(headings(el)).toEqual(['LimitFlash']);
  });
  expectMarker(el);
  expect(await openProgressStore(factory).readAnswers()).toStrictEqual([]);
}, 30_000);
