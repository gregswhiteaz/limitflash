// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { formatCard } from '../core/cards/cards';
import { buildBasicDeck, type BasicDeckCard } from '../core/deck/deck';
import { startDeckRecord, unfinishedDeckOf, type UnfinishedDeck } from '../core/deck/deck-record';
import { retryCard } from '../core/deck/retry';
import type { Settings } from '../core/settings/settings';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { openProgressStore, type StoredValue } from '../storage/progress-store';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import type { Clock } from './countdown';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';

// TASK-7.16 (REQ-033.2, REQ-023.4): a deck keeps the answer timer it started with, also when resumed; a change
// applies from the next deck. A timed-out card is Wrong and gets its retry like any Wrong card.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;
const S = 4242;

let root: Root | undefined;
let container: HTMLElement | undefined;

function cleanup(): void {
  act(() => root?.unmount());
  container?.remove();
  root = undefined;
  container = undefined;
}

beforeEach(() => {
  vi.spyOn(Date, 'now').mockReturnValue(T);
});

afterEach(() => {
  cleanup();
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

/** Lets the store and React finish their queued work. */
async function settle(): Promise<void> {
  await act(async () => {
    for (let i = 0; i < 20; i++) await new Promise<void>((resolve) => setTimeout(resolve, 0));
  });
}

/** A manual clock: time moves only in `advance`, which fires each due timer in order, one act each. */
function fakeClock(): Clock & { advance(ms: number): void } {
  let now = 0;
  let nextId = 1;
  const timers = new Map<number, { readonly at: number; readonly fn: () => void }>();
  return {
    now: () => now,
    setTimeout: (fn, ms) => {
      const id = nextId++;
      timers.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimeout: (id) => {
      timers.delete(id);
    },
    advance(ms) {
      const end = now + ms;
      for (;;) {
        const due = [...timers].filter(([, t]) => t.at <= end).sort(([, a], [, b]) => a.at - b.at);
        const first = due[0];
        if (first === undefined) break;
        const [id, timer] = first;
        timers.delete(id);
        now = timer.at;
        act(() => timer.fn());
      }
      now = end;
    },
  };
}

const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return () => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  };
};

const timerText = (el: HTMLElement) => el.querySelector('[role="timer"]')?.textContent;
const status = (el: HTMLElement) => el.querySelector('[role="status"]')?.textContent;
const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);
const resumeLink = (el: HTMLElement) => el.querySelector<HTMLAnchorElement>('.resume-deck a');
const radioFor = (el: HTMLElement, name: string, value: string) =>
  [...el.querySelectorAll<HTMLInputElement>(`input[type="radio"][name="${name}"]`)].find(
    (r) => r.value === value,
  );
const lines = (el: HTMLElement) =>
  [...el.querySelectorAll('section[aria-label="Feedback"] dl.feedback-lines > div')].map((d) => [
    d.querySelector('dt')?.textContent,
    d.querySelector('dd')?.textContent,
  ]);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);

async function click(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
  await settle();
}

/** A keyboard-style click (detail 0), which tap guards always let through. */
async function keyClick(el: Element | null | undefined): Promise<void> {
  expect(el).toBeTruthy();
  act(() => {
    el?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }));
  });
  await settle();
}

const deck = buildBasicDeck({ size: 10, schedules: new Map(), now: T, seed: S });
const card = (i: number) => deck[i] as BasicDeckCard;

async function writeSettings(factory: IDBFactory, settings: Settings): Promise<void> {
  const store = openProgressStore(factory);
  await store.writeSlot('settings', settings as unknown as StoredValue);
  store.close();
}

async function readStored(factory: IDBFactory) {
  const reader = openProgressStore(factory);
  const answers = await reader.readAnswers();
  const slot = (await reader.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck | undefined;
  reader.close();
  return { answers, slot };
}

/** The app's routes with the Basic drill's seeds fixed. */
const routesWith = (seeds: () => number): readonly RouteEntry[] =>
  ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> } : route,
  );

/** A launch of StorageGate + App over `factory` at `hash`. */
async function launch(factory: IDBFactory, hash: string, seeds = seedsOf()): Promise<HTMLElement> {
  history.replaceState(null, '', `/${hash}`);
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <App routes={routesWith(seeds)} />
    </StorageGate>,
  );
  await settle();
  return el;
}

/** Answers the shown card with its tier and continues it unless `stay`. */
async function answerTier(el: HTMLElement, hand: string, stay = false): Promise<void> {
  await keyClick(buttonByText(el, TIER_NAMES[tierOf(hand)]));
  expect(status(el)).toBeDefined();
  if (!stay) await keyClick(buttonByText(el, 'Continue'));
}

/** A Basic deck (seed S, size 10) started with `timer`, card 1 answered, then closed. */
async function startAndClose(timer: Settings['timer']): Promise<IDBFactory> {
  const factory = new IDBFactory();
  await writeSettings(factory, { deckSize: 10, timer });
  const el = await launch(factory, '#/basic', seedsOf(S));
  expect(shownCodes(el)).toEqual(codesOf(card(0)));
  await answerTier(el, card(0).hand);
  cleanup();
  return factory;
}

/** Relaunches on Home and opens "Resume deck". */
async function relaunchAndResume(factory: IDBFactory): Promise<HTMLElement> {
  const el = await launch(factory, '');
  await click(resumeLink(el));
  expect(heading(el)).toBe('Basic drill');
  expect(shownCodes(el)).toEqual(codesOf(card(1)));
  return el;
}

it('a deck started with the timer Off stays untimed after switching to 3 s and resuming, and the next deck counts down from 3', async () => {
  const factory = new IDBFactory();
  await writeSettings(factory, { deckSize: 10, timer: 'off' });
  const el = await launch(factory, '#/basic', seedsOf(S));
  expect(timerText(el)).toBeUndefined();
  await answerTier(el, card(0).hand);

  await click(linkByText(el, 'Back to Home'));
  await click(linkByText(el, 'Settings'));
  await click(radioFor(el, 'answer-timer', '3s'));
  expect(radioFor(el, 'answer-timer', '3s')?.checked).toBe(true);
  await click(linkByText(el, 'Back to Home'));
  await click(resumeLink(el));

  expect(location.hash).toBe('#/resume');
  expect(progress(el)).toBe('1 / 10');
  expect(el.querySelector('[role="timer"]')).toBeNull();
  for (const [i, c] of deck.slice(1).entries()) {
    expect(shownCodes(el), `card ${String(i + 2)}`).toEqual(codesOf(c));
    expect(el.querySelector('[role="timer"]'), `card ${String(i + 2)}`).toBeNull();
    await answerTier(el, c.hand);
  }
  expect(heading(el)).toBe('Deck complete');
  expect((await readStored(factory)).answers).toHaveLength(10);

  await click(buttonByText(el, 'Another deck'));
  expect(progress(el)).toContain('0 / 10');
  expect(timerText(el)).toBe('3 s left');
}, 30_000);

it('a resumed deck keeps the timer stored with it and a slot without one uses the current setting', async () => {
  // (a) Started Off, settings 3 s at relaunch: untimed, and the slot keeps 'off'.
  let factory = await startAndClose('off');
  expect((await readStored(factory)).slot?.timer).toBe('off');
  await writeSettings(factory, { deckSize: 10, timer: '3s' });
  let el = await relaunchAndResume(factory);
  expect(el.querySelector('[role="timer"]')).toBeNull();
  await answerTier(el, card(1).hand);
  expect(el.querySelector('[role="timer"]')).toBeNull();
  let { slot } = await readStored(factory);
  expect(slot?.position).toBe(2);
  expect(slot?.timer).toBe('off');
  cleanup();

  // (b) Started 3 s, settings Off at relaunch: still counts down from 3.
  factory = await startAndClose('3s');
  ({ slot } = await readStored(factory));
  expect(slot?.timer).toBe('3s');
  await writeSettings(factory, { deckSize: 10, timer: 'off' });
  el = await relaunchAndResume(factory);
  expect(timerText(el)).toBe('3 s left');
  cleanup();

  // (c) A slot stored without a timer: the current setting (3 s) applies.
  factory = new IDBFactory();
  await writeSettings(factory, { deckSize: 10, timer: '3s' });
  const record = startDeckRecord('basic', 10, T, S);
  const legacy: Record<string, unknown> = { ...unfinishedDeckOf(record, deck, 1) };
  delete legacy.timer;
  expect(Object.keys(legacy)).not.toContain('timer');
  const seeding = openProgressStore(factory);
  await seeding.putDeck(record);
  await seeding.writeSlot('unfinishedDeck', legacy as unknown as StoredValue);
  seeding.close();
  el = await relaunchAndResume(factory);
  expect(progress(el)).toContain('1 / 10');
  expect(timerText(el)).toBe('3 s left');
}, 30_000);

it('a card that times out counts as Wrong and its retry appears as card 6', async () => {
  const factory = new IDBFactory();
  await writeSettings(factory, { deckSize: 10, timer: '3s' });
  const clock = fakeClock();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(S)} deckSize={10} clock={clock} />
    </StorageGate>,
  );
  await settle();

  await answerTier(el, card(0).hand);
  expect(shownCodes(el)).toEqual(codesOf(card(1)));
  expect(timerText(el)).toBe('3 s left');
  clock.advance(3000);
  await settle();
  expect(status(el)).toBe('Wrong');
  expect(lines(el)[0]).toEqual(['Your pick', "Time's up"]);
  let { answers } = await readStored(factory);
  expect(answers).toHaveLength(2);
  expect(answers[1]).toMatchObject({
    hand: card(1).hand,
    answer: 'Time-out',
    grade: 'wrong',
    timedOut: true,
    retry: false,
  });

  await keyClick(buttonByText(el, 'Continue'));
  for (const i of [2, 3, 4]) {
    expect(shownCodes(el)).toEqual(codesOf(card(i)));
    await answerTier(el, card(i).hand);
  }
  const retry = retryCard(card(1), S, 0);
  expect(shownCodes(el)).toEqual(codesOf(retry));
  expect(progress(el)).toContain('5 / 11');
  await answerTier(el, retry.hand, true);
  ({ answers } = await readStored(factory));
  expect(answers).toHaveLength(6);
  expect(answers[5]).toMatchObject({
    hand: card(1).hand,
    cards: codesOf(retry),
    retry: true,
    grade: 'correct',
  });
}, 30_000);
