// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { ACTION_FIXTURES, ADVANCED_FIXTURES } from './advanced-fixtures';
import { AdvancedDrill, type AdvancedAnswered } from './AdvancedDrill';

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

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const answerButtons = (el: Element) => [
  ...el.querySelectorAll<HTMLButtonElement>('[role="group"][aria-label="Your action"] button'),
];
const answerTexts = (el: Element) => answerButtons(el).map((b) => b.textContent);
const allButtonTexts = (el: Element) =>
  [...el.querySelectorAll('button')].map((b) => b.textContent);
const buttonByText = (el: Element, text: string) =>
  answerButtons(el).find((b) => b.textContent === text);
const pressed = (el: Element) => answerButtons(el).map((b) => b.getAttribute('aria-pressed'));

const UTG: SpotId = { seat: 'UTG', situation: 'unopened' };
const AA_UTG: DealtAdvancedCard = {
  spot: UTG,
  hand: 'AA',
  cards: [makeCard(12, 3), makeCard(12, 2)],
  prior: priorActionFor(UTG),
};
const BB_LIMPERS = ACTION_FIXTURES['BB limpers'];
const SEVEN_TWO_BB: DealtAdvancedCard = {
  spot: BB_LIMPERS.spot,
  hand: '72o',
  cards: [makeCard(5, 0), makeCard(0, 1)],
  prior: BB_LIMPERS.prior,
};

it('a BB limpers card offers exactly Check then Raise and no Fold or Call', () => {
  for (const card of [BB_LIMPERS, ADVANCED_FIXTURES.BB]) {
    const el = mount(<AdvancedDrill card={card} />);
    expect(answerTexts(el)).toEqual(['Check', 'Raise']);
    expect(allButtonTexts(el)).not.toContain('Fold');
    expect(allButtonTexts(el)).not.toContain('Call');
  }
});

it('an SB unopened card offers exactly Fold, Call, Raise in that order', () => {
  const el = mount(<AdvancedDrill card={ADVANCED_FIXTURES.SB} />);
  expect(answerTexts(el)).toEqual(['Fold', 'Call', 'Raise']);
  expect(allButtonTexts(el)).not.toContain('Check');
});

it('answering Raise on AA in UTG and Check on 72o in BB limpers marks the pick and hands over a Correct record', () => {
  const spy = vi.fn<(answered: AdvancedAnswered) => void>();
  let el = mount(<AdvancedDrill seed={7} card={AA_UTG} onAnswered={spy} />);
  click(buttonByText(el, 'Raise'));

  expect(answerTexts(el)).toEqual(['Fold', 'Call', 'Raise']);
  expect(pressed(el)).toEqual(['false', 'false', 'true']);
  expect(spy).toHaveBeenCalledTimes(1);
  const handed = spy.mock.calls[0]?.[0];
  expect(handed?.grade).toEqual({ grade: 'correct', major: false });
  expect(handed?.record).toMatchObject({
    answer: 'raise',
    grade: 'correct',
    major: false,
    mode: 'advanced',
    hand: 'AA',
    cards: ['As', 'Ah'],
    spot: { seat: 'UTG', situation: 'unopened' },
    timedOut: false,
  });

  spy.mockClear();
  el = mount(<AdvancedDrill card={SEVEN_TWO_BB} onAnswered={spy} />);
  click(buttonByText(el, 'Check'));

  expect(pressed(el)).toEqual(['true', 'false']);
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy.mock.calls[0]?.[0].record).toMatchObject({
    answer: 'check',
    grade: 'correct',
    major: false,
    hand: '72o',
    cards: ['7c', '2d'],
  });
});
