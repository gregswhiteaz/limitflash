// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { FULL_RING_CHART_VERSION } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { LESSONS } from '../core/lesson/lessons';
import { createRandom } from '../core/random/random';
import { isAnswerRecord } from '../core/record/answer-record';
import { basicReason } from '../core/reason/reason';
import { DAY_MS } from '../core/schedule/schedule';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { DB_NAME, openProgressStore, type ProgressStore } from '../storage/progress-store';
import { BasicDrill } from './BasicDrill';
import { LessonPractice } from './LessonPractice';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = Date.parse('2026-01-10T12:00:00Z');
const LESSON_1 = LESSONS[0] as (typeof LESSONS)[number];
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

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

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const deal = (hands: readonly HandClass[]): BasicCard[] =>
  hands.map((hand) => dealBasicCard(createRandom(1), hand));
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonTexts = (el: HTMLElement) => buttons(el).map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const lines = (el: HTMLElement) =>
  [...(section(el)?.querySelectorAll('dl > div') ?? [])].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);
const holeCards = (el: HTMLElement) =>
  el.querySelectorAll('ul[aria-label="Hole cards"] > li').length;

function practice(cards: readonly BasicCard[], store: ProgressStore, onDone = () => undefined) {
  return mount(<LessonPractice lesson={LESSON_1} cards={cards} store={store} onDone={onDone} />);
}

function request<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

it('AA answered Strong is Wrong and not Major and shows the Basic feedback before the next card', async () => {
  const store = createMemoryProgressStore();
  const el = practice(deal(['AA', 'K8s', '72o', 'QQ', 'T9s']), store);
  expect(buttonTexts(el)).toEqual(TIER_TEXTS);

  await click(buttonByText(el, 'Strong'));
  expect(status(el)).toBe('Wrong');
  expect(lines(el)).toEqual([
    ['Your pick', 'Strong'],
    ["Hand's tier", 'Premium'],
  ]);
  expect(el.querySelector('.feedback-reason')?.textContent).toBe(basicReason('AA'));
  expect(el.querySelector('[role="group"]')).toBeNull();
  expect(buttonTexts(el)).toEqual(['Continue']);
  expect(position(el)).toBe('1 / 5');
  const practiceFeedback = section(el)?.textContent;

  await click(buttonByText(el, 'Continue'));
  expect(position(el)).toBe('2 / 5');
  expect(buttonTexts(el)).toEqual(TIER_TEXTS);
  expect(holeCards(el)).toBe(2);
  const [k8s] = deal(['K8s']);
  expect([...el.querySelectorAll<HTMLElement>('[data-card]')].map((c) => c.dataset.card)).toEqual(
    k8s?.cards.map(formatCard),
  );

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(1));
  expect((await store.readAnswers())[0]).toMatchObject({
    hand: 'AA',
    grade: 'wrong',
    major: false,
  });

  const drill = mount(<BasicDrill hands={['AA']} seed={1} />);
  await click(buttonByText(drill, 'Strong'));
  expect(practiceFeedback).toBe(section(drill)?.textContent);
});

it('a lesson 1 practice answer given in 2,300 ms is stored with mode lesson, the lesson id and no deck id', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(T);
  const now = vi.spyOn(performance, 'now').mockReturnValue(1000);
  const store = openProgressStore(new IDBFactory(), 'lf-practice-record');
  const cards = deal(['AA', 'K8s', '72o', 'QQ', 'T9s']);
  const el = practice(cards, store);

  now.mockReturnValue(3300);
  await click(buttonByText(el, 'Premium'));
  expect(status(el)).toBe('Correct');

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(1));
  const [record] = await store.readAnswers();
  expect(record).toEqual({
    schemaVersion: 2,
    answeredAt: T,
    mode: 'lesson',
    hand: 'AA',
    cards: cards[0]?.cards.map(formatCard),
    spot: null,
    answer: 'premium',
    grade: 'correct',
    major: false,
    answerMs: 2300,
    timedOut: false,
    chartVersion: FULL_RING_CHART_VERSION,
    deckId: null,
    lessonId: 'lesson-1',
    retry: false,
  });
  expect(isAnswerRecord(record)).toBe(true);
});

it('72o answered Wrong goes to box 1 due at once and QQ in box 2 answered Correct goes to box 3 due in 3 days', async () => {
  vi.spyOn(Date, 'now').mockReturnValue(T);
  const store = openProgressStore(new IDBFactory(), 'lf-practice-schedule');
  await store.putEntry('schedules', 'basic:QQ', {
    box: 2,
    dueAt: T - 86_400_000,
    answeredAt: T - 172_800_000,
  });
  const el = practice(deal(['72o', 'QQ', 'AA', 'K8s', 'T9s']), store);

  await click(buttonByText(el, 'Premium'));
  expect(status(el)).toBe('Wrong — Major');
  await click(buttonByText(el, 'Continue'));
  await click(buttonByText(el, 'Premium'));
  expect(status(el)).toBe('Correct');

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(2));
  await vi.waitFor(async () =>
    expect(await store.readEntries('schedules')).toEqual(
      new Map([
        ['basic:72o', { box: 1, dueAt: T, answeredAt: T }],
        ['basic:QQ', { box: 3, dueAt: T + 3 * DAY_MS, answeredAt: T }],
      ]),
    ),
  );
  expect(T + 3 * DAY_MS).toBe(T + 259_200_000);
});

it('with a card answered Wrong the practice ends after the 5th card with no retry card and no deck record', async () => {
  const factory = new IDBFactory();
  const store = openProgressStore(factory, DB_NAME);
  const hands = ['AA', 'K8s', '72o', 'QQ', 'T9s'];
  const onDone = vi.fn();
  const el = practice(deal(hands), store, onDone);

  const seen: (string | undefined)[] = [];
  for (const [i, hand] of hands.entries()) {
    seen.push(position(el));
    expect(buttonTexts(el)).toEqual(TIER_TEXTS);
    await click(buttonByText(el, i === 0 ? 'Strong' : TIER_NAMES[tierOf(hand)]));
    expect(status(el)).toBe(i === 0 ? 'Wrong' : 'Correct');
    expect(position(el)).toBe(seen[i]);
    expect(onDone).not.toHaveBeenCalled();
    await click(buttonByText(el, 'Continue'));
  }
  expect(seen).toEqual(['1 / 5', '2 / 5', '3 / 5', '4 / 5', '5 / 5']);
  expect(onDone).toHaveBeenCalledTimes(1);

  act(() => {
    document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  });
  await settle();
  expect(onDone).toHaveBeenCalledTimes(1);
  expect(position(el)).toBe('5 / 5');

  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(5));
  const records = await store.readAnswers();
  expect(records.map((r) => r.hand)).toEqual(hands);
  for (const record of records) {
    expect(record).toMatchObject({ mode: 'lesson', lessonId: 'lesson-1', deckId: null });
  }
  expect(await store.readSlot('unfinishedDeck')).toBeUndefined();
  store.close();
  const decks = await new Promise<number>((resolve, reject) => {
    const open = factory.open(DB_NAME);
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      request(db.transaction('decks', 'readonly').objectStore('decks').count())
        .then(resolve, reject)
        .finally(() => db.close());
    };
  });
  expect(decks).toBe(0);
});

it('a failed save is logged and the practice keeps going', async () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const memory = createMemoryProgressStore();
  const diskFull = new Error('disk full');
  let calls = 0;
  const store: ProgressStore = {
    ...memory,
    addAnswer: (record) => (++calls === 1 ? Promise.reject(diskFull) : memory.addAnswer(record)),
  };
  const el = practice(deal(['AA', 'K8s', '72o', 'QQ', 'T9s']), store);

  await click(buttonByText(el, 'Premium'));
  expect(status(el)).toBe('Correct');
  await click(buttonByText(el, 'Continue'));
  await click(buttonByText(el, 'Trash'));

  await vi.waitFor(async () => expect(await memory.readAnswers()).toHaveLength(1));
  expect(error).toHaveBeenCalledWith('Answer could not be saved', diskFull);
  expect((await memory.readAnswers()).map((r) => r.hand)).toEqual(['K8s']);
  expect(position(el)).toBe('2 / 5');
});
