// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { LESSONS } from '../core/lesson/lessons';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { Learn } from './Learn';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LESSON_1 = LESSONS[0] as (typeof LESSONS)[number];
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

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

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;

/** Opens `title` from the lesson list and clicks Next until the last page, checking Start practice is absent
 *  before it. */
async function toLastPage(el: HTMLElement, title: string): Promise<void> {
  await click(buttonByText(el, title));
  while (buttonByText(el, 'Next')) {
    expect(buttonByText(el, 'Start practice')).toBeUndefined();
    await click(buttonByText(el, 'Next'));
  }
}

it("continuing from lesson 1's last page shows a Basic practice card with the five tier answers and 1 / 5", async () => {
  const el = mount(<Learn store={createMemoryProgressStore()} />);
  await toLastPage(el, '1 Hand tiers');
  expect(position(el)).toBe(`${LESSON_1.pages.length} / ${LESSON_1.pages.length}`);
  expect(buttonByText(el, 'Next')).toBeUndefined();

  await click(buttonByText(el, 'Start practice'));
  expect(headings(el)).toEqual(['Hand tiers practice']);
  expect(position(el)).toBe('1 / 5');
  expect(el.querySelectorAll('ul[aria-label="Hole cards"] > li')).toHaveLength(2);
  const group = el.querySelector('[role="group"]');
  expect(group?.querySelector(`#${group.getAttribute('aria-labelledby') ?? ''}`)?.textContent).toBe(
    'Which tier is this hand?',
  );
  expect([...(group?.querySelectorAll('button') ?? [])].map((b) => b.textContent)).toEqual(
    TIER_TEXTS,
  );
  expect(el.querySelector('section[aria-label="Feedback"]')).toBeNull();

  const lesson4 = { ...LESSON_1, id: 'lesson-4', number: 4, title: 'Behind limpers' };
  const other = mount(<Learn lessons={[lesson4]} store={createMemoryProgressStore()} />);
  await toLastPage(other, '4 Behind limpers');
  expect(buttonByText(other, 'All lessons')).toBeDefined();
  expect(buttonByText(other, 'Start practice')).toBeUndefined();
});

async function answerAllTrash(el: HTMLElement): Promise<void> {
  for (let i = 1; i <= 5; i++) {
    expect(position(el)).toBe(`${i} / 5`);
    await click(buttonByText(el, 'Trash'));
    await click(buttonByText(el, 'Continue'));
  }
}

it('after the 5th practice card the learner is back on the lesson list', async () => {
  const store: ProgressStore = createMemoryProgressStore();
  const el = mount(<Learn store={store} />);
  await toLastPage(el, '1 Hand tiers');
  await click(buttonByText(el, 'Start practice'));
  await answerAllTrash(el);

  expect(headings(el)).toEqual(['Learn']);
  expect(buttonByText(el, '1 Hand tiers')).toBeDefined();
  await vi.waitFor(async () => expect(await store.readAnswers()).toHaveLength(5));
  const records = await store.readAnswers();
  expect(records.every((r) => r.lessonId === 'lesson-1')).toBe(true);

  await click(buttonByText(el, '1 Hand tiers'));
  expect(position(el)).toBe(`1 / ${LESSON_1.pages.length}`);
  while (buttonByText(el, 'Next')) await click(buttonByText(el, 'Next'));
  await click(buttonByText(el, 'Start practice'));
  expect(position(el)).toBe('1 / 5');
});
