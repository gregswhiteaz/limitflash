// @vitest-environment happy-dom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import type { HandClass } from '../core/chart/hand-class';
import { dealRandomBasicCard } from '../core/deal/basic-deal';
import { createRandom } from '../core/random/random';
import { BasicDrill } from './BasicDrill';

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

function key(target: Element | null, k: string, type = 'keydown', repeat = false): KeyboardEvent {
  expect(target).toBeTruthy();
  const event = new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true, repeat });
  act(() => {
    (target as Element).dispatchEvent(event);
  });
  return event;
}

const SEED = 1;
const TIER_TEXTS = ['Premium', 'Strong', 'Playable', 'Speculative', 'Trash'];

/** The codes of the first `count` deals from a twin stream of `seed` (default hands). */
function twinDeals(seed: number, count: number): string[][] {
  const twin = createRandom(seed);
  const codes: string[][] = [];
  for (let i = 0; i < count; i++) {
    const { cards } = dealRandomBasicCard(twin);
    codes.push(cards.map(formatCard));
  }
  return codes;
}

const section = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');
const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const group = (el: HTMLElement) => el.querySelector('[role="group"]');
const buttons = (el: HTMLElement) => [...el.querySelectorAll('button')];
const buttonTexts = (el: HTMLElement) => buttons(el).map((b) => b.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  buttons(el).find((b) => b.textContent === text);
const codes = (el: HTMLElement) =>
  [...el.querySelectorAll<HTMLElement>('ul[aria-label="Hole cards"] [data-card]')].map(
    (c) => c.dataset.card ?? '',
  );
const lines = (el: HTMLElement) =>
  [...(section(el)?.querySelectorAll('dl > div') ?? [])].map((row) => [
    row.querySelector('dt')?.textContent,
    row.querySelector('dd')?.textContent,
  ]);
function joinedText(el: HTMLElement): string {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const textNodes: string[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode.textContent ?? '');
  return textNodes.join(' ');
}

function expectAnswers(el: HTMLElement): void {
  expect(buttonTexts(el)).toEqual(TIER_TEXTS);
  expect(buttons(el).every((b) => group(el)?.contains(b))).toBe(true);
  expect(status(el)).toBeNull();
}

function expectFeedback(el: HTMLElement): void {
  expect(status(el)).not.toBeNull();
  expect(buttonTexts(el)).toEqual(['Continue']);
  expect(group(el)).toBeNull();
}

it('AA picked Premium shows Correct with the picked tier and the hand tier', async () => {
  const el = drill(['AA']);
  await click(buttonByText(el, 'Premium'));
  expect(status(el)?.textContent).toBe('Correct');
  expect(lines(el)).toEqual([
    ['Your pick', 'Premium'],
    ["Hand's tier", 'Premium'],
  ]);
  expectFeedback(el);
});

it('AA picked Strong is Wrong without Major and picked Playable is Wrong with Major', async () => {
  let el = drill(['AA']);
  await click(buttonByText(el, 'Strong'));
  expect(status(el)?.textContent).toBe('Wrong');
  expect(joinedText(el)).not.toMatch(/major/i);
  expect(lines(el)).toEqual([
    ['Your pick', 'Strong'],
    ["Hand's tier", 'Premium'],
  ]);

  el = drill(['AA']);
  await click(buttonByText(el, 'Playable'));
  expect(status(el)?.textContent).toBe('Wrong — Major');
  expect(lines(el)).toEqual([
    ['Your pick', 'Playable'],
    ["Hand's tier", 'Premium'],
  ]);
});

it('JJ picked Strong is Acceptable and shows only the picked tier and the hand tier', async () => {
  const el = drill(['JJ']);
  await click(buttonByText(el, 'Strong'));
  expect(status(el)?.textContent).toBe('Acceptable');
  expect(lines(el)).toEqual([
    ['Your pick', 'Strong'],
    ["Hand's tier", 'Premium'],
  ]);
  const text = joinedText(el);
  const outsideGrid = el.cloneNode(true) as HTMLElement;
  outsideGrid.querySelector('table')?.remove();
  expect(joinedText(outsideGrid).match(/\b(Premium|Strong|Playable|Speculative|Trash)\b/g)).toEqual(
    ['Strong', 'Premium', 'Premium'],
  );
  expect(text).not.toMatch(/also\s*ok/i);
});

it('feedback stays and no new card is dealt after 10 seconds with no input', () => {
  vi.useFakeTimers();
  try {
    const el = drill(undefined, SEED);
    act(() => buttonByText(el, 'Premium')?.click());
    const before = { status: status(el)?.textContent, lines: lines(el), codes: codes(el) };
    expectFeedback(el);

    for (const ms of [10_000, 50_000]) {
      act(() => {
        vi.advanceTimersByTime(ms);
      });
      expect({ status: status(el)?.textContent, lines: lines(el), codes: codes(el) }).toEqual(
        before,
      );
      expectFeedback(el);
    }
  } finally {
    vi.useRealTimers();
  }
});

it('Continue deals exactly one new Basic card with five unanswered tier answers', async () => {
  const [deal1, deal2, deal3] = twinDeals(SEED, 3);
  expect(deal2).not.toEqual(deal3);

  const el = drill(undefined, SEED);
  expect(codes(el)).toEqual(deal1);
  await click(buttonByText(el, 'Premium'));
  await click(buttonByText(el, 'Continue'));
  expect(codes(el)).toEqual(deal2);
  expect(buttons(el)).toHaveLength(5);
  expectAnswers(el);
  expect(el.querySelector('[role="group"]')?.getAttribute('aria-labelledby')).toBeTruthy();
  const labelId = group(el)?.getAttribute('aria-labelledby') ?? '';
  expect(el.querySelector(`#${labelId}`)?.textContent).toBe('Which tier is this hand?');
  expect(buttonByText(el, 'Continue')).toBeUndefined();

  await click(buttonByText(el, 'Trash'));
  await click(buttonByText(el, 'Continue'));
  expect(codes(el)).toEqual(deal3);
});

it('a tap anywhere on the feedback deals a new card and a tap outside it does not', async () => {
  const [deal1, deal2] = twinDeals(SEED, 2);
  const targets: [string, (el: HTMLElement) => Element | null | undefined][] = [
    ['status', status],
    [
      "Hand's tier value",
      (el) =>
        [...(section(el)?.querySelectorAll('dl > div') ?? [])]
          .find((row) => row.querySelector('dt')?.textContent === "Hand's tier")
          ?.querySelector('dd'),
    ],
    ['section', section],
  ];
  for (const [name, target] of targets) {
    const el = drill(undefined, SEED);
    await click(buttonByText(el, 'Premium'));
    await click(target(el));
    expect(codes(el), name).toEqual(deal2);
    expectAnswers(el);
  }

  const el = drill(undefined, SEED);
  await click(buttonByText(el, 'Premium'));
  await click(el.querySelector('h1'));
  await click(el.querySelector('[data-card]'));
  expectFeedback(el);
  expect(codes(el)).toEqual(deal1);
});

it('Enter or Space on the feedback deals exactly one new card', async () => {
  const [deal1, deal2, deal3] = twinDeals(SEED, 3);
  for (const k of ['Enter', ' ']) {
    const el = drill(undefined, SEED);
    await click(buttonByText(el, 'Premium'));
    const event = key(section(el), k);
    await settle();
    expect(event.defaultPrevented, `key ${JSON.stringify(k)}`).toBe(true);
    expect(codes(el)).toEqual(deal2);
    expect(codes(el)).not.toEqual(deal3);
    expectAnswers(el);
  }

  const el = drill(undefined, SEED);
  await click(buttonByText(el, 'Premium'));
  for (const k of ['Escape', 'a']) {
    key(section(el), k);
    await settle();
    expectFeedback(el);
    expect(codes(el)).toEqual(deal1);
  }
});

it('the key press that answered does not continue and Enter on Continue deals once', async () => {
  const [deal1, deal2] = twinDeals(SEED, 2);

  let el = drill(undefined, SEED);
  key(buttonByText(el, 'Premium') ?? null, 'Enter');
  await click(buttonByText(el, 'Premium'));
  key(document.activeElement, 'Enter', 'keyup');
  let repeat = key(document.activeElement, 'Enter', 'keydown', true);
  await settle();
  expectFeedback(el);
  expect(codes(el)).toEqual(deal1);
  expect(repeat.defaultPrevented).toBe(true);

  el = drill(undefined, SEED);
  const premium = buttonByText(el, 'Premium') ?? null;
  key(premium, ' ');
  key(premium, ' ', 'keyup');
  await click(premium);
  repeat = key(document.activeElement, ' ', 'keydown', true);
  await settle();
  expectFeedback(el);
  expect(codes(el)).toEqual(deal1);
  expect(repeat.defaultPrevented).toBe(true);

  el = drill(undefined, SEED);
  await click(buttonByText(el, 'Premium'));
  const continueButton = buttonByText(el, 'Continue');
  expect(document.activeElement).toBe(continueButton);
  key(continueButton ?? null, 'Enter');
  await settle();
  expectFeedback(el);
  expect(codes(el)).toEqual(deal1);
  await click(continueButton);
  expect(codes(el)).toEqual(deal2);
  expectAnswers(el);
});
