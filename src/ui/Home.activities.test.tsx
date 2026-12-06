// @vitest-environment happy-dom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import { App } from './App';
import type { RouteEntry } from './routes';
import { SEVEN_STUB_ROUTES } from './stub-routes';

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const LABELS = [
  'Learn',
  'Basic drill',
  'Advanced drill',
  'Focus drill',
  'Chart',
  'Progress',
  'Settings',
];
const IDS = ['learn', 'basic', 'advanced', 'focus', 'chart', 'progress', 'settings'];

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

afterEach(cleanup);

function render(routes: readonly RouteEntry[]): HTMLElement {
  history.replaceState(null, '', '/');
  const el = document.createElement('div');
  document.body.append(el);
  container = el;
  const r = createRoot(el);
  root = r;
  act(() => r.render(<App routes={routes} />));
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

it('Home lists exactly the registered activities in REQ-010.1 order for every subset of the seven', () => {
  for (let mask = 0; mask < 128; mask++) {
    const inSubset = (i: number) => (mask & (1 << i)) !== 0;
    const subset = SEVEN_STUB_ROUTES.filter((_, i) => inSubset(i)).reverse();
    const at = `bitmask ${mask}`;
    const el = render(subset);

    expect(headings(el), at).toEqual(['LimitFlash']);
    const links = entryLinks(el);
    expect(
      links.map((a) => a.textContent),
      at,
    ).toEqual(LABELS.filter((_, i) => inSubset(i)));
    expect(
      links.map((a) => a.getAttribute('href')),
      at,
    ).toEqual(IDS.filter((_, i) => inSubset(i)).map((id) => `#/${id}`));
    expect(el.querySelectorAll('a'), at).toHaveLength(subset.length);
    const text = el.textContent ?? '';
    for (const [i, label] of LABELS.entries()) {
      if (!inSubset(i)) {
        expect(text, `${at}: ${label}`).not.toContain(label);
      }
    }
    expect(text, at).not.toContain('stub screen');
    if (mask === 0) {
      expect(activities(el), at).toBeNull();
      expect(el.querySelectorAll('a'), at).toHaveLength(0);
    }
    cleanup();
  }
});

it('picking each of the seven Home entries opens its stub screen and Back to Home returns', async () => {
  const el = render(SEVEN_STUB_ROUTES);

  for (const [i, label] of LABELS.entries()) {
    await click(linkByText(el, label));

    expect(location.hash, label).toBe(`#/${IDS[i]}`);
    expect(headings(el), label).toEqual([`${label} stub screen`]);
    expect(activities(el), label).toBeNull();
    const back = linkByText(el, 'Back to Home');
    expect(back?.getAttribute('href'), label).toBe('#/');

    await click(back);

    expect(location.hash, label).toBe('#/');
    expect(headings(el), label).toEqual(['LimitFlash']);
    expect(
      entryLinks(el).map((a) => a.textContent),
      label,
    ).toEqual(LABELS);
    expect(el.textContent, label).not.toContain(`${label} stub screen`);
  }
});
