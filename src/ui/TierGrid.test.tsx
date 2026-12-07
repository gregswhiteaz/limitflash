// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { TierGrid } from './TierGrid';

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

function spokenText(node: Node): string {
  const walk = (n: Node): string => {
    if (n instanceof Element && n.getAttribute('aria-hidden') === 'true') return '';
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? '';
    return [...n.childNodes].map(walk).join('');
  };
  return walk(node).replace(/\s+/g, ' ').trim();
}

it('TierGrid is inert and outlines only the highlighted hand', () => {
  const el = mount(<TierGrid highlight="AKo" />);
  expect(el.querySelectorAll('tbody td')).toHaveLength(169);
  expect(el.querySelector('[tabindex]')).toBeNull();
  expect(el.querySelector('[role]')).toBeNull();
  expect(el.querySelector('[aria-selected]')).toBeNull();

  const before = el.innerHTML;
  act(() => el.querySelector<HTMLElement>('td[data-hand="72o"]')?.click());
  expect(el.innerHTML).toBe(before);

  const highlighted = [...el.querySelectorAll('td[data-highlight]')];
  expect(highlighted.map((td) => td.getAttribute('data-hand'))).toEqual(['AKo']);
  expect(spokenText(highlighted[0] as Node)).toBe('AKo Premium, your hand');
  expect(spokenText(el.querySelector('td[data-hand="AA"]') as Node)).toBe('AA Premium');

  const plain = mount(<TierGrid />);
  expect(plain.querySelectorAll('tbody td')).toHaveLength(169);
  expect(plain.querySelector('td[data-highlight]')).toBeNull();
});

it('compact adds only the compact class', () => {
  const plain = mount(<TierGrid />);
  expect(plain.querySelector('table')?.className).toBe('chart-grid chart-grid-tiers');
  const plainCells = new Map(
    [...plain.querySelectorAll('tbody td')].map((td) => [
      td.getAttribute('data-hand'),
      td.outerHTML,
    ]),
  );

  const el = mount(<TierGrid highlight="22" compact />);
  expect(el.querySelector('table')?.className).toBe(
    'chart-grid chart-grid-tiers chart-grid-tiers-compact',
  );
  const highlighted = [...el.querySelectorAll('td[data-highlight]')];
  expect(highlighted.map((td) => td.getAttribute('data-hand'))).toEqual(['22']);
  expect(spokenText(highlighted[0] as Node)).toBe('22 Speculative, your hand');

  const cells = [...el.querySelectorAll('tbody td')];
  expect(cells).toHaveLength(169);
  for (const td of cells) {
    const hand = td.getAttribute('data-hand');
    if (hand === '22') continue;
    expect(td.outerHTML, hand ?? '').toBe(plainCells.get(hand));
  }
});
