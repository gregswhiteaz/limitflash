// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import type { SpotId } from '../core/chart/chart';
import raw from '../core/chart/full-ring.json';
import { DRILLABLE_SPOTS } from '../core/deal/advanced-deal';
import { Chart } from './Chart';

// TASK-8.3 (REQ-029.4): the spot's justification text under the Chart grid.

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

/** The spot's justification read straight from the bundled JSON, not through the loader. */
function rawJustification({ seat, situation }: SpotId): string {
  const found = raw.spots.find((s) => s.position === seat && s.situation === situation);
  expect(found, `${seat} ${situation} in full-ring.json`).toBeTruthy();
  return (found as { justification: string }).justification;
}

const shownText = (el: HTMLElement) =>
  el.querySelector('section.chart-justification p')?.textContent;

const CO_LIMPERS: SpotId = { seat: 'CO', situation: 'limpers' };
const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };

it('CO limpers shows its justification under the grid', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);

  const text = shownText(el);
  expect(text).toBe(rawJustification(CO_LIMPERS));
  expect(text).toMatch(/^In the cutoff, with only the button and blinds behind/);

  const section = el.querySelector('section.chart-justification');
  expect(el.querySelector('table.chart-grid')?.nextElementSibling).toBe(section);
  expect(section?.querySelector('h2')?.textContent).toBe('Why this range');
});

it('picking UTG unopened changes the text to its justification', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  expect(shownText(el)).toBe(rawJustification(CO_LIMPERS));

  pick(el, UTG_UNOPENED);
  expect(shownText(el)).toBe(rawJustification(UTG_UNOPENED));
  expect(shownText(el)).not.toBe(rawJustification(CO_LIMPERS));
  expect(el.querySelectorAll('section.chart-justification')).toHaveLength(1);
});

it('every drillable spot shows its non-empty justification from the bundled chart', () => {
  const el = mount(<Chart />);
  let visited = 0;
  for (const spot of DRILLABLE_SPOTS) {
    pick(el, spot);
    const text = shownText(el) ?? '';
    expect(text.trim().length, `${spot.seat} ${spot.situation}`).toBeGreaterThan(0);
    expect(text, `${spot.seat} ${spot.situation}`).toBe(rawJustification(spot));
    visited += 1;
  }
  expect(visited).toBe(47);
}, 30_000);
