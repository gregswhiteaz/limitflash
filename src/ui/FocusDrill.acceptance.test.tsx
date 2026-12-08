// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { App } from './App';
import { ROUTES, routeTableErrors } from './routes';

// TASK-10.7 AC#1–AC#3: the Focus drill Home entry and its chooser.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(() => {
  cleanup();
  history.replaceState(null, '', '/');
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

async function settle(): Promise<void> {
  await act(() => new Promise<void>((resolve) => setTimeout(resolve, 0)));
}

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

const headings = (el: Element) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const linkByText = (el: Element, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const navEntries = (el: Element) =>
  [...el.querySelectorAll('nav[aria-label="Activities"] a')].map((a) => [
    a.textContent,
    a.getAttribute('href'),
  ]);
const radios = (el: Element, name: string) => [
  ...el.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`),
];
const checkedValues = (el: Element, name: string) =>
  radios(el, name)
    .filter((r) => r.checked)
    .map((r) => r.value);
const radioByLabel = (el: Element, text: string) =>
  [...el.querySelectorAll('label')]
    .find((l) => l.textContent === text)
    ?.querySelector('input[type="radio"]');

function openHome(): HTMLElement {
  history.replaceState(null, '', '/');
  return mount(<App />);
}

it('Home lists Focus drill after Advanced drill and before Chart, it opens the Focus drill chooser and Back to Home returns', async () => {
  expect(ROUTES.map(({ id, label, path, order }) => ({ id, label, path, order }))).toContainEqual({
    id: 'focus',
    label: 'Focus drill',
    path: '/focus',
    order: 4,
  });
  expect(routeTableErrors(ROUTES)).toEqual([]);

  const el = openHome();
  expect(navEntries(el)).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);

  await click(linkByText(el, 'Focus drill'));
  expect(location.hash).toBe('#/focus');
  expect(headings(el)).toEqual(['Focus drill']);

  const back = linkByText(el, 'Back to Home');
  expect(back?.getAttribute('href')).toBe('#/');
  await click(back);
  expect(location.hash).toBe('#/');
  expect(headings(el)).toEqual(['LimitFlash']);
});

it('the chooser offers seat groups Any to Blinds and levels Any unlocked level then 1 to 6', async () => {
  const el = openHome();
  await click(linkByText(el, 'Focus drill'));

  const fieldsets = [...el.querySelectorAll('fieldset')];
  expect(fieldsets).toHaveLength(2);
  const describe = (fs: Element) => ({
    legend: fs.querySelector('legend')?.textContent,
    labels: [...fs.querySelectorAll('label')].map((l) => l.textContent),
    values: [...fs.querySelectorAll<HTMLInputElement>('input[type="radio"]')].map((r) => r.value),
    names: [...fs.querySelectorAll<HTMLInputElement>('input[type="radio"]')].map((r) => r.name),
  });
  expect(fieldsets.map(describe)).toEqual([
    {
      legend: 'Seat group',
      labels: ['Any', 'Early', 'Middle', 'Late', 'Blinds'],
      values: ['any', 'early', 'middle', 'late', 'blinds'],
      names: Array<string>(5).fill('focus-group'),
    },
    {
      legend: 'Level',
      labels: [
        'Any unlocked level',
        'Level 1',
        'Level 2',
        'Level 3',
        'Level 4',
        'Level 5',
        'Level 6',
      ],
      values: ['any', '1', '2', '3', '4', '5', '6'],
      names: Array<string>(7).fill('focus-level'),
    },
  ]);

  const all = [...el.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  expect(all).toHaveLength(12);
  expect(all.filter((r) => r.disabled).map((r) => r.value)).toEqual(['2', '3', '4', '5', '6']);
  expect([...el.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Start']);
});

it('opening the chooser selects seat group Any and Any unlocked level every time', async () => {
  const el = openHome();
  await click(linkByText(el, 'Focus drill'));
  expect(checkedValues(el, 'focus-group')).toEqual(['any']);
  expect(checkedValues(el, 'focus-level')).toEqual(['any']);

  await click(radioByLabel(el, 'Late'));
  await click(radioByLabel(el, 'Level 1'));
  expect(checkedValues(el, 'focus-group')).toEqual(['late']);
  expect(checkedValues(el, 'focus-level')).toEqual(['1']);

  await click(linkByText(el, 'Back to Home'));
  expect(headings(el)).toEqual(['LimitFlash']);
  await click(linkByText(el, 'Focus drill'));
  expect(headings(el)).toEqual(['Focus drill']);
  expect(checkedValues(el, 'focus-group')).toEqual(['any']);
  expect(checkedValues(el, 'focus-level')).toEqual(['any']);
});
