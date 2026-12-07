// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { formatCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealRandomBasicCard } from '../core/deal/basic-deal';
import { createRandom } from '../core/random/random';
import { basicReason } from '../core/reason/reason';
import { BasicDrill } from './BasicDrill';

// TASK-6.6 (REQ-022.2, REQ-021.3): the answered Basic card shows the hand's tier reason.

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

function drill(hands?: readonly HandClass[], seed?: number): HTMLElement {
  return mount(<BasicDrill hands={hands} seed={seed} />);
}

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

/** The first `count` deals from a twin stream of `seed` (default hands). */
function twinDeals(seed: number, count: number): { hand: HandClass; codes: string[] }[] {
  const twin = createRandom(seed);
  const deals: { hand: HandClass; codes: string[] }[] = [];
  for (let i = 0; i < count; i++) {
    const { hand, cards } = dealRandomBasicCard(twin);
    deals.push({ hand, codes: cards.map(formatCard) });
  }
  return deals;
}

const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const reasons = (el: HTMLElement) => [...el.querySelectorAll('[data-part="reason"]')];
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonTexts = (el: HTMLElement) => buttons(el).map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]')].map(
    (c) => c.dataset.card ?? '',
  );
const lines = (el: HTMLElement) =>
  [...(section(el)?.querySelectorAll('dl > div') ?? [])].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);

const follows = (a: Element, b: Element): boolean =>
  (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0;

it('an answered Strong card shows "Strong: opens from under the gun." in the feedback whatever was picked', async () => {
  for (const pick of TIER_TEXTS) {
    const el = drill(['AQs']);
    expect(reasons(el), pick).toHaveLength(0);
    await click(buttonByText(el, pick));

    const found = reasons(el);
    expect(found, pick).toHaveLength(1);
    const reason = found[0] as HTMLElement;
    const feedback = section(el);
    const dl = feedback?.querySelector('dl');
    const continueButton = buttonByText(el, 'Continue');
    expect(feedback?.contains(reason), pick).toBe(true);
    expect(dl && follows(dl, reason), pick).toBe(true);
    expect(continueButton && follows(reason, continueButton), pick).toBe(true);
    expect(reason.textContent, pick).toBe('Strong: opens from under the gun.');
    expect(reason.id, pick).toBeTruthy();
    expect(continueButton?.getAttribute('aria-describedby')?.split(/\s+/), pick).toContain(
      reason.id,
    );
    expect(lines(el), pick).toEqual([
      ['Your pick', pick],
      ["Hand's tier", 'Strong'],
    ]);

    await click(reason);
    expect(buttonTexts(el), pick).toEqual(TIER_TEXTS);
    expect(reasons(el), pick).toHaveLength(0);
    expect(status(el), pick).toBeNull();
  }
});

it("AA answered Trash shows the Premium reason and every next card shows its own hand's reason", async () => {
  let el = drill(['AA']);
  await click(buttonByText(el, 'Trash'));
  expect(status(el)?.textContent).toBe('Wrong — Major');
  expect(lines(el)).toEqual([
    ['Your pick', 'Trash'],
    ["Hand's tier", 'Premium'],
  ]);
  expect(reasons(el)).toHaveLength(1);
  expect(reasons(el)[0]?.textContent).toBe('Premium: re-raises even an early raise.');
  expect(reasons(el)[0]?.textContent).not.toContain('Trash');

  const deals = twinDeals(1, 3);
  el = drill(undefined, 1);
  for (const [n, deal] of deals.entries()) {
    if (n > 0) await click(buttonByText(el, 'Continue'));
    expect(codes(el), `deal ${n}`).toEqual(deal.codes);
    expect(reasons(el), `deal ${n}`).toHaveLength(0);
    await click(buttonByText(el, 'Premium'));
    expect(reasons(el), `deal ${n}`).toHaveLength(1);
    expect(reasons(el)[0]?.textContent, `deal ${n}`).toBe(basicReason(deal.hand));
  }
});
