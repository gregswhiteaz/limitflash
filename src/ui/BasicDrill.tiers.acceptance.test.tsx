// @vitest-environment happy-dom
import { act, useState, type JSX, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { BasicCard } from '../core/deal/basic-deal';
import { TIER_NAMES, TIERS, tierNumber, tierOf, type Tier } from '../core/tier/tier';
import { BasicCardView, BasicDrill } from './BasicDrill';

// TASK-6.7 (REQ-021.5, REQ-046.2): the tier grid, hand highlighted, under a Basic answer's feedback.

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

/** Text content without aria-hidden subtrees, spaces collapsed: what assistive tech reads. */
function spokenText(node: Node): string {
  const walk = (n: Node): string => {
    if (n instanceof Element && n.getAttribute('aria-hidden') === 'true') return '';
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? '';
    return [...n.childNodes].map(walk).join('');
  };
  return walk(node).replace(/\s+/g, ' ').trim();
}

// AhKd: ace of hearts, king of diamonds.
const AH_KD: BasicCard = { hand: 'AKo', cards: [makeCard(12, 2), makeCard(11, 1)] };

function Harness({ card }: { readonly card: BasicCard }): JSX.Element {
  const [pick, setPick] = useState<Tier | undefined>(undefined);
  return (
    <BasicCardView
      card={card}
      pick={pick}
      onAnswer={setPick}
      onContinue={() => setPick(undefined)}
    />
  );
}

const button = (el: HTMLElement, name: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === name);
const feedback = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const holeCards = (el: HTMLElement) => el.querySelector('ul[aria-label="Hole cards"]');
const highlighted = (el: HTMLElement) => [...el.querySelectorAll('tbody td[data-highlight]')];

function answeredAhKd(): HTMLElement {
  const el = mount(<Harness card={AH_KD} />);
  click(button(el, 'Premium'));
  return el;
}

it('an answered AhKd card shows the 169-cell tier grid with only AKo highlighted', () => {
  const el = mount(<Harness card={AH_KD} />);
  expect(el.querySelector('table')).toBeNull();
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(false);

  click(button(el, 'Premium'));
  const tables = el.querySelectorAll('table.chart-grid.chart-grid-tiers.chart-grid-tiers-compact');
  expect(tables).toHaveLength(1);
  const table = tables[0];
  expect(feedback(el)?.nextElementSibling).toBe(table);
  expect(table?.querySelector('caption')?.textContent).toBe('Tiers');
  const rows = [...(table?.querySelectorAll('tbody tr') ?? [])];
  expect(rows).toHaveLength(13);
  for (const row of rows) expect(row.querySelectorAll('td')).toHaveLength(13);
  expect(table?.querySelectorAll('tbody td')).toHaveLength(169);
  const marked = highlighted(el);
  expect(marked).toHaveLength(1);
  expect(marked[0]?.getAttribute('data-hand')).toBe('AKo');
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(true);
  expect(holeCards(el)?.querySelectorAll('[data-card]')).toHaveLength(2);

  const status = feedback(el)?.querySelector('[role="status"]')?.textContent;
  click(marked[0]);
  expect(feedback(el)).not.toBeNull();
  expect(feedback(el)?.querySelector('[role="status"]')?.textContent).toBe(status);

  click(el.querySelector('.feedback-continue'));
  expect(el.querySelector('table')).toBeNull();
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(false);
});

it('the Basic drill feedback shows the tier grid with the dealt hand highlighted', () => {
  const el = mount(<BasicDrill hands={['72o']} seed={1} />);
  click(button(el, 'Trash'));
  const grids = el.querySelectorAll('table.chart-grid-tiers');
  expect(grids).toHaveLength(1);
  expect(feedback(el)?.nextElementSibling).toBe(grids[0]);
  const marked = highlighted(el);
  expect(marked).toHaveLength(1);
  expect(marked[0]?.getAttribute('data-hand')).toBe('72o');
});

it('each cell shows its hand and tier number and the tier counts are 6 14 21 32 96', () => {
  const el = answeredAhKd();
  const cells = [...el.querySelectorAll('table.chart-grid-tiers tbody td')];
  expect(cells).toHaveLength(169);
  const byNumber = new Map<string, number>();
  const byTier = new Map<string, number>();
  for (const td of cells) {
    const hand = td.getAttribute('data-hand') ?? '';
    const number = td.querySelector('.chart-tier')?.textContent ?? '';
    const tier = td.getAttribute('data-tier') ?? '';
    expect(td.querySelector('.chart-hand')?.textContent, hand).toBe(hand);
    expect(number, hand).toBe(String(tierNumber(tierOf(hand))));
    expect(tier, hand).toBe(tierOf(hand));
    byNumber.set(number, (byNumber.get(number) ?? 0) + 1);
    byTier.set(tier, (byTier.get(tier) ?? 0) + 1);
  }
  const read = (hand: string) => {
    const td = el.querySelector(`tbody td[data-hand="${hand}"]`);
    return [
      td?.querySelector('.chart-hand')?.textContent,
      td?.querySelector('.chart-tier')?.textContent,
      td?.getAttribute('data-tier'),
    ];
  };
  expect(read('AA')).toEqual(['AA', '1', 'premium']);
  expect(read('22')).toEqual(['22', '4', 'speculative']);
  expect(read('72o')).toEqual(['72o', '5', 'trash']);
  expect(['1', '2', '3', '4', '5'].map((n) => byNumber.get(n))).toEqual([6, 14, 21, 32, 96]);
  expect(TIERS.map((t) => byTier.get(t))).toEqual([6, 14, 21, 32, 96]);
}, 30_000);

it('each cell names its tier and only the highlighted cell says your hand', () => {
  const el = answeredAhKd();
  const cells = [...el.querySelectorAll('table.chart-grid-tiers tbody td')];
  expect(cells).toHaveLength(169);
  let yourHand = 0;
  for (const td of cells) {
    const hand = td.getAttribute('data-hand') ?? '';
    const spoken = spokenText(td);
    const name = `${hand} ${TIER_NAMES[tierOf(hand)]}`;
    expect(spoken, hand).toBe(hand === 'AKo' ? `${name}, your hand` : name);
    if (spoken.includes('your hand')) yourHand += 1;
  }
  expect(yourHand).toBe(1);
  expect(spokenText(el.querySelector('tbody td[data-hand="AKo"]') as Node)).toBe(
    'AKo Premium, your hand',
  );
  expect(spokenText(el.querySelector('tbody td[data-hand="AA"]') as Node)).toBe('AA Premium');
  expect(spokenText(el.querySelector('tbody td[data-hand="72o"]') as Node)).toBe('72o Trash');
  expect(feedback(el)?.textContent).not.toContain('your hand');
}, 30_000);
