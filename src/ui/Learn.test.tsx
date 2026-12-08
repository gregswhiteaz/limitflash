// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { paragraphText, type Lesson, type LessonPage } from '../core/lesson/lesson';
import { LESSONS } from '../core/lesson/lessons';
import { App } from './App';
import { Learn } from './Learn';
import { ROUTES, routeTableErrors } from './routes';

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
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const lessonButtons = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Lessons"] button')].map((b) => b.textContent);
const homeEntries = (el: HTMLElement) =>
  [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => [
    a.textContent,
    a.getAttribute('href'),
  ]);
const position = (el: HTMLElement) => el.querySelector('.lesson-position')?.textContent;
const shownParagraphs = (el: HTMLElement) =>
  [...el.querySelectorAll('.lesson-page p')].map((p) => p.textContent);
const expectedParagraphs = (page: LessonPage | undefined) => (page ?? []).map(paragraphText);

it('Home lists Learn first, before Basic drill, and Learn opens the Learn screen and returns to Home', async () => {
  history.replaceState(null, '', '/');
  const el = mount(<App />);

  expect(homeEntries(el)).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);
  expect(routeTableErrors(ROUTES)).toEqual([]);

  await click(linkByText(el, 'Learn'));

  expect(location.hash).toBe('#/learn');
  expect(headings(el)).toEqual(['Learn']);
  expect(buttonByText(el, '1 Hand tiers')).toBeDefined();
  const back = linkByText(el, 'Back to Home');
  expect(back?.getAttribute('href')).toBe('#/');

  await click(back);

  expect(location.hash).toBe('#/');
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(homeEntries(el)).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);
});

it('picking 1 Hand tiers shows page 1 with its position and Next and Previous move between pages', async () => {
  const lesson = LESSONS[0];
  expect(lesson).toBeDefined();
  const pages = lesson?.pages ?? [];
  const n = pages.length;
  const el = mount(<Learn />);

  expect(lessonButtons(el)).toEqual([
    '1 Hand tiers',
    '2 Position and seat groups',
    '3 Folded to you',
    '4 Behind limpers',
    '5 Facing a raise',
    '6 Re-raises',
    '7 Playing the blinds',
  ]);
  await click(buttonByText(el, '1 Hand tiers'));

  expect(headings(el)).toEqual(['Hand tiers']);
  expect(position(el)).toBe(`1 / ${n}`);
  expect(shownParagraphs(el)).toEqual(expectedParagraphs(pages[0]));
  expect(buttonByText(el, 'Next')).toBeDefined();
  expect(buttonByText(el, 'Previous')).toBeUndefined();

  for (let k = 1; k < n; k++) {
    await click(buttonByText(el, 'Next'));
    expect(position(el)).toBe(`${k + 1} / ${n}`);
    expect(shownParagraphs(el)).toEqual(expectedParagraphs(pages[k]));
    expect(buttonByText(el, 'Previous')).toBeDefined();
  }
  expect(buttonByText(el, 'Next')).toBeUndefined();

  await click(buttonByText(el, 'Previous'));
  expect(position(el)).toBe(`${n - 1} / ${n}`);
  expect(shownParagraphs(el)).toEqual(expectedParagraphs(pages[n - 2]));

  await click(buttonByText(el, 'All lessons'));
  expect(headings(el)).toEqual(['Learn']);
  expect(lessonButtons(el)).toEqual([
    '1 Hand tiers',
    '2 Position and seat groups',
    '3 Folded to you',
    '4 Behind limpers',
    '5 Facing a raise',
    '6 Re-raises',
    '7 Playing the blinds',
  ]);

  await click(buttonByText(el, '1 Hand tiers'));
  expect(position(el)).toBe(`1 / ${n}`);
  expect(buttonByText(el, 'Previous')).toBeUndefined();
});

it('the Learn screen lists the lessons in the data in lesson-number order', () => {
  const page: LessonPage = [['word '.repeat(117), { kind: 'tier', hand: 'AA', tier: 'premium' }]];
  const lesson1: Lesson = {
    id: 'lesson-1',
    number: 1,
    title: 'Hand tiers',
    pages: [page, page, page],
  };
  const lesson3: Lesson = {
    id: 'lesson-3',
    number: 3,
    title: 'Folded to you',
    pages: [page, page, page],
  };
  const el = mount(<Learn lessons={[lesson3, lesson1]} />);
  expect(lessonButtons(el)).toEqual(['1 Hand tiers', '3 Folded to you']);
});

it('reading lesson 1 page by page shows all five tier definitions word for word', async () => {
  const el = mount(<Learn />);
  await click(buttonByText(el, '1 Hand tiers'));
  const seen = [shownParagraphs(el).join('\n')];
  while (buttonByText(el, 'Next')) {
    await click(buttonByText(el, 'Next'));
    seen.push(shownParagraphs(el).join('\n'));
  }
  const text = seen.join('\n');
  for (const definition of [
    'Premium: re-raises even an early raise',
    'Strong: opens from under the gun',
    'Playable: opens from the middle seats',
    'Speculative: plays only from late seats or behind limpers',
    'Trash: folds outside the big blind',
  ]) {
    expect(text).toContain(definition);
  }
});
