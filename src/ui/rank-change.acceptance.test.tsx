// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from '../core/answer/answer';
import { formatCard, makeCard, RANK_CHARS, type Card } from '../core/cards/cards';
import type { Seat, Situation, SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import type { HandClass } from '../core/chart/hand-class';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { gradeAdvanced, gradeBasic } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { rankOf } from '../core/rank/rank';
import {
  buildAnswerRecord,
  type AnsweredCard,
  type AnswerRecord,
} from '../core/record/answer-record';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressProvider } from './stored-progress';

// TASK-9.10 AC#1–AC#5 (REQ-027.3): the deck summary names each rank change caused by the deck's answers.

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

const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);
const answerButton = (el: HTMLElement, answer: Answer) =>
  [...el.querySelectorAll('[role="group"][aria-label="Your action"] button')].find(
    (b) => b.textContent === ANSWER_NAMES[answer],
  );
const feedbackOf = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');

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

function inProvider(
  store: ProgressStore,
  child: ReactNode,
  answers: readonly AnswerRecord[] = [],
): ReactNode {
  return (
    <StoredProgressProvider store={store} answers={answers} schedules={new Map()}>
      <Probe />
      {child}
    </StoredProgressProvider>
  );
}

const correctAnswer = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;
const wrongAnswerOf = (card: AdvancedDeckCard): Answer | undefined =>
  legalAnswers(card.spot).find((a) => gradeAdvanced(card.spot, card.hand, a).grade === 'wrong');
const wrongTier = (hand: HandClass): Tier =>
  TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') as Tier;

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

function advanced(seat: Seat, situation: Situation, grade: 'correct' | 'wrong'): AnswerRecord {
  const spot: SpotId = { seat, situation };
  const right = chartAnswer(spot, readCell(seat, situation, 'AA')).answer;
  const answer =
    grade === 'correct'
      ? right
      : (legalAnswers(spot).find((a) => gradeAdvanced(spot, 'AA', a).grade === 'wrong') ?? null);
  return record({ mode: 'advanced', hand: 'AA', spot, answer }, grade);
}

const times = <T,>(n: number, make: () => T): T[] => Array.from({ length: n }, make);

const rankLines = (el: Element) =>
  [...el.querySelectorAll('[data-part="rank-change"]')].map((n) => n.textContent);

/** The summary's rank lines, checked to sit after the figures and before "Another deck". */
function summaryRankLines(el: HTMLElement): readonly (string | null)[] {
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  const figures = el.querySelector('dl.deck-summary');
  const another = buttonByText(el, 'Another deck');
  expect(figures).not.toBeNull();
  expect(another).toBeDefined();
  for (const n of el.querySelectorAll('[data-part="rank-change"]')) {
    expect(figures?.compareDocumentPosition(n)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(n.compareDocumentPosition(another as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  }
  return rankLines(el);
}

const summaryCount = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;

/** Plays the shown Basic deck in played order (retries included). A base card is answered with `pick` (`i` = its
 *  base index), a retry card with its tier. Stops before Continue when `stop` returns true. */
async function playBasic(
  el: HTMLElement,
  deck: readonly BasicDeckCard[],
  seed: number,
  pick: (card: BasicDeckCard, i: number) => Tier,
  stop: (at: number, isRetry: boolean) => boolean = () => false,
): Promise<void> {
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  let base = 0;
  for (let at = 0; at < deck.length + retries.length; at++) {
    const card = playedCards(deck, retries)[at] as BasicDeckCard;
    const isRetry = retries.some((r) => r.index === at);
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const tier = isRetry ? tierOf(card.hand) : pick(card, base++);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    expect(feedbackOf(el), `card ${at}`).not.toBeNull();
    expect(rankLines(el)).toEqual([]);
    if (stop(at, isRetry)) return;
    retries = addRetry(deck, retries, at, isWrong(gradeBasic(card.hand, tier)), seed);
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

async function playAdvanced(
  el: HTMLElement,
  deck: readonly AdvancedDeckCard[],
  seed: number,
  pick: (card: AdvancedDeckCard, i: number) => Answer,
): Promise<void> {
  let retries: readonly DeckRetry<AdvancedDeckCard>[] = [];
  let base = 0;
  for (let at = 0; at < deck.length + retries.length; at++) {
    const card = playedCards(deck, retries)[at] as AdvancedDeckCard;
    const isRetry = retries.some((r) => r.index === at);
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const answer = isRetry ? correctAnswer(card) : pick(card, base++);
    click(answerButton(el, answer));
    await settle();
    expect(feedbackOf(el), `card ${at}`).not.toBeNull();
    expect(rankLines(el)).toEqual([]);
    retries = addRetry(
      deck,
      retries,
      at,
      isWrong(gradeAdvanced(card.spot, card.hand, answer)),
      seed,
    );
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

const S = 11;
const basicDeckOf = (seed: number) =>
  buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed });
const rightTier = (card: BasicDeckCard): Tier => tierOf(card.hand);

it('after 95 Correct Basic answers a 20-card all-Correct Basic deck names the rank change from Novice to Apprentice', async () => {
  const h95 = times(95, basicCorrect);
  expect(rankOf(h95)).toBe('novice');
  const el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />, h95));
  await settle();
  await playBasic(el, basicDeckOf(S), S, rightTier);
  expect(session.answers).toHaveLength(115);
  expect(summaryRankLines(el)).toEqual(['Rank: Novice → Apprentice']);
}, 30_000);

it('an Advanced deck that brings the last 100 Advanced cards below 85.0% names the rank change from Regular to Apprentice', async () => {
  const r2 = [
    ...times(100, basicCorrect),
    ...times(50, () => advanced('UTG', 'unopened', 'correct')),
    ...times(50, () => advanced('CO', 'limpers', 'correct')),
    ...times(85, () => advanced('BTN', 'raise', 'correct')),
    ...times(15, () => advanced('BTN', 'raise', 'wrong')),
  ];
  expect(rankOf(r2)).toBe('regular');
  const unlocked = unlockedLevels(r2);
  expect(unlocked).toEqual([1, 2, 3, 4]);
  const deckOf = (seed: number) =>
    buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked, now: T, seed });
  let seed = 0;
  while (wrongAnswerOf(deckOf(seed)[0] as AdvancedDeckCard) === undefined) seed++;

  const el = mount(
    inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(seed)} />, r2),
  );
  await settle();
  await playAdvanced(el, deckOf(seed), seed, (card, i) =>
    i === 0 ? (wrongAnswerOf(card) as Answer) : correctAnswer(card),
  );
  expect(summaryRankLines(el)).toEqual(['Rank: Regular → Apprentice']);
}, 30_000);

it('a deck that raises the rank from Novice to Apprentice and then drops it back names both changes in order', async () => {
  const h3 = [...times(19, basicCorrect), ...times(15, basicWrong), ...times(65, basicCorrect)];
  expect(rankOf(h3)).toBe('novice');
  const el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />, h3));
  await settle();
  await playBasic(el, basicDeckOf(S), S, (card, i) =>
    i === 1 ? wrongTier(card.hand) : rightTier(card),
  );
  expect(summaryRankLines(el)).toEqual(['Rank: Novice → Apprentice', 'Rank: Apprentice → Novice']);
}, 30_000);

it('a deck in which the rank does not change, or only a retry answer reaches the threshold, names no rank change', async () => {
  let el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />));
  await settle();
  await playBasic(el, basicDeckOf(S), S, rightTier);
  expect(summaryRankLines(el)).toEqual([]);
  expect(el.textContent).not.toContain('Rank:');

  const advancedDeck = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: S,
  });
  el = mount(inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  await playAdvanced(el, advancedDeck, S, correctAnswer);
  expect(summaryRankLines(el)).toEqual([]);
  expect(el.textContent).not.toContain('Rank:');

  // 99 cards, 84 Correct. Each base Wrong drops a Wrong and adds one; a counted Correct retry would make 85/100.
  const h99r = [...times(15, basicWrong), ...times(84, basicCorrect)];
  expect(rankOf(h99r)).toBe('novice');
  const deck = basicDeckOf(S);
  el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />, h99r));
  await settle();
  await playBasic(
    el,
    deck,
    S,
    (card) => wrongTier(card.hand),
    (_at, isRetry) => isRetry,
  );
  const retry = session.answers.at(-1);
  expect(retry?.retry).toBe(true);
  expect(retry?.grade).toBe('correct');
  expect(retry?.hand).toBe(deck[0]?.hand);
  click(buttonByText(el, 'End deck'));
  await settle();
  expect(summaryRankLines(el)).toEqual([]);
}, 30_000);

it('End deck after the answer that raises the rank from Novice to Apprentice names that change', async () => {
  for (const cards of [5, 4]) {
    const el = mount(
      inProvider(
        createMemoryProgressStore(),
        <BasicDrill seeds={seedsOf(S)} />,
        times(95, basicCorrect),
      ),
    );
    await settle();
    await playBasic(el, basicDeckOf(S), S, rightTier, (at) => at === cards - 1);
    click(buttonByText(el, 'End deck'));
    await settle();
    expect(summaryCount(el)).toBe(`${cards} / 20`);
    expect(summaryRankLines(el)).toEqual(cards === 5 ? ['Rank: Novice → Apprentice'] : []);
  }
}, 30_000);
