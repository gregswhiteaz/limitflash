// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { chartAnswer, legalAnswers } from '../core/answer/answer';
import { makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { buildBasicDeck } from '../core/deck/deck';
import { gradeBasic } from '../core/grade/grade';
import { rankOf } from '../core/rank/rank';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-9.8 AC#1, AC#3–AC#6 (REQ-031.6, REQ-010.2): the best rank beside the current rank.

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const T = 1767225600000;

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

const seedsOf = (...seeds: number[]) => {
  const queue = [...seeds];
  return () => {
    const seed = queue.shift();
    if (seed === undefined) throw new Error('no seed left');
    return seed;
  };
};

/** The app's routes with the Basic drill seeds fixed. */
const routesWith = (seeds: () => number): readonly RouteEntry[] =>
  ROUTES.map((route) =>
    route.id === 'basic' ? { ...route, Screen: () => <BasicDrill seeds={seeds} /> } : route,
  );

/** Two cards forming `hand`: a pair or offsuit in clubs and diamonds, suited in clubs. */
function cardsOf(hand: HandClass): [Card, Card] {
  const high = RANK_CHARS.indexOf(hand.charAt(0));
  const low = RANK_CHARS.indexOf(hand.charAt(1));
  return [makeCard(high, 0), makeCard(low, hand.endsWith('s') ? 0 : 1)];
}

let clock = 0;

function record(
  card: Pick<AnsweredCard, 'mode' | 'hand' | 'spot' | 'answer'>,
  grade: 'correct' | 'wrong',
): AnswerRecord {
  const built = buildAnswerRecord({
    ...card,
    cards: cardsOf(card.hand),
    answerMs: 1000,
    answeredAt: T - 1_000_000 + clock++,
    deckId: 'old',
    lessonId: null,
  });
  expect(built.grade).toBe(grade);
  return built;
}

const basicCorrect = (): AnswerRecord =>
  record({ mode: 'basic', hand: 'AA', spot: null, answer: tierOf('AA') }, 'correct');
const basicWrong = (): AnswerRecord =>
  record({ mode: 'basic', hand: 'AA', spot: null, answer: 'trash' }, 'wrong');

/** An Advanced AA answer in seat/situation, Correct or Wrong. */
function advanced(seat: Seat, situation: Situation, grade: 'correct' | 'wrong'): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const right = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  const answer =
    grade === 'correct' ? right : (legalAnswers(spot).find((a) => a !== right) ?? null);
  return record({ mode: 'advanced', hand: 'AA', spot, answer }, grade);
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

/** History R (TASK-9.7 fixture) with `basic` Correct Basic answers: Regular at 100. */
const regularWith = (basic: number): AnswerRecord[] => [
  ...times(basic, basicCorrect),
  ...times(50, () => advanced('UTG', 'unopened', 'correct')),
  ...times(50, () => advanced('CO', 'limpers', 'correct')),
  ...times(15, () => advanced('BTN', 'raise', 'wrong')),
  ...times(85, () => advanced('BTN', 'raise', 'correct')),
];

const rankText = (el: HTMLElement) => el.querySelector('strong[data-part="rank"]')?.textContent;
const bestText = (el: HTMLElement) =>
  el.querySelector('strong[data-part="best-rank"]')?.textContent;
const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const rankLine = (el: HTMLElement) =>
  el.querySelector('strong[data-part="rank"]')?.closest('p')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** The session's stored answers and recordAnswer, as last rendered. */
const session: {
  answers: readonly AnswerRecord[];
  recordAnswer: (record: AnswerRecord) => void;
} = { answers: [], recordAnswer: () => undefined };

function Probe(): null {
  const answers = useContext(StoredAnswersContext);
  const { recordAnswer } = useContext(StoredProgressContext);
  useEffect(() => {
    session.answers = answers;
    session.recordAnswer = (r) => recordAnswer(r, null);
  });
  return null;
}

/** A fake-indexeddb store holding `answers` and the `highestRank` slot. */
async function seeded(answers: readonly AnswerRecord[], best: string): Promise<ProgressStore> {
  const store = openProgressStore(new IDBFactory());
  for (const answer of answers) await store.addAnswer(answer);
  await store.writeSlot('highestRank', best);
  return store;
}

/** Opens Basic drill with seed `seed` on Home and answers its first card with `pickFor(hand)`. */
async function answerFirstBasic(el: HTMLElement, seed: number, pickFor: (hand: HandClass) => Tier) {
  const card = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed })[0];
  expect(card).toBeDefined();
  const hand = card?.hand as HandClass;
  click(linkByText(el, 'Basic drill'));
  await settle();
  click(buttonByText(el, TIER_NAMES[pickFor(hand)]));
  await settle();
  expect(buttonByText(el, 'Continue')).toBeTruthy();
  return hand;
}

it("Progress keeps best Regular when a Regular learner's last 100 Advanced cards fall to 80.0%", () => {
  const regular = regularWith(100);
  expect(rankOf(regular)).toBe('regular');
  history.replaceState(null, '', '/#/progress');
  const el = mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={regular}
      schedules={new Map()}
    >
      <Probe />
      <App />
    </StoredProgressProvider>,
  );
  expect(headings(el)).toEqual(['Progress']);
  expect(rankText(el)).toBe('Regular');
  expect(bestText(el)).toBe('Regular');

  act(() => {
    for (const wrong of times(20, () => advanced('BTN', 'raise', 'wrong'))) {
      session.recordAnswer(wrong);
    }
  });
  expect(rankOf(session.answers)).toBe('apprentice');
  expect(rankText(el)).toBe('Apprentice');
  expect(bestText(el)).toBe('Regular');
  expect(rankLine(el)).toBe('Current rank: Apprentice · Best: Regular');
}, 30_000);

it('Home shows rank Apprentice with best rank Regular beside it', () => {
  const answers = [...regularWith(100), ...times(20, () => advanced('BTN', 'raise', 'wrong'))];
  expect(rankOf(answers)).toBe('apprentice');
  history.replaceState(null, '', '/');
  const el = mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
      highestRank="regular"
    >
      <App />
    </StoredProgressProvider>,
  );
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(rankText(el)).toBe('Apprentice');
  expect(bestText(el)).toBe('Regular');
  expect(el.querySelector('.home-rank')?.textContent).toBe(
    'Current rank: Apprentice · Best: Regular',
  );
}, 30_000);

it('a fresh install shows current and best rank Novice', async () => {
  const storage = createAppStorage(openProgressStore(new IDBFactory()));
  history.replaceState(null, '', '/#/progress');
  let el = mount(
    <StorageGate storage={storage}>
      <App />
    </StorageGate>,
  );
  await settle();
  expect(headings(el)).toEqual(['Progress']);
  expect(rankText(el)).toBe('Novice');
  expect(bestText(el)).toBe('Novice');
  expect(rankLine(el)).toBe('Current rank: Novice · Best: Novice');

  history.replaceState(null, '', '/');
  el = mount(
    <StorageGate storage={storage}>
      <App />
    </StorageGate>,
  );
  await settle();
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(el.querySelector('.home-rank')?.textContent).toBe('Current rank: Novice · Best: Novice');
});

it('an answer that makes the rank Regular stores best Regular straight after it', async () => {
  const h3 = regularWith(99);
  expect(rankOf(h3)).toBe('novice');
  expect(rankOf([...h3, basicCorrect()])).toBe('regular');
  const store = await seeded(h3, 'apprentice');

  history.replaceState(null, '', '/');
  const el = mount(
    <StorageGate storage={createAppStorage(store)}>
      <App routes={routesWith(seedsOf(31))} />
    </StorageGate>,
  );
  await settle();
  expect(rankText(el)).toBe('Novice');
  expect(bestText(el)).toBe('Apprentice');

  const hand = await answerFirstBasic(el, 31, (h) => tierOf(h));
  expect(await store.readSlot('highestRank')).toBe('regular');
  const stored = await store.readAnswers();
  expect(stored).toHaveLength(h3.length + 1);
  expect(stored.at(-1)).toMatchObject({ mode: 'basic', hand, grade: 'correct' });
}, 30_000);

it('a stored best Solid stays Solid when the rank drops to Novice', async () => {
  const h4 = [...times(85, basicCorrect), ...times(15, basicWrong)];
  expect(rankOf(h4)).toBe('apprentice');
  const store = await seeded(h4, 'solid');

  history.replaceState(null, '', '/');
  const el = mount(
    <StorageGate storage={createAppStorage(store)}>
      <Probe />
      <App routes={routesWith(seedsOf(31))} />
    </StorageGate>,
  );
  await settle();
  expect(rankText(el)).toBe('Apprentice');
  expect(bestText(el)).toBe('Solid');

  const wrongFor = (hand: HandClass) =>
    TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') as Tier;
  await answerFirstBasic(el, 31, wrongFor);
  expect(session.answers).toHaveLength(101);
  expect(session.answers.at(-1)?.grade).toBe('wrong');
  expect(rankOf(session.answers)).toBe('novice');
  expect(await store.readSlot('highestRank')).toBe('solid');

  click(buttonByText(el, 'End deck'));
  await settle();
  click(linkByText(el, 'Home'));
  await settle();
  click(linkByText(el, 'Progress'));
  await settle();
  expect(headings(el)).toEqual(['Progress']);
  expect(rankText(el)).toBe('Novice');
  expect(bestText(el)).toBe('Solid');
}, 30_000);
