// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, legalAnswers } from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealBasicCard, dealRandomBasicCard, type BasicCard } from '../core/deal/basic-deal';
import { dealLevelCard } from '../core/deal/level-deal';
import { LESSONS } from '../core/lesson/lessons';
import { unlockedLevels } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { createRandom } from '../core/random/random';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { TAP_GUARD_MS } from './Feedback';
import { LessonPractice } from './LessonPractice';

// TASK-6.10: a quick second tap after answering never skips the feedback, on every screen that shows it.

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

/** The second and third taps of a quick double/triple tap, landing on each target. */
function doubleTap(targets: readonly (Element | null | undefined)[]): void {
  for (const target of targets) for (const detail of [1, 2]) tap(target, detail);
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
const answerGroup = (el: HTMLElement) =>
  el.querySelector('[role="group"][aria-label="Your action"]');
const advancedAnswers = (el: HTMLElement) => [
  ...(answerGroup(el)?.querySelectorAll<HTMLButtonElement>('button') ?? []),
];

function basicTwinDeals(count: number): BasicCard[] {
  const twin = createRandom(SEED);
  return Array.from({ length: count }, () => dealRandomBasicCard(twin));
}

function expectBasicFeedback(el: HTMLElement): void {
  expect(status(el)).toBeTruthy();
  expect(buttonTexts(el)).toEqual(['Continue']);
}

it('Basic drill keeps the feedback and deals no card on a double-tap after answering', () => {
  const [deal1, deal2] = basicTwinDeals(2) as [BasicCard, BasicCard];
  const el = mount(<BasicDrill seed={SEED} />);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));

  click(buttonByText(el, 'Premium'));
  const grade = status(el);
  expect(grade).toBeTruthy();
  doubleTap([section(el), buttonByText(el, 'Continue')]);

  expect(status(el)).toBe(grade);
  expect(lines(el)).toEqual([
    ['Your pick', 'Premium'],
    ["Hand's tier", TIER_NAMES[tierOf(deal1.hand)]],
  ]);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));
  expectBasicFeedback(el);

  click(buttonByText(el, 'Continue'));
  expect(codes(el)).toEqual(deal2.cards.map(formatCard));
  expect(buttonTexts(el)).toEqual(TIER_TEXTS);
});

it('Advanced drill keeps the feedback, deals no card and grades once on a double-tap', () => {
  const twin = createRandom(SEED);
  const levels = unlockedLevels([]);
  const [deal1, deal2] = [dealLevelCard(twin, levels), dealLevelCard(twin, levels)];
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  const el = mount(<AdvancedDrill seed={SEED} onAnswered={spy} />);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));

  const picked = advancedAnswers(el)[0];
  click(picked);
  expect(spy).toHaveBeenCalledTimes(1);
  const first = spy.mock.calls[0]?.[0];
  const grade = status(el);
  expect(grade).toBeTruthy();

  doubleTap([section(el), buttonByText(el, 'Continue'), picked]);

  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]?.[0].grade).toEqual(first?.grade);
  expect(spy.mock.calls[0]?.[0].record).toEqual(first?.record);
  expect(status(el)).toBe(grade);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));
  expect(picked?.getAttribute('aria-pressed')).toBe('true');

  click(buttonByText(el, 'Continue'));
  expect(status(el)).toBeUndefined();
  expect(codes(el)).toEqual(deal2.cards.map(formatCard));
  expect(advancedAnswers(el).every((b) => b.getAttribute('aria-pressed') === null)).toBe(true);
  expect(el.querySelector('[data-part="action-line"]')?.textContent).toBe(
    actionLine(deal2.prior, deal2.spot.seat),
  );
  expect(advancedAnswers(el).map((b) => b.textContent)).toEqual(
    legalAnswers(deal2.spot).map((a) => ANSWER_NAMES[a]),
  );
  expect(spy).toHaveBeenCalledTimes(1);
});

it('lesson practice does not move on after a double-tap on any card and writes each record and the tick once', async () => {
  const hands: HandClass[] = ['AA', 'K8s', '72o', 'QQ', 'T9s'];
  const lesson = LESSONS[0] as (typeof LESSONS)[number];
  const store = createMemoryProgressStore();
  const addAnswer = vi.spyOn(store, 'addAnswer');
  const putEntry = vi.spyOn(store, 'putEntry');
  const onDone = vi.fn();
  const cards = hands.map((hand) => dealBasicCard(createRandom(1), hand));
  const el = mount(<LessonPractice lesson={lesson} cards={cards} store={store} onDone={onDone} />);

  for (const [i, hand] of hands.entries()) {
    const at = `${i + 1} / 5`;
    expect(position(el), hand).toBe(at);
    click(buttonByText(el, 'Premium'));
    doubleTap([section(el), buttonByText(el, 'Continue')]);
    expect(position(el), hand).toBe(at);
    expectBasicFeedback(el);
    expect(onDone, hand).toHaveBeenCalledTimes(0);
    click(buttonByText(el, 'Continue'));
  }
  expect(onDone).toHaveBeenCalledTimes(1);

  await vi.waitFor(() => {
    expect(addAnswer.mock.calls.map(([record]) => record.hand)).toEqual(hands);
    const ticks = putEntry.mock.calls.filter(([name]) => name === 'lessonTicks');
    expect(ticks).toHaveLength(1);
    expect(ticks[0]?.[1]).toBe(lesson.id);
  });
  expect(addAnswer).toHaveBeenCalledTimes(5);
});

it('taps outside the feedback never continue', () => {
  const [deal1] = basicTwinDeals(1) as [BasicCard];
  const outside = (el: HTMLElement) => [
    el.querySelector('h1'),
    el.querySelector('ul[aria-label="Hole cards"] [data-card]'),
  ];

  // Inside the window: real timers, taps right after the answer.
  let el = mount(<BasicDrill seed={SEED} />);
  click(buttonByText(el, 'Premium'));
  expect(section(el)?.hasAttribute('data-tap-guard')).toBe(true);
  for (const target of outside(el)) tap(target);
  expectBasicFeedback(el);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));

  // After the window.
  vi.useFakeTimers();
  el = mount(<BasicDrill seed={SEED} />);
  click(buttonByText(el, 'Premium'));
  act(() => {
    vi.advanceTimersByTime(TAP_GUARD_MS);
  });
  expect(section(el)?.hasAttribute('data-tap-guard')).toBe(false);
  for (const target of outside(el)) tap(target);
  expectBasicFeedback(el);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));
});
