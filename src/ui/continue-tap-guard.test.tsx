// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard, dealRandomBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { dealLevelCard } from '../core/deal/level-deal';
import { LESSONS } from '../core/lesson/lessons';
import { unlockedLevels } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { TAP_GUARD_MS } from './Feedback';
import { LessonPractice } from './LessonPractice';

// TASK-6.11: the second click of a double-click on Continue never answers the next card.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const SEED = 1;
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

beforeEach(() => {
  vi.useFakeTimers();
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

/** A programmatic click (detail 0), as a keyboard activation fires. */
function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** A real pointer tap: a click with detail >= 1. */
function tap(el: Element | null | undefined, detail = 1): void {
  expect(el).toBeTruthy();
  act(() => {
    (el as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    );
  });
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonTexts = (el: HTMLElement) => buttons(el).map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]')].map(
    (c) => c.dataset.card ?? '',
  );
const lines = (el: HTMLElement) =>
  [...(section(el)?.querySelectorAll('dl > div') ?? [])].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);
const tierGroup = (el: HTMLElement) => el.querySelector('.tier-answers');
const answerGroup = (el: HTMLElement) =>
  el.querySelector('[role="group"][aria-label="Your action"]');
const advancedAnswers = (el: HTMLElement) => [
  ...(answerGroup(el)?.querySelectorAll<HTMLButtonElement>('button') ?? []),
];

function basicTwinDeals(count: number): BasicCard[] {
  const twin = createRandom(SEED);
  return Array.from({ length: count }, () => dealRandomBasicCard(twin));
}

/** A double-click on Continue: the first click continues, the second lands on any of the new answers. */
function doubleClickContinue(el: HTMLElement, answers: (el: HTMLElement) => Element[]): void {
  tap(buttonByText(el, 'Continue'), 1);
  for (const b of answers(el)) tap(b, 2);
}

const tierButtons = (el: HTMLElement) =>
  buttons(el).filter((b) => TIER_TEXTS.includes(b.textContent));

/** Answers Premium by keyboard and lets the feedback's own guard window end. */
function answerAndWait(el: HTMLElement): void {
  click(buttonByText(el, 'Premium'));
  expect(status(el)).toBeTruthy();
  advance(TAP_GUARD_MS);
}

it('Basic drill: a double-click on Continue deals one card and does not answer it', () => {
  const [, d2] = basicTwinDeals(2) as [BasicCard, BasicCard];
  const el = mount(<BasicDrill seed={SEED} />);
  answerAndWait(el);

  doubleClickContinue(el, tierButtons);

  expect(codes(el)).toEqual(d2.cards.map(formatCard));
  expect(el.querySelector('[role="status"]')).toBeNull();
  expect(buttonTexts(el)).toEqual(TIER_TEXTS);
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(true);
});

it("the next card's answers ignore taps for 500 ms after Continue and then answer once", () => {
  expect(TAP_GUARD_MS).toBe(500);
  const [, d2, d3] = basicTwinDeals(3) as [BasicCard, BasicCard, BasicCard];
  const el = mount(<BasicDrill seed={SEED} />);
  answerAndWait(el);
  doubleClickContinue(el, tierButtons);

  advance(TAP_GUARD_MS - 1);
  tap(buttonByText(el, 'Premium'), 1);
  expect(status(el)).toBeUndefined();
  expect(codes(el)).toEqual(d2.cards.map(formatCard));

  advance(1);
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(false);
  tap(buttonByText(el, 'Strong'), 1);
  expect(status(el)).toBeTruthy();
  expect(lines(el)).toEqual([
    ['Your pick', 'Strong'],
    ["Hand's tier", TIER_NAMES[tierOf(d2.hand)]],
  ]);
  expect(codes(el)).toEqual(d2.cards.map(formatCard));
  expect(buttonTexts(el)).toEqual(['Continue']);

  click(buttonByText(el, 'Continue'));
  expect(codes(el)).toEqual(d3.cards.map(formatCard));
});

it('a keyboard answer right after Continue answers at once', () => {
  const [, d2] = basicTwinDeals(2) as [BasicCard, BasicCard];
  for (const continueWith of [(b?: Element) => tap(b, 1), (b?: Element) => click(b)]) {
    const el = mount(<BasicDrill seed={SEED} />);
    answerAndWait(el);
    continueWith(buttonByText(el, 'Continue'));
    expect(codes(el)).toEqual(d2.cards.map(formatCard));

    click(buttonByText(el, 'Premium'));
    expect(status(el)).toBeTruthy();
    expect(lines(el)[0]).toEqual(['Your pick', 'Premium']);
    expect(codes(el)).toEqual(d2.cards.map(formatCard));
  }
});

it('lesson practice: a double-click on Continue advances by one card and answers nothing, records and tick written once', async () => {
  const hands: HandClass[] = ['AA', 'K8s', '72o', 'QQ', 'T9s'];
  const lesson = LESSONS[0] as (typeof LESSONS)[number];
  const store = createMemoryProgressStore();
  const addAnswer = vi.spyOn(store, 'addAnswer');
  const putEntry = vi.spyOn(store, 'putEntry');
  const onDone = vi.fn();
  const cards = hands.map((hand) => dealBasicCard(createRandom(1), hand));
  const el = mount(<LessonPractice lesson={lesson} cards={cards} store={store} onDone={onDone} />);
  const ticks = () => putEntry.mock.calls.filter(([name]) => name === 'lessonTicks');

  for (let n = 1; n <= 4; n++) {
    expect(position(el)).toBe(`${n} / 5`);
    answerAndWait(el);
    doubleClickContinue(el, tierButtons);
    expect(position(el)).toBe(`${n + 1} / 5`);
    expect(status(el)).toBeUndefined();
    expect(buttonTexts(el)).toEqual(TIER_TEXTS);
    expect(onDone).toHaveBeenCalledTimes(0);
  }
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  expect(addAnswer.mock.calls.map(([record]) => record.hand)).toEqual(['AA', 'K8s', '72o', 'QQ']);
  expect(ticks()).toHaveLength(0);

  advance(TAP_GUARD_MS);
  tap(buttonByText(el, 'Premium'), 1);
  expect(status(el)).toBeTruthy();
  advance(TAP_GUARD_MS);
  click(buttonByText(el, 'Continue'));
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });

  expect(onDone).toHaveBeenCalledTimes(1);
  expect(addAnswer.mock.calls.map(([record]) => record.hand)).toEqual(hands);
  expect(ticks()).toHaveLength(1);
  expect(ticks()[0]?.[1]).toBe(lesson.id);
});

it('Advanced drill: the second click of a double-click on Continue never answers the next card', () => {
  const twin = createRandom(SEED);
  const levels = unlockedLevels([]);
  const [, a2] = [dealLevelCard(twin, levels), dealLevelCard(twin, levels)];
  const onAnswered = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(<AdvancedDrill seed={SEED} onAnswered={onAnswered} />);

  expect(answerGroup(el)?.hasAttribute('data-tap-guard')).toBe(false);
  tap(advancedAnswers(el)[0], 1);
  expect(onAnswered).toHaveBeenCalledTimes(1);

  advance(TAP_GUARD_MS);
  doubleClickContinue(el, advancedAnswers);
  expect(codes(el)).toEqual(a2.cards.map(formatCard));
  expect(status(el)).toBeUndefined();
  expect(advancedAnswers(el).every((b) => !b.hasAttribute('aria-pressed'))).toBe(true);
  expect(answerGroup(el)?.hasAttribute('data-tap-guard')).toBe(true);
  expect(onAnswered).toHaveBeenCalledTimes(1);

  advance(TAP_GUARD_MS - 1);
  tap(advancedAnswers(el)[0], 1);
  expect(onAnswered).toHaveBeenCalledTimes(1);

  advance(1);
  tap(advancedAnswers(el)[0], 1);
  expect(onAnswered).toHaveBeenCalledTimes(2);
  expect(onAnswered.mock.calls[1]?.[0].record.hand).toBe(a2.hand);

  advance(TAP_GUARD_MS);
  tap(buttonByText(el, 'Continue'), 1);
  expect(answerGroup(el)?.hasAttribute('data-tap-guard')).toBe(true);
  click(advancedAnswers(el)[0]);
  expect(onAnswered).toHaveBeenCalledTimes(3);
});

it('the first card of a screen answers a tap at once', () => {
  let el = mount(<BasicDrill seed={SEED} />);
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(false);
  tap(buttonByText(el, 'Premium'), 1);
  expect(status(el)).toBeTruthy();
  expect(lines(el)[0]).toEqual(['Your pick', 'Premium']);

  const lesson = LESSONS[0] as (typeof LESSONS)[number];
  const cards = (['AA', 'K8s', '72o', 'QQ', 'T9s'] as HandClass[]).map((hand) =>
    dealBasicCard(createRandom(1), hand),
  );
  el = mount(
    <LessonPractice
      lesson={lesson}
      cards={cards}
      store={createMemoryProgressStore()}
      onDone={() => undefined}
    />,
  );
  expect(position(el)).toBe('1 / 5');
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(false);
  tap(buttonByText(el, 'Premium'), 1);
  expect(status(el)).toBeTruthy();
  expect(lines(el)[0]).toEqual(['Your pick', 'Premium']);
});

it('each card dealt by Continue starts its own guard and unmount clears it', () => {
  const [, , d3] = basicTwinDeals(3) as [BasicCard, BasicCard, BasicCard];
  const el = mount(<BasicDrill seed={SEED} />);
  answerAndWait(el);
  click(buttonByText(el, 'Continue'));
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(true);
  advance(TAP_GUARD_MS);
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(false);

  answerAndWait(el);
  click(buttonByText(el, 'Continue'));
  expect(codes(el)).toEqual(d3.cards.map(formatCard));
  expect(tierGroup(el)?.hasAttribute('data-tap-guard')).toBe(true);
  tap(buttonByText(el, 'Trash'), 1);
  expect(status(el)).toBeUndefined();

  advance(100);
  expect(vi.getTimerCount()).toBeGreaterThan(0);
  cleanup();
  expect(vi.getTimerCount()).toBe(0);
});
