// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { ANSWER_NAMES } from '../core/answer/answer';
import type { SpotId } from '../core/chart/chart';
import { cellDetails } from '../core/chart/chart-grid';
import { FULL_RING_CHART } from '../core/chart/full-ring';
import { TIER_NAMES } from '../core/tier/tier';
import { Chart } from './Chart';

// TASK-8.2 (REQ-029.3, REQ-005.3): a selected chart cell's details.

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

const selectByLabel = (el: HTMLElement, label: string) => {
  const found = [...el.querySelectorAll('label')]
    .find((l) => l.textContent.startsWith(label))
    ?.querySelector('select');
  expect(found, label).toBeTruthy();
  return found as HTMLSelectElement;
};

function choose(el: HTMLElement, label: string, value: string): void {
  const select = selectByLabel(el, label);
  expect(
    [...select.options].map((o) => o.value),
    `${label} offers ${value}`,
  ).toContain(value);
  act(() => {
    select.value = value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

function pick(el: HTMLElement, spot: SpotId): void {
  choose(el, 'Seat', spot.seat);
  choose(el, 'Situation', spot.situation);
}

const cellOf = (el: HTMLElement, hand: string) =>
  el.querySelector<HTMLElement>(`tbody td[data-hand="${hand}"]`);

function tap(el: HTMLElement, hand: string): void {
  const td = cellOf(el, hand);
  expect(td, hand).toBeTruthy();
  act(() => td?.click());
}

function press(key: string, init: KeyboardEventInit = {}): void {
  const target = document.activeElement;
  expect(target).toBeTruthy();
  act(() => {
    target?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }));
  });
}

const panel = (el: HTMLElement) =>
  el.querySelector<HTMLElement>('section.chart-details[aria-label="Cell details"]');
/** The panel's rows as [label, value] pairs. */
const rows = (el: HTMLElement) =>
  [...(panel(el)?.querySelectorAll('dt') ?? [])].map((dt) => [
    dt.textContent,
    dt.nextElementSibling?.textContent,
  ]);
const selectedHands = (el: HTMLElement) =>
  [...el.querySelectorAll('tbody td[aria-selected="true"]')].map((td) =>
    td.getAttribute('data-hand'),
  );

const CO_LIMPERS: SpotId = { seat: 'CO', situation: 'limpers' };
const DETAILS_22 = [
  ['Hand', '22'],
  ['Action', 'Call'],
  ['Also OK', 'None'],
  ['Tier', 'Speculative'],
];

it('tapping 22 in CO limpers shows Call, no alternative and Speculative', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  expect(panel(el)?.getAttribute('aria-live')).toBe('polite');
  expect(panel(el)?.textContent).toBe('Tap a cell to see its details.');
  expect(selectedHands(el)).toEqual([]);

  tap(el, '22');

  expect(rows(el)).toEqual(DETAILS_22);
  expect(cellOf(el, '22')?.getAttribute('aria-selected')).toBe('true');
  expect(selectedHands(el)).toEqual(['22']);

  tap(el, '22');
  expect(rows(el)).toEqual(DETAILS_22);
  expect(selectedHands(el)).toEqual(['22']);
});

it('tapping K9s in CO limpers shows Fold with Call as the alternative and Playable', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);

  tap(el, 'K9s');

  expect(rows(el)).toEqual([
    ['Hand', 'K9s'],
    ['Action', 'Fold'],
    ['Also OK', 'Call'],
    ['Tier', 'Playable'],
  ]);
});

it('tapping 72o in BB limpers shows Check, no alternative and Trash', () => {
  const el = mount(<Chart />);
  pick(el, { seat: 'BB', situation: 'limpers' });

  tap(el, '72o');

  expect(rows(el)).toEqual([
    ['Hand', '72o'],
    ['Action', 'Check'],
    ['Also OK', 'None'],
    ['Tier', 'Trash'],
  ]);
  expect(panel(el)?.textContent).not.toMatch(/Call|Fold/);
});

it('moving focus to 22 and pressing Enter shows the same details as a tap', () => {
  const tapped = mount(<Chart />);
  pick(tapped, CO_LIMPERS);
  tap(tapped, '22');
  const afterTap = panel(tapped)?.textContent;

  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  const before = panel(el)?.textContent;
  const stops = el.querySelectorAll<HTMLElement>('tbody td[tabindex="0"]');
  expect(stops).toHaveLength(1);
  expect(el.querySelectorAll('tbody td[tabindex="-1"]')).toHaveLength(168);
  act(() => stops[0]?.focus());
  expect(document.activeElement).toBe(cellOf(el, 'AA'));

  press('End', { ctrlKey: true });

  expect(document.activeElement).toBe(cellOf(el, '22'));
  expect(panel(el)?.textContent).toBe(before);
  expect(selectedHands(el)).toEqual([]);

  press('Enter');

  expect(panel(el)?.textContent).toBe(afterTap);
  expect(rows(el)).toEqual(DETAILS_22);
  expect(selectedHands(el)).toEqual(['22']);

  press('Home', { ctrlKey: true });
  expect(document.activeElement).toBe(cellOf(el, 'AA'));
  const space = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
  act(() => {
    document.activeElement?.dispatchEvent(space);
  });
  expect(space.defaultPrevented).toBe(true);
  expect(rows(el)).toEqual([
    ['Hand', 'AA'],
    ['Action', 'Raise'],
    ['Also OK', 'None'],
    ['Tier', 'Premium'],
  ]);
  expect(el.querySelectorAll('tbody td[tabindex="0"]')).toHaveLength(1);
  expect(cellOf(el, 'AA')?.tabIndex).toBe(0);
});

it('tapping AA after 22 changes the details to Raise and Premium', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  tap(el, '22');
  expect(rows(el)).toEqual(DETAILS_22);

  tap(el, 'AA');

  expect(rows(el)).toEqual([
    ['Hand', 'AA'],
    ['Action', 'Raise'],
    ['Also OK', 'None'],
    ['Tier', 'Premium'],
  ]);
  expect(selectedHands(el)).toEqual(['AA']);
  expect(cellOf(el, '22')?.getAttribute('aria-selected')).not.toBe('true');
});

it('changing the spot keeps the selected hand and updates its details', () => {
  const expected = (spot: SpotId) => {
    const d = cellDetails(FULL_RING_CHART, spot, '22');
    return [
      ['Hand', '22'],
      ['Action', ANSWER_NAMES[d.answer]],
      ['Also OK', d.alternative === null ? 'None' : ANSWER_NAMES[d.alternative]],
      ['Tier', TIER_NAMES[d.tier]],
    ];
  };
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  tap(el, '22');
  expect(rows(el)).toEqual(expected(CO_LIMPERS));

  choose(el, 'Situation', 'unopened');

  const coUnopened: SpotId = { seat: 'CO', situation: 'unopened' };
  expect(rows(el)).toEqual(expected(coUnopened));
  expect(rows(el)[3]).toEqual(['Tier', 'Speculative']);
  expect(selectedHands(el)).toEqual(['22']);

  choose(el, 'Seat', 'UTG');

  const utgUnopened: SpotId = { seat: 'UTG', situation: 'unopened' };
  expect(rows(el)).toEqual(expected(utgUnopened));
  expect(rows(el)[1]).toEqual(['Action', 'Fold']);
  expect(rows(el)[3]).toEqual(['Tier', 'Speculative']);
  expect(selectedHands(el)).toEqual(['22']);
  expect(cellOf(el, '22')?.tabIndex).toBe(0);
});
