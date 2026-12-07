// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, legalAnswers } from '../core/answer/answer';
import { formatCard, makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import { unlockedLevels } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { createRandom } from '../core/random/random';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';

// TASK-6.2 (REQ-021.1, REQ-021.6): Advanced feedback with the grade badge, and Continue to the next card.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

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

function click(target: Element | null | undefined): void {
  expect(target).toBeTruthy();
  act(() => (target as HTMLElement).click());
}

function key(target: EventTarget, k: string): void {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  });
}

const UTG: SpotId = { seat: 'UTG', situation: 'unopened' };
const AA_UTG: DealtAdvancedCard = {
  spot: UTG,
  hand: 'AA',
  cards: [makeCard(12, 3), makeCard(12, 2)],
  prior: priorActionFor(UTG),
};
const UTG1_RAISE: SpotId = { seat: 'UTG+1', situation: 'raise' };
const JJ_UTG1_RAISE: DealtAdvancedCard = {
  spot: UTG1_RAISE,
  hand: 'JJ',
  cards: [makeCard(9, 3), makeCard(9, 2)],
  prior: priorActionFor(UTG1_RAISE, createRandom(1)),
};
const LJ: SpotId = { seat: 'LJ', situation: 'unopened' };
const KQO_LJ: DealtAdvancedCard = {
  spot: LJ,
  hand: 'KQo',
  cards: [makeCard(11, 3), makeCard(10, 2)],
  prior: priorActionFor(LJ),
};

const SEED = 3;

const group = (el: HTMLElement) => el.querySelector('[role="group"][aria-label="Your action"]');
const answerButtons = (el: HTMLElement) => [
  ...(group(el)?.querySelectorAll<HTMLButtonElement>('button') ?? []),
];
const buttonByText = (el: HTMLElement, text: string) =>
  answerButtons(el).find((b) => b.textContent === text);
const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const icons = (el: HTMLElement) => [...(status(el)?.querySelectorAll('svg[role="img"]') ?? [])];
const continueButton = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Continue');
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]')].map(
    (c) => c.dataset.card ?? '',
  );
const line = (el: HTMLElement) => el.querySelector('[data-part="action-line"]')?.textContent;
function joinedText(el: HTMLElement): string {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: string[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode.textContent ?? '');
  return textNodes.join(' ');
}

function expectGrade(el: HTMLElement, text: string, grade: string, icon: string): void {
  expect(status(el)?.textContent).toBe(text);
  expect(status(el)?.getAttribute('data-grade')).toBe(grade);
  expect(icons(el).map((i) => i.getAttribute('aria-label'))).toEqual([icon]);
}

/** The first `count` cards of a twin stream of `seed` on a fresh install. */
function twinDeals(seed: number, count: number): DealtAdvancedCard[] {
  const twin = createRandom(seed);
  const levels = unlockedLevels([]);
  return Array.from({ length: count }, () => dealLevelCard(twin, levels));
}

/** The card on screen is `deal`, with live (unanswered) answers and no feedback. */
function expectShown(el: HTMLElement, deal: DealtAdvancedCard, name: string): void {
  expect(codes(el), name).toEqual(deal.cards.map(formatCard));
  expect(line(el), name).toBe(actionLine(deal.prior, deal.spot.seat));
  expect(
    answerButtons(el).map((b) => b.textContent),
    name,
  ).toEqual(legalAnswers(deal.spot).map((a) => ANSWER_NAMES[a]));
  for (const b of answerButtons(el)) {
    expect(b.getAttribute('aria-pressed'), name).toBeNull();
    expect(b.getAttribute('aria-disabled'), name).toBeNull();
  }
  expect(status(el), name).toBeNull();
  expect(continueButton(el), name).toBeUndefined();
}

it('AA in UTG answered Raise shows Correct with the Correct colour and icon', () => {
  const el = mount(<AdvancedDrill seed={1} card={AA_UTG} />);
  click(buttonByText(el, 'Raise'));

  const feedback = section(el);
  expect(feedback).not.toBeNull();
  const answerGroup = group(el);
  expect(answerGroup).not.toBeNull();
  expect(
    (answerGroup as Element).compareDocumentPosition(feedback as Element) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  expectGrade(el, 'Correct', 'correct', 'Tick');
  const outside = [...el.querySelectorAll('button')].filter((b) => !answerGroup?.contains(b));
  expect(outside.map((b) => b.textContent)).toEqual(['Continue']);
  expect(buttonByText(el, 'Raise')?.getAttribute('aria-pressed')).toBe('true');
});

it('JJ in UTG+1 facing a raise answered Call shows Acceptable with its colour and icon', () => {
  const el = mount(<AdvancedDrill card={JJ_UTG1_RAISE} />);
  click(buttonByText(el, 'Call'));
  expectGrade(el, 'Acceptable', 'acceptable', 'Tilde');
});

it('AA in UTG answered Fold is Wrong with Major and KQo in LJ answered Call is Wrong without Major', () => {
  let el = mount(<AdvancedDrill card={AA_UTG} />);
  click(buttonByText(el, 'Fold'));
  expectGrade(el, 'Wrong — Major', 'wrong', 'Cross');

  el = mount(<AdvancedDrill card={KQO_LJ} />);
  click(buttonByText(el, 'Call'));
  expectGrade(el, 'Wrong', 'wrong', 'Cross');
  expect(joinedText(el)).not.toMatch(/major/i);
});

it('Advanced feedback stays and no new card is dealt after 10 seconds with no input', () => {
  vi.useFakeTimers();
  try {
    const el = mount(<AdvancedDrill seed={SEED} />);
    click(buttonByText(el, 'Raise'));
    const before = { status: status(el)?.textContent, codes: codes(el), line: line(el) };
    expect(before.status).toBeTruthy();

    for (const ms of [10_000, 50_000]) {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
      expect({ status: status(el)?.textContent, codes: codes(el), line: line(el) }).toEqual(before);
      expect(buttonByText(el, 'Raise')?.getAttribute('aria-pressed')).toBe('true');
      expect(continueButton(el)).toBeTruthy();
    }
  } finally {
    vi.useRealTimers();
  }
});

it('Continue, a tap on the feedback, Enter or Space deals exactly the next Advanced card', () => {
  const deals = twinDeals(SEED, 3);
  const keys = deals.map(
    (d) => `${d.cards.map(formatCard).join()} ${d.spot.seat} ${d.spot.situation}`,
  );
  expect(new Set(keys).size, 'twin deals 1, 2 and 3 differ').toBe(3);
  const [deal1, deal2, deal3] = deals as [DealtAdvancedCard, DealtAdvancedCard, DealtAdvancedCard];

  const actions: [string, (el: HTMLElement) => void][] = [
    ['click Continue', (el) => click(continueButton(el))],
    ['click status', (el) => click(status(el))],
    ['click section', (el) => click(section(el))],
    ['Enter on body', () => key(document.body, 'Enter')],
    ['Space on body', () => key(document.body, ' ')],
  ];
  for (const [name, run] of actions) {
    const spy = vi.fn<(answered: AdvancedAnswered) => void>();
    const el = mount(<AdvancedDrill seed={SEED} onAnswered={spy} />);
    expectShown(el, deal1, `${name}: first card`);
    click(answerButtons(el)[0]);
    expect(status(el), name).not.toBeNull();

    run(el);
    expectShown(el, deal2, name);

    click(answerButtons(el)[0]);
    expect(spy, name).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1]?.[0].card, name).toEqual(deal2);
    expect(status(el), name).not.toBeNull();
    expect(continueButton(el), name).toBeTruthy();

    click(continueButton(el));
    expectShown(el, deal3, `${name}: third card`);
  }

  const el = mount(<AdvancedDrill card={AA_UTG} seed={SEED} />);
  click(buttonByText(el, 'Raise'));
  click(el.querySelector('h1'));
  click(el.querySelector('ul[aria-label="Hole cards"] [data-card]'));
  expect(codes(el)).toEqual(['As', 'Ah']);
  expect(status(el)?.textContent).toBe('Correct');
  click(continueButton(el));
  expectShown(el, deal1, 'card hook then Continue');
});
