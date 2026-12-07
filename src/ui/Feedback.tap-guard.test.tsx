// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Feedback, TAP_GUARD_MS } from './Feedback';

// TASK-6.10: pointer taps in the first TAP_GUARD_MS after the feedback appears are ignored.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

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

const LINES = [
  { label: 'Your answer', value: 'Raise' },
  { label: 'Chart answer', value: 'Call' },
];

function feedback(onContinue: () => void, layout?: 'stacked' | 'row'): HTMLElement {
  return mount(
    <Feedback
      grade={{ grade: 'correct', major: false }}
      lines={LINES}
      onContinue={onContinue}
      layout={layout}
    />,
  );
}

const section = (el: HTMLElement) => el.querySelector('section');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const continueButton = (el: HTMLElement) => el.querySelector('button');

/** A real pointer tap: a click with detail >= 1. */
function tap(el: Element | null | undefined, detail = 1): void {
  expect(el).toBeTruthy();
  act(() => {
    (el as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    );
  });
}

function key(target: EventTarget, k: string, repeat = false): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, repeat });
  act(() => {
    target.dispatchEvent(event);
  });
  return event;
}

function advance(ms: number): void {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

it('Feedback ignores pointer taps for 500 ms after it appears and then a tap continues once', () => {
  expect(TAP_GUARD_MS).toBe(500);
  for (const layout of ['stacked', 'row'] as const) {
    const spy = vi.fn();
    const el = feedback(spy, layout);
    const targets = [section(el), status(el), continueButton(el)];

    for (const target of targets) for (const detail of [1, 2]) tap(target, detail);
    expect(spy, layout).toHaveBeenCalledTimes(0);
    expect(section(el)?.hasAttribute('data-tap-guard'), layout).toBe(true);

    advance(TAP_GUARD_MS - 1);
    for (const target of targets) for (const detail of [1, 2]) tap(target, detail);
    expect(spy, layout).toHaveBeenCalledTimes(0);
    expect(section(el)?.hasAttribute('data-tap-guard'), layout).toBe(true);

    advance(1);
    tap(continueButton(el));
    expect(spy, layout).toHaveBeenCalledTimes(1);
    expect(section(el)?.hasAttribute('data-tap-guard'), layout).toBe(false);
  }
});

it('after the window Continue click, tap, Enter or Space each continue exactly once', () => {
  const actions: [string, (el: HTMLElement) => void][] = [
    ['click', (el) => tap(continueButton(el))],
    ['tap', (el) => tap(section(el))],
    ['Enter', () => key(document.body, 'Enter')],
    ['Space', () => key(document.body, ' ')],
    ['keyboard activation', (el) => act(() => continueButton(el)?.click())],
  ];
  for (const [name, run] of actions) {
    const spy = vi.fn();
    const el = feedback(spy);
    advance(TAP_GUARD_MS);
    run(el);
    expect(spy, name).toHaveBeenCalledTimes(1);
  }

  const spy = vi.fn();
  feedback(spy);
  advance(TAP_GUARD_MS);
  const event = key(document.body, 'Enter', true);
  expect(spy).toHaveBeenCalledTimes(0);
  expect(event.defaultPrevented).toBe(true);
});

it('Enter, Space and keyboard activation of Continue continue at once during the window', () => {
  const actions: [string, (el: HTMLElement) => void][] = [
    ['Enter', () => key(document.body, 'Enter')],
    ['Space', () => key(document.body, ' ')],
    ['keyboard activation', (el) => act(() => continueButton(el)?.click())],
  ];
  for (const [name, run] of actions) {
    const spy = vi.fn();
    const el = feedback(spy);
    expect(section(el)?.hasAttribute('data-tap-guard'), name).toBe(true);
    expect(document.activeElement, name).toBe(continueButton(el));
    run(el);
    expect(spy, name).toHaveBeenCalledTimes(1);
  }
});

it('a new feedback starts its own guard and unmount clears the timer', () => {
  const first = vi.fn();
  feedback(first);
  advance(TAP_GUARD_MS);
  cleanup();

  const second = vi.fn();
  const el = feedback(second);
  expect(section(el)?.hasAttribute('data-tap-guard')).toBe(true);
  tap(section(el));
  expect(second).toHaveBeenCalledTimes(0);

  cleanup();
  const third = vi.fn();
  feedback(third);
  advance(100);
  expect(vi.getTimerCount()).toBe(1);
  cleanup();
  expect(vi.getTimerCount()).toBe(0);
});
