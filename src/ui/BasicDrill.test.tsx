// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it } from 'vitest';
import type { HandClass } from '../core/chart/hand-class';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES } from './routes';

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

function drill(hands?: readonly HandClass[], seed?: number): HTMLElement {
  return mount(<BasicDrill hands={hands} seed={seed} />);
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
const cards = (el: HTMLElement) => [
  ...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]'),
];
const codes = (el: HTMLElement) => cards(el).map((c) => c.dataset.card ?? '');
const names = (el: HTMLElement) => cards(el).map((c) => c.getAttribute('aria-label') ?? '');
const texts = (el: HTMLElement) => cards(el).map((c) => c.textContent);
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const suitOf = (code: string) => code.charAt(1);

it('a dealt card shows two hole cards with the class ranks and the suit rule', () => {
  let el = drill(['QJo'], 1);
  expect(headings(el)).toEqual(['Basic drill']);
  expect(cards(el)).toHaveLength(2);
  expect(codes(el).map((c) => c.charAt(0))).toEqual(['Q', 'J']);
  const [qText, jText] = texts(el);
  expect(qText).toMatch(/^Q[♠♥♦♣]$/);
  expect(jText).toMatch(/^J[♠♥♦♣]$/);
  const [qName, jName] = names(el);
  expect(qName).toMatch(/^Queen of (clubs|diamonds|hearts|spades)$/);
  expect(jName).toMatch(/^Jack of (clubs|diamonds|hearts|spades)$/);

  el = drill(['T9s'], 1);
  const [tText, nineText] = texts(el);
  expect(tText).toMatch(/^10[♠♥♦♣]$/);
  expect(nineText).toMatch(/^9[♠♥♦♣]$/);
  const [tName, nineName] = names(el);
  expect(tName).toMatch(/^Ten of /);
  expect(nineName).toMatch(/^Nine of /);

  for (let seed = 0; seed < 20; seed++) {
    el = drill(['AKs'], seed);
    const [a, k] = codes(el);
    expect(suitOf(a ?? ''), `AKs seed ${seed}`).toBe(suitOf(k ?? ''));
    for (const hand of ['AKo', '77']) {
      el = drill([hand], seed);
      const [x, y] = codes(el);
      expect(suitOf(x ?? ''), `${hand} seed ${seed}`).not.toBe(suitOf(y ?? ''));
    }
  }
});

it('the five tier answers are Premium, Strong, Playable, Speculative and Trash in order', () => {
  const el = drill(undefined, 7);
  const group = el.querySelector('[role="group"]');
  const labelId = group?.getAttribute('aria-labelledby') ?? '';
  expect(el.querySelector(`#${labelId}`)?.textContent).toBe('Which tier is this hand?');
  expect(buttons(el)).toHaveLength(5);
  expect(buttons(el).every((b) => group?.contains(b))).toBe(true);
  expect(buttons(el).map((b) => b.textContent)).toEqual([
    'Premium',
    'Strong',
    'Playable',
    'Speculative',
    'Trash',
  ]);
});

it('a Basic card shows no seat, seat group, table or prior action', () => {
  const banned =
    /\b(UTG|UTG\+1|MP|LJ|HJ|CO|BTN|SB|BB|Early|Middle|Late|Blinds?|seat\w*|table\w*|limp\w*|call\w*|rais\w*|fold\w*|check\w*)\b/i;
  for (let seed = 0; seed < 10; seed++) {
    const el = drill(undefined, seed);
    expect(el.textContent, `seed ${seed}`).not.toMatch(banned);
    // textContent glues sibling elements together with no word boundary, so match per text node.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const textNodes: string[] = [];
    while (walker.nextNode()) textNodes.push(walker.currentNode.textContent ?? '');
    expect(textNodes.join(' '), `seed ${seed}`).not.toMatch(banned);
    const images = [...el.querySelectorAll('[role="img"]')];
    expect(images).toHaveLength(2);
    expect(images).toEqual(cards(el));
    expect(el.querySelectorAll('img, canvas')).toHaveLength(0);
    expect(
      [...el.querySelectorAll('svg')].every((n) => n.closest('[data-card]') !== null),
      `seed ${seed}`,
    ).toBe(true);
  }
});

it('picking a tier grades it against the hand tier: AA picked Strong is Wrong and not Major', async () => {
  let el = drill(['AA']);
  await click(buttonByText(el, 'Strong'));
  expect(el.querySelector('[role="status"]')?.textContent).toBe('Wrong');
  expect(el.textContent).not.toContain('Major');
  expect(buttons(el).map((b) => b.textContent)).toEqual(['Continue']);

  el = drill(['AA']);
  await click(buttonByText(el, 'Premium'));
  expect(el.querySelector('[role="status"]')?.textContent).toBe('Correct');

  el = drill(['AA']);
  await click(buttonByText(el, 'Playable'));
  expect(el.querySelector('[role="status"]')?.textContent).toBe('Wrong — Major');
});

it('Home lists Basic drill, which opens a dealt card, and Back to Home returns', async () => {
  history.replaceState(null, '', '/');
  const el = mount(<App />);

  const nav = el.querySelector('nav[aria-label="Activities"]');
  const entries = [...(nav?.querySelectorAll('a') ?? [])];
  expect(entries.map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
    ['Learn', '#/learn'],
    ['Basic drill', '#/basic'],
    ['Advanced drill', '#/advanced'],
    ['Focus drill', '#/focus'],
    ['Chart', '#/chart'],
    ['Progress', '#/progress'],
    ['Settings', '#/settings'],
  ]);
  expect(ROUTES.map(({ id, path, order }) => ({ id, path, order }))).toEqual([
    { id: 'learn', path: '/learn', order: 1 },
    { id: 'basic', path: '/basic', order: 2 },
    { id: 'advanced', path: '/advanced', order: 3 },
    { id: 'focus', path: '/focus', order: 4 },
    { id: 'chart', path: '/chart', order: 5 },
    { id: 'progress', path: '/progress', order: 6 },
    { id: 'settings', path: '/settings', order: 7 },
  ]);

  await click(entries[1]);

  expect(location.hash).toBe('#/basic');
  expect(headings(el)).toEqual(['Basic drill']);
  expect(cards(el)).toHaveLength(2);
  expect(buttons(el)).toHaveLength(6);
  const back = linkByText(el, 'Back to Home');
  expect(back?.getAttribute('href')).toBe('#/');

  await click(back);

  expect(headings(el)).toEqual(['LimitFlash']);
  expect(linkByText(el, 'Basic drill')).toBeDefined();
  expect(cards(el)).toHaveLength(0);
});
