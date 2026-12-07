// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { priorActionFor, type DealtAdvancedCard } from '../core/deal/advanced-card';
import { createRandom } from '../core/random/random';
import { ACTION_FIXTURES } from './advanced-fixtures';
import { AdvancedDrill } from './AdvancedDrill';
import { Chart } from './Chart';

// TASK-6.4 (REQ-021.4, REQ-046.2): the spot's chart grid, hand highlighted, under an Advanced answer's feedback.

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

function choose(el: HTMLElement, label: string, value: string): void {
  const select = [...el.querySelectorAll('label')]
    .find((l) => l.textContent.startsWith(label))
    ?.querySelector('select');
  expect(select, label).toBeTruthy();
  act(() => {
    (select as HTMLSelectElement).value = value;
    select?.dispatchEvent(new Event('change', { bubbles: true }));
  });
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

function makeDealt(
  spot: SpotId,
  hand: string,
  cards: DealtAdvancedCard['cards'],
): DealtAdvancedCard {
  return { spot, hand, cards, prior: priorActionFor(spot, createRandom(1)) };
}

const HJ_AKS = makeDealt({ seat: 'HJ', situation: 'raise' }, 'AKs', [
  makeCard(12, 3),
  makeCard(11, 3),
]);
const BB_72O = makeDealt({ seat: 'BB', situation: 'limpers' }, '72o', [
  makeCard(5, 3),
  makeCard(0, 2),
]);

const answerButton = (el: HTMLElement, name: string) =>
  [...el.querySelectorAll('[role="group"][aria-label="Your action"] button')].find(
    (b) => b.textContent === name,
  );
const feedback = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const grid = (el: HTMLElement) => el.querySelector<HTMLTableElement>('table.chart-grid');
const highlighted = (el: HTMLElement) => [
  ...el.querySelectorAll('tbody td[data-highlight="true"]'),
];
const holeCards = (el: HTMLElement) => el.querySelector('ul[aria-label="Hole cards"]');
const actionLine = (el: HTMLElement) => el.querySelector('[data-part="action-line"]');

it('an answered HJ raise AKs card shows the HJ raise grid with 169 cells and only AKs highlighted', () => {
  const el = mount(<AdvancedDrill seed={3} card={HJ_AKS} />);
  expect(el.querySelector('table')).toBeNull();
  click(answerButton(el, 'Raise'));
  expect(el.querySelectorAll('table.chart-grid')).toHaveLength(1);
  const table = grid(el);
  expect(feedback(el)?.nextElementSibling).toBe(table);
  expect(table?.querySelector('caption')?.textContent).toBe('HJ (Middle) raise');
  expect(table?.querySelectorAll('tbody td')).toHaveLength(169);
  const marked = highlighted(el);
  expect(marked).toHaveLength(1);
  expect(marked[0]?.getAttribute('data-hand')).toBe('AKs');
});

it('an answered BB limpers 72o card shows the BB limpers grid with 72o showing K and highlighted', () => {
  const el = mount(<AdvancedDrill seed={3} card={BB_72O} />);
  click(answerButton(el, 'Raise'));
  expect(grid(el)?.querySelector('caption')?.textContent).toBe('BB (Blinds) limpers');
  const td = el.querySelector('tbody td[data-hand="72o"]');
  expect(td?.querySelector('.chart-letter')?.textContent).toBe('K');
  expect(td?.getAttribute('data-action')).toBe('check');
  expect(td?.getAttribute('data-highlight')).toBe('true');
  expect(highlighted(el)).toEqual([td]);
});

it("the CO limpers feedback grid shows each cell's letter and borderline mark as the chart viewer does", () => {
  const drill = mount(<AdvancedDrill seed={3} card={ACTION_FIXTURES['CO limpers']} />);
  click(answerButton(drill, 'Fold'));
  const feedbackCells = [...drill.querySelectorAll<HTMLElement>('table.chart-grid tbody td')];
  const read = (td: Element | null | undefined) => ({
    letter: td?.querySelector('.chart-letter')?.textContent,
    action: td?.getAttribute('data-action'),
    borderline: td?.getAttribute('data-borderline'),
  });
  const fromFeedback = new Map(feedbackCells.map((td) => [td.getAttribute('data-hand'), read(td)]));

  const viewer = mount(<Chart />);
  choose(viewer, 'Seat', 'CO');
  choose(viewer, 'Situation', 'limpers');
  expect(viewer.querySelector('table caption')?.textContent).toBe('CO (Late) limpers');
  const viewerCells = [...viewer.querySelectorAll('tbody td')];
  expect(viewerCells).toHaveLength(169);
  expect(fromFeedback.size).toBe(169);
  for (const td of viewerCells) {
    const hand = td.getAttribute('data-hand');
    expect(fromFeedback.get(hand), hand ?? '').toEqual(read(td));
    expect(read(td).letter, hand ?? '').toMatch(/^[RCFK]\*?$/);
  }
  expect(fromFeedback.get('K9s')).toEqual({ letter: 'F*', action: 'fold', borderline: 'true' });
  expect(fromFeedback.get('ATo')?.letter).toBe('R*');
}, 30_000);

it('the highlighted cell is named your hand and outlined', () => {
  const el = mount(<AdvancedDrill seed={3} card={HJ_AKS} />);
  click(answerButton(el, 'Raise'));
  const cells = [...el.querySelectorAll('tbody td')];
  for (const td of cells) {
    const hand = td.getAttribute('data-hand');
    if (hand === 'AKs') expect(spokenText(td)).toBe('AKs Raise, your hand');
    else expect(spokenText(td), hand ?? '').not.toContain('your hand');
  }
  expect(spokenText(feedback(el) as Node)).not.toContain('your hand');

  const css = readFileSync('src/ui/app.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, selectors]) =>
    (selectors ?? '').split(',').some((s) => s.trim() === '.chart-grid td[data-highlight]'),
  );
  expect(rules).toHaveLength(1);
  const body = rules[0]?.[2] ?? '';
  expect(body).toMatch(/(^|;|\s)outline:\s*3px solid var\(--ink-dark\)\s*;/);
  // TASK-2.15 re-pin: the outline colour is the :root --ink-dark token.
  expect(/:root\s*\{([^}]*)\}/.exec(css)?.[1]).toMatch(/--ink-dark:\s*#14171c\s*;/);
  expect(body).toMatch(/outline-offset:\s*-3px\s*;/);
});

it('answering hides the hole cards and action line until Continue', () => {
  const el = mount(<AdvancedDrill seed={3} card={HJ_AKS} />);
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(false);
  expect(actionLine(el)?.hasAttribute('hidden')).toBe(false);
  const line = actionLine(el)?.textContent;

  click(answerButton(el, 'Raise'));
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(true);
  expect(actionLine(el)?.hasAttribute('hidden')).toBe(true);
  expect(holeCards(el)?.querySelectorAll('[data-card]')).toHaveLength(2);
  expect(actionLine(el)?.textContent).toBe(line);
  expect(el.querySelector('[role="group"][aria-label="Your action"]')?.hasAttribute('hidden')).toBe(
    false,
  );
  expect(answerButton(el, 'Raise')?.getAttribute('aria-pressed')).toBe('true');

  click(el.querySelector('.feedback-continue'));
  expect(holeCards(el)?.hasAttribute('hidden')).toBe(false);
  expect(actionLine(el)?.hasAttribute('hidden')).toBe(false);
  expect(el.querySelector('table')).toBeNull();
});
