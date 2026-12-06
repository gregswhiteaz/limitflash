// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { App } from './App';
import { ROUTES, homeEntries, type RouteEntry } from './routes';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const STUB_ROUTES: readonly RouteEntry[] = [
  { id: 'chart', label: 'Chart', path: '/chart', order: 5, Screen: () => <h1>Chart stub</h1> },
  {
    id: 'basic',
    label: 'Basic drill',
    path: '/basic',
    order: 2,
    Screen: () => <h1>Basic drill stub</h1>,
  },
];

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function render(routes?: readonly RouteEntry[], hash = ''): HTMLElement {
  history.replaceState(null, '', `/${hash}`);
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(routes ? <App routes={routes} /> : <App />));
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
const activities = (el: HTMLElement) => el.querySelector('nav[aria-label="Activities"]');
const entryLinks = (el: HTMLElement) => [...(activities(el)?.querySelectorAll('a') ?? [])];
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);

function expectHome(el: HTMLElement): void {
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(entryLinks(el).map((a) => a.textContent)).toEqual(['Basic drill', 'Chart']);
}

it('Home shows LimitFlash and one entry per registered activity in route order', () => {
  const el = render(STUB_ROUTES);

  expectHome(el);
  expect(entryLinks(el).map((a) => a.getAttribute('href'))).toEqual(['#/basic', '#/chart']);
  expect(el.textContent).not.toContain('stub');
});

it('Home lists exactly the activities in the app route table', () => {
  const el = render();

  expect(headings(el)).toEqual(['LimitFlash']);
  const links = [...el.querySelectorAll('a')];
  expect(links).toHaveLength(ROUTES.length);
  expect(links.map((a) => a.textContent)).toEqual(homeEntries(ROUTES).map((e) => e.label));
  expect(activities(el) !== null).toBe(ROUTES.length > 0);
});

it('picking Basic drill opens its screen and Back to Home returns to Home', async () => {
  const el = render(STUB_ROUTES);

  await click(linkByText(el, 'Basic drill'));

  expect(location.hash).toBe('#/basic');
  expect(headings(el)).toEqual(['Basic drill stub']);
  expect(activities(el)).toBeNull();
  const back = linkByText(el, 'Back to Home');
  expect(back?.getAttribute('href')).toBe('#/');

  await click(back);

  expect(location.hash).toBe('#/');
  expectHome(el);
  expect(el.textContent).not.toContain('Basic drill stub');
});

it('browser Back from a screen returns to Home', async () => {
  const el = render(STUB_ROUTES);
  await click(linkByText(el, 'Basic drill'));
  expect(headings(el)).toEqual(['Basic drill stub']);

  act(() => history.back());
  await settle();

  expectHome(el);
  expect(el.textContent).not.toContain('Basic drill stub');
});

it('opening the app at a registered screen URL shows that screen', () => {
  const el = render(STUB_ROUTES, '#/chart');

  expect(headings(el)).toEqual(['Chart stub']);
  expect(linkByText(el, 'Back to Home')).toBeDefined();
  expect(el.textContent).not.toContain('LimitFlash');
});

it('unknown or empty URLs show Home', () => {
  for (const hash of ['#/nope', '#/', '#/basic/']) {
    const el = render(STUB_ROUTES, hash);

    expect(location.hash, hash).toBe(hash);
    expectHome(el);
    expect(el.textContent, hash).not.toContain('stub');
    cleanup();
  }
});
