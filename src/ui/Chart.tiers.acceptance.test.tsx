// @vitest-environment happy-dom
import { readFileSync } from 'node:fs';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import type { SpotId } from '../core/chart/chart';
import { Chart } from './Chart';

// TASK-8.4 (REQ-029.5, REQ-004.8, REQ-046.2, REQ-046.3): the Chart screen's Tiers view and modified grid keys.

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

/** Text content without aria-hidden subtrees, spaces collapsed: what assistive tech reads. */
function spokenText(node: Node): string {
  const walk = (n: Node): string => {
    if (n instanceof Element && n.getAttribute('aria-hidden') === 'true') return '';
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? '';
    return [...n.childNodes].map(walk).join('');
  };
  return walk(node).replace(/\s+/g, ' ').trim();
}

const toggle = (el: HTMLElement) => {
  const found = [...el.querySelectorAll('button')].find((b) => b.textContent === 'Tiers');
  expect(found, 'Tiers toggle').toBeTruthy();
  return found as HTMLButtonElement;
};

function openTiers(el: HTMLElement): void {
  act(() => toggle(el).click());
}

const caption = (el: HTMLElement) => el.querySelector('table caption')?.textContent;
const bodyCells = (el: HTMLElement) => [...el.querySelectorAll<HTMLElement>('tbody td')];
const cellOf = (el: HTMLElement, hand: string) =>
  el.querySelector<HTMLElement>(`tbody td[data-hand="${hand}"]`);

const TIER_ORDER = ['premium', 'strong', 'playable', 'speculative', 'trash'];
const TIER_LABELS: Record<string, string> = {
  premium: 'Premium',
  strong: 'Strong',
  playable: 'Playable',
  speculative: 'Speculative',
  trash: 'Trash',
};

/** hand → tier from the golden table. */
const GOLDEN = new Map(
  readFileSync('src/core/tier/full-ring.tiers.tsv', 'utf8')
    .trim()
    .split('\n')
    .slice(1)
    .map((line) => line.split('\t') as [string, string]),
);

const css = readFileSync('src/ui/app.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');

/** The `background` of the single app.css rule whose selector list contains `selector`. */
function backgroundOf(selector: string): string | undefined {
  const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].filter(([, selectors]) =>
    (selectors ?? '')
      .split(',')
      .map((s) => s.trim())
      .includes(selector),
  );
  expect(rules, selector).toHaveLength(1);
  return /background:\s*([^;]+);/.exec(rules[0]?.[2] ?? '')?.[1]?.trim();
}

/** A custom property's value from any `:root` block. */
function token(name: string): string | undefined {
  const roots = [...css.matchAll(/:root\s*\{([^}]*)\}/g)].map((m) => m[1] ?? '').join('\n');
  return new RegExp(String.raw`${name}:\s*([^;]+);`).exec(roots)?.[1]?.trim().toLowerCase();
}

const CO_LIMPERS: SpotId = { seat: 'CO', situation: 'limpers' };

it('the Tiers view shows 169 cells coloured by tier, AA Premium, 22 Speculative, 72o Trash', () => {
  const el = mount(<Chart />);
  expect(toggle(el).getAttribute('aria-pressed')).toBe('false');

  openTiers(el);

  expect(toggle(el).getAttribute('aria-pressed')).toBe('true');
  expect(caption(el)).toBe('Tiers');
  expect(el.querySelectorAll('table')).toHaveLength(1);
  expect(bodyCells(el)).toHaveLength(169);
  expect(el.querySelectorAll('tbody tr')).toHaveLength(13);
  expect(cellOf(el, 'AA')?.getAttribute('data-tier')).toBe('premium');
  expect(cellOf(el, '22')?.getAttribute('data-tier')).toBe('speculative');
  expect(cellOf(el, '72o')?.getAttribute('data-tier')).toBe('trash');
  expect(el.querySelector('[role="grid"]')).toBeNull();
  expect(el.querySelector('.chart-details')).toBeNull();
  expect(el.querySelector('.chart-justification')).toBeNull();

  for (const tier of TIER_ORDER) {
    expect(backgroundOf(`.chart-grid td[data-tier='${tier}']`), tier).toBe(`var(--tier-${tier})`);
  }
  const tokens = TIER_ORDER.map((tier) => token(`--tier-${tier}`));
  expect(tokens).toEqual(['#6d28d9', '#1d4ed8', '#0f766e', '#f2c94c', '#dfe2e6']);
  expect(new Set(tokens).size).toBe(5);
});

it('the Tiers view counts 6 Premium, 14 Strong, 21 Playable, 32 Speculative and 96 Trash', () => {
  const el = mount(<Chart />);
  openTiers(el);

  const counts: Record<string, number> = {};
  for (const td of bodyCells(el)) {
    const hand = td.getAttribute('data-hand') ?? '';
    const tier = td.getAttribute('data-tier') ?? '';
    expect(tier, hand).toBe(GOLDEN.get(hand));
    counts[tier] = (counts[tier] ?? 0) + 1;
  }
  expect(counts).toEqual({ premium: 6, strong: 14, playable: 21, speculative: 32, trash: 96 });
  expect(GOLDEN.size).toBe(169);
});

it('the legend lists 1 Premium to 5 Trash with their colours and definitions', () => {
  const el = mount(<Chart />);
  openTiers(el);

  const items = [...el.querySelectorAll('.tier-legend li')];
  expect(items.map((li) => li.textContent)).toEqual([
    '1 Premium: re-raises even an early raise',
    '2 Strong: opens from under the gun',
    '3 Playable: opens from the middle seats',
    '4 Speculative: plays only from late seats or behind limpers',
    '5 Trash: folds outside the big blind',
  ]);
  expect(items.map((li) => li.querySelector('.tier-swatch')?.getAttribute('data-tier'))).toEqual(
    TIER_ORDER,
  );
  for (const tier of TIER_ORDER) {
    expect(backgroundOf(`.tier-swatch[data-tier='${tier}']`), tier).toBe(`var(--tier-${tier})`);
  }
});

it('each tier cell shows its number beside the hand and names its tier', () => {
  const el = mount(<Chart />);
  openTiers(el);

  const shown = (hand: string) => {
    const td = cellOf(el, hand);
    return [
      td?.querySelector('.chart-hand')?.textContent,
      td?.querySelector('.chart-tier')?.textContent,
    ];
  };
  expect(shown('AA')).toEqual(['AA', '1']);
  expect(shown('22')).toEqual(['22', '4']);
  expect(shown('72o')).toEqual(['72o', '5']);

  for (const td of bodyCells(el)) {
    const hand = td.getAttribute('data-hand') ?? '';
    const tier = GOLDEN.get(hand) ?? '';
    const number = td.querySelector('.chart-tier');
    expect(number?.getAttribute('aria-hidden'), hand).toBe('true');
    expect(number?.textContent, hand).toBe(String(TIER_ORDER.indexOf(tier) + 1));
    expect(spokenText(td), hand).toBe(`${hand} ${TIER_LABELS[tier]}`);
  }
  expect(spokenText(cellOf(el, '72o') as Node)).toBe('72o Trash');
});

it('picking a seat or situation replaces the Tiers view and Tiers reopens it', () => {
  const el = mount(<Chart />);
  openTiers(el);

  choose(el, 'Seat', 'CO');
  expect(el.querySelector('[role="grid"]')).toBeTruthy();
  expect(caption(el)).toBe('CO (Late) unopened');
  expect(el.querySelector('td[data-tier]')).toBeNull();
  expect(toggle(el).getAttribute('aria-pressed')).toBe('false');
  expect(el.querySelector('.chart-justification')).toBeTruthy();

  openTiers(el);
  expect(caption(el)).toBe('Tiers');
  choose(el, 'Situation', 'limpers');
  expect(caption(el)).toBe('CO (Late) limpers');
  expect(el.querySelector('td[data-tier]')).toBeNull();

  openTiers(el);
  expect(caption(el)).toBe('Tiers');
  openTiers(el);
  expect(el.querySelector('[role="grid"]')).toBeTruthy();
  expect(caption(el)).toBe('CO (Late) limpers');
  expect(toggle(el).getAttribute('aria-pressed')).toBe('false');
});

it('Alt, Cmd and Ctrl+Enter keys on a chart cell are not captured and neither move nor select', () => {
  const el = mount(<Chart />);
  pick(el, CO_LIMPERS);
  act(() => cellOf(el, 'AA')?.focus());

  const press = (key: string, init: KeyboardEventInit = {}) => {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init });
    act(() => {
      document.activeElement?.dispatchEvent(event);
    });
    return event;
  };
  const panelText = () => el.querySelector('.chart-details')?.textContent;

  expect(press('ArrowRight').defaultPrevented).toBe(true);
  const aks = cellOf(el, 'AKs');
  expect(document.activeElement).toBe(aks);

  const modified: [string, KeyboardEventInit][] = [
    ['ArrowLeft', { altKey: true }],
    ['ArrowRight', { metaKey: true }],
    ['Enter', { ctrlKey: true }],
    [' ', { ctrlKey: true }],
    ['ArrowDown', { ctrlKey: true }],
  ];
  for (const [key, init] of modified) {
    const label = `${JSON.stringify(init)} ${key}`;
    expect(press(key, init).defaultPrevented, label).toBe(false);
    expect(document.activeElement, label).toBe(aks);
    expect(
      [...el.querySelectorAll('tbody td[tabindex="0"]')].map((td) => td.getAttribute('data-hand')),
      label,
    ).toEqual(['AKs']);
    expect(el.querySelector('td[aria-selected="true"]'), label).toBeNull();
    expect(panelText(), label).toBe('Tap a cell to see its details.');
  }

  expect(press('End', { ctrlKey: true }).defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(cellOf(el, '22'));
});
