// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { accuracyOf } from '../core/accuracy/accuracy';
import { chartAnswer, legalAnswers } from '../core/answer/answer';
import { formatCard, makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import { buildBasicDeck } from '../core/deck/deck';
import { rankOf } from '../core/rank/rank';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { TIER_NAMES, tierOf } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { ROUTES, type RouteEntry } from './routes';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.7 AC#1–AC#3 (REQ-010.2): the current rank on Home.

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

/** An Advanced AA answer in seat/situation, Correct or Wrong. */
function advanced(seat: Seat, situation: Situation, grade: 'correct' | 'wrong'): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const right = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  const answer =
    grade === 'correct' ? right : (legalAnswers(spot).find((a) => a !== right) ?? null);
  return record({ mode: 'advanced', hand: 'AA', spot, answer }, grade);
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

const rankText = (el: HTMLElement) => el.querySelector('strong[data-part="rank"]')?.textContent;
const headings = (el: HTMLElement) => [...el.querySelectorAll('h1')].map((h) => h.textContent);
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const linkByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('a')].find((a) => a.textContent === text);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** The session's stored answers, as last rendered. */
const session: { answers: readonly AnswerRecord[] } = { answers: [] };

function Probe(): null {
  const answers = useContext(StoredAnswersContext);
  useEffect(() => {
    session.answers = answers;
  });
  return null;
}

it('a fresh install shows the rank Novice on Home', () => {
  history.replaceState(null, '', '/');
  const el = mount(<App />);
  expect(rankText(el)).toBe('Novice');
  expect(headings(el)).toEqual(['LimitFlash']);

  const rank = el.querySelector('strong[data-part="rank"]') as Node;
  expect(rank.parentElement?.textContent).toBe('Current rank: Novice');
  expect(rank.parentElement?.closest('a, button, [tabindex]')).toBeNull();
  const h1 = el.querySelector('h1') as Node;
  const nav = el.querySelector('nav[aria-label="Activities"]') as Node;
  expect(nav).not.toBeNull();
  expect(h1.compareDocumentPosition(rank)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  expect(rank.compareDocumentPosition(nav)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
});

it('the 100th Correct Basic answer then End deck shows Apprentice on Home', async () => {
  const B = 31;
  const card = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: B })[0];
  expect(card).toBeDefined();
  history.replaceState(null, '', '/');
  const el = mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={times(99, basicCorrect)}
      schedules={new Map()}
    >
      <Probe />
      <App routes={routesWith(seedsOf(B))} />
    </StoredProgressProvider>,
  );
  await settle();
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(rankText(el)).toBe('Novice');

  click(linkByText(el, 'Basic drill'));
  await settle();
  expect(
    [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
      n.getAttribute('data-card'),
    ),
  ).toEqual(card?.cards.map(formatCard));
  click(buttonByText(el, TIER_NAMES[tierOf(card?.hand as HandClass)]));
  await settle();
  click(buttonByText(el, 'End deck'));
  await settle();
  click(linkByText(el, 'Home'));
  await settle();

  expect(headings(el)).toEqual(['LimitFlash']);
  expect(session.answers).toHaveLength(100);
  expect(session.answers.at(-1)?.grade).toBe('correct');
  expect(rankText(el)).toBe('Apprentice');
}, 30_000);

it("Home shows Apprentice when a Regular learner's last 100 Advanced cards fall to 80.0%", () => {
  const regular = [
    ...times(100, basicCorrect),
    ...times(50, () => advanced('UTG', 'unopened', 'correct')),
    ...times(50, () => advanced('CO', 'limpers', 'correct')),
    ...times(15, () => advanced('BTN', 'raise', 'wrong')),
    ...times(85, () => advanced('BTN', 'raise', 'correct')),
  ];
  const answers = [...regular, ...times(20, () => advanced('BTN', 'raise', 'wrong'))];
  expect(rankOf(regular)).toBe('regular');
  expect(rankOf(answers)).toBe('apprentice');
  const last100 = answers.filter((a) => a.mode === 'advanced').slice(-100);
  expect(accuracyOf(last100)).toMatchObject({
    correct: 80,
    acceptable: 0,
    answered: 100,
    ratio: 0.8,
  });

  history.replaceState(null, '', '/');
  const el = mount(
    <StoredProgressProvider
      store={createMemoryProgressStore()}
      answers={answers}
      schedules={new Map()}
    >
      <App />
    </StoredProgressProvider>,
  );
  expect(headings(el)).toEqual(['LimitFlash']);
  expect(rankText(el)).toBe('Apprentice');
}, 30_000);
