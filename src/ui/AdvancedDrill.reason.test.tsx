// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { formatCard, makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { dealLevelCard } from '../core/deal/level-deal';
import { unlockedLevels } from '../core/level/level';
import { actionLine } from '../core/prior-action/action-line';
import { createRandom } from '../core/random/random';
import { advancedReason } from '../core/reason/reason';
import { AdvancedDrill } from './AdvancedDrill';

// TASK-6.3 (REQ-021.3, REQ-022.1): the reason under the Advanced feedback, and the table giving way to it.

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

const HJ_RAISE: SpotId = { seat: 'HJ', situation: 'raise' };
const AKS_HJ_RAISE: DealtAdvancedCard = {
  spot: HJ_RAISE,
  hand: 'AKs',
  cards: [makeCard(12, 3), makeCard(11, 3)],
  prior: priorActionFor(HJ_RAISE, createRandom(1)),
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
const reasons = (el: HTMLElement) => [...el.querySelectorAll('[data-part="reason"]')];
const table = (el: HTMLElement) => el.querySelector('ul[aria-label="Table"]');
const continueButton = (el: HTMLElement) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === 'Continue');
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]')].map(
    (c) => c.dataset.card ?? '',
  );
const line = (el: HTMLElement) => el.querySelector('[data-part="action-line"]')?.textContent;

function twinDeals(seed: number, count: number): DealtAdvancedCard[] {
  const twin = createRandom(seed);
  const levels = unlockedLevels([]);
  return Array.from({ length: count }, () => dealLevelCard(twin, levels));
}

const reasonOf = (deal: DealtAdvancedCard) =>
  advancedReason(deal.spot, deal.hand, readCell(deal.spot.seat, deal.spot.situation, deal.hand));

/** Exactly one reason, inside Feedback after the status, naming Continue's description; returns its text. */
function onlyReason(el: HTMLElement, name: string): string {
  const found = reasons(el);
  expect(found, name).toHaveLength(1);
  const reason = found[0] as Element;
  expect(section(el)?.contains(reason), name).toBe(true);
  expect(
    (status(el) as Element).compareDocumentPosition(reason) & Node.DOCUMENT_POSITION_FOLLOWING,
    name,
  ).toBeTruthy();
  expect(continueButton(el)?.getAttribute('aria-describedby')?.split(' '), name).toContain(
    reason.id,
  );
  return reason.textContent ?? '';
}

it('an answered Advanced card shows exactly one reason sentence for its spot and hand', () => {
  for (const answer of ['Fold', 'Call', 'Raise']) {
    const el = mount(<AdvancedDrill card={AKS_HJ_RAISE} />);
    expect(reasons(el), `${answer}: before`).toHaveLength(0);
    click(buttonByText(el, answer));
    expect(onlyReason(el, answer)).toBe(
      'Facing a raise in HJ (Middle), re-raise with ace-king suited.',
    );
  }

  const [deal1, deal2] = twinDeals(SEED, 2) as [DealtAdvancedCard, DealtAdvancedCard];
  const el = mount(<AdvancedDrill seed={SEED} />);
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));
  click(answerButtons(el)[0]);
  expect(onlyReason(el, 'deal 1')).toBe(reasonOf(deal1));

  click(reasons(el)[0]);
  expect(codes(el)).toEqual(deal2.cards.map(formatCard));
  expect(reasons(el)).toHaveLength(0);

  click(answerButtons(el)[0]);
  expect(onlyReason(el, 'deal 2')).toBe(reasonOf(deal2));
});

it('the table diagram gives way to the feedback after an answer and returns with the next card', () => {
  const [deal1] = twinDeals(SEED, 1) as [DealtAdvancedCard];
  const el = mount(<AdvancedDrill seed={SEED} />);
  expect(table(el)?.querySelectorAll('li')).toHaveLength(9);

  const picked = answerButtons(el)[0];
  click(picked);
  expect(table(el)).toBeNull();
  expect(codes(el)).toEqual(deal1.cards.map(formatCard));
  expect(line(el)).toBe(actionLine(deal1.prior, deal1.spot.seat));
  expect(group(el)).not.toBeNull();
  expect(answerButtons(el)[0]?.getAttribute('aria-pressed')).toBe('true');
  expect(section(el)).not.toBeNull();

  click(continueButton(el));
  expect(table(el)?.querySelectorAll('li')).toHaveLength(9);
  expect(section(el)).toBeNull();
});
