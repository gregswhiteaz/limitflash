// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMemoryProgressStore } from '../storage/memory-store';
import { BasicDrill } from './BasicDrill';
import { TAP_GUARD_MS } from './Feedback';
import { Learn } from './Learn';

// TASK-6.12: the second click of a double-click on Start practice never answers lesson card 1.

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
  vi.restoreAllMocks();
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

/** A click with the given detail: 0 as a keyboard activation fires, >= 1 for a real pointer tap. */
function press(el: Element | undefined, detail: number): void {
  expect(el).toBeTruthy();
  act(() => {
    (el as Element).dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, detail }),
    );
  });
}

const byText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const tierTexts = (el: HTMLElement) =>
  [...el.querySelectorAll('.tier-answers button')].map((b) => b.textContent);
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

/** Opens lesson 1 on its last page; returns the container and the store spy. */
function openLastPage() {
  const store = createMemoryProgressStore();
  const addAnswer = vi.spyOn(store, 'addAnswer');
  const el = mount(<Learn store={store} seed={1} />);
  press(el.querySelector('.lesson-list button') ?? undefined, 0);
  while (byText(el, 'Next')) press(byText(el, 'Next'), 0);
  expect(byText(el, 'Start practice')).toBeTruthy();
  return { el, addAnswer };
}

it('a pointer click on Start practice guards card 1', () => {
  const { el, addAnswer } = openLastPage();
  press(byText(el, 'Start practice'), 1);
  expect(el.querySelector('.lesson-position')?.textContent).toBe('1 / 5');
  for (const b of el.querySelectorAll('.tier-answers button')) press(b, 2);

  expect(status(el)).toBeNull();
  expect(tierTexts(el)).toEqual(TIER_TEXTS);
  expect(addAnswer).not.toHaveBeenCalled();
});

it('a tap after 500 ms answers card 1 exactly once', async () => {
  expect(TAP_GUARD_MS).toBe(500);
  const { el, addAnswer } = openLastPage();
  press(byText(el, 'Start practice'), 1);

  act(() => {
    vi.advanceTimersByTime(TAP_GUARD_MS - 1);
  });
  press(byText(el, 'Premium'), 1);
  expect(status(el)).toBeNull();

  act(() => {
    vi.advanceTimersByTime(1);
  });
  press(byText(el, 'Premium'), 1);
  expect(status(el)).toBeTruthy();
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
  expect(addAnswer).toHaveBeenCalledTimes(1);
});

it('keyboard answers card 1 at once', () => {
  const first = openLastPage();
  press(byText(first.el, 'Start practice'), 1);
  press(byText(first.el, 'Premium'), 0);
  expect(status(first.el)).toBeTruthy();

  const second = openLastPage();
  press(byText(second.el, 'Start practice'), 0);
  press(byText(second.el, 'Premium'), 1);
  expect(status(second.el)).toBeTruthy();
});

it('the Basic drill first card stays unguarded', () => {
  const el = mount(<BasicDrill seed={1} />);
  press(byText(el, 'Premium'), 1);
  expect(status(el)).toBeTruthy();
});
