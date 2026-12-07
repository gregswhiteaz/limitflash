// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import type { SpotId } from '../core/chart/chart';
import type { HandClass } from '../core/chart/hand-class';
import { ChartGrid } from './ChartGrid';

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

const CO_LIMPERS: SpotId = { seat: 'CO', situation: 'limpers' };

it('highlight and compact change only the named cell and the table class', () => {
  const plain = mount(<ChartGrid spot={CO_LIMPERS} />);
  expect(plain.querySelector('table')?.className).toBe('chart-grid');
  expect(plain.querySelectorAll('td[data-highlight]')).toHaveLength(0);
  const plainCells = [...plain.querySelectorAll('tbody td')];
  expect(plainCells).toHaveLength(169);
  const plainTexts = new Map(
    plainCells.map((td) => [td.getAttribute('data-hand'), spokenText(td)]),
  );
  for (const text of plainTexts.values()) expect(text).not.toContain('your hand');

  const marked = mount(<ChartGrid spot={CO_LIMPERS} highlight="K9s" compact />);
  expect(marked.querySelector('table')?.className).toBe('chart-grid chart-grid-compact');
  const highlighted = [...marked.querySelectorAll('td[data-highlight="true"]')];
  expect(highlighted.map((td) => td.getAttribute('data-hand'))).toEqual(['K9s']);
  for (const td of marked.querySelectorAll('tbody td')) {
    const hand = td.getAttribute('data-hand');
    const expected = hand === 'K9s' ? 'K9s Fold (Call also OK), your hand' : plainTexts.get(hand);
    expect(spokenText(td), hand ?? '').toBe(expected);
  }

  const pair = mount(<ChartGrid spot={CO_LIMPERS} highlight="22" />);
  expect(pair.querySelector('table')?.className).toBe('chart-grid');
  expect(spokenText(pair.querySelector('td[data-hand="22"]') as Node)).toBe('22 Call, your hand');
  expect(pair.querySelectorAll('td[data-highlight]')).toHaveLength(1);
}, 30_000);

it('compact grid stays inert and the selectable grid moves focus by the grid keys', () => {
  const compact = mount(<ChartGrid spot={CO_LIMPERS} highlight="K9s" compact />);
  expect(compact.querySelectorAll('[tabindex], [role], [aria-selected]')).toHaveLength(0);
  const before = compact.innerHTML;
  expect(() =>
    act(() => compact.querySelector<HTMLElement>('td[data-hand="22"]')?.click()),
  ).not.toThrow();
  expect(compact.innerHTML).toBe(before);

  const onSelect = vi.fn<(hand: HandClass) => void>();
  const el = mount(<ChartGrid spot={CO_LIMPERS} onSelect={onSelect} />);
  expect(el.querySelector('table')?.getAttribute('role')).toBe('grid');
  const cell = (hand: string) => el.querySelector<HTMLElement>(`tbody td[data-hand="${hand}"]`);
  const stops = () =>
    [...el.querySelectorAll('tbody td[tabindex="0"]')].map((td) => td.getAttribute('data-hand'));
  expect(stops()).toEqual(['AA']);

  const keyTo = (from: string, key: string, ctrlKey = false) => {
    act(() => cell(from)?.focus());
    act(() => {
      cell(from)?.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey, bubbles: true }));
    });
    const now = document.activeElement?.getAttribute('data-hand');
    expect(stops(), `${from} ${key}`).toEqual([now]);
    return now;
  };
  expect(keyTo('AA', 'ArrowUp')).toBe('AA');
  expect(keyTo('AA', 'ArrowLeft')).toBe('AA');
  expect(keyTo('A2s', 'ArrowRight')).toBe('A2s');
  expect(keyTo('22', 'ArrowDown')).toBe('22');
  expect(keyTo('AA', 'ArrowRight')).toBe('AKs');
  expect(keyTo('AA', 'ArrowDown')).toBe('AKo');
  expect(keyTo('AKo', 'ArrowUp')).toBe('AA');
  expect(keyTo('AKs', 'ArrowLeft')).toBe('AA');
  expect(keyTo('K9s', 'Home')).toBe('AKo');
  expect(keyTo('K9s', 'End')).toBe('K2s');
  expect(keyTo('K9s', 'Home', true)).toBe('AA');
  expect(keyTo('K9s', 'End', true)).toBe('22');
  expect(keyTo('K9s', 'a')).toBe('K9s');
  expect(onSelect).not.toHaveBeenCalled();

  act(() => cell('K9s')?.click());
  expect(onSelect).toHaveBeenCalledWith('K9s');
  expect(stops()).toEqual(['K9s']);
});
