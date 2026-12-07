// @vitest-environment happy-dom
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ANSWER_NAMES, chartAnswer, legalAnswers, type Answer } from '../core/answer/answer';
import { formatCard, makeCard } from '../core/cards/cards';
import type { SpotId } from '../core/chart/chart';
import { readCell } from '../core/chart/full-ring';
import { dealableSpots } from '../core/deal/level-deal';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { gradeAdvanced, gradeBasic } from '../core/grade/grade';
import { unlockedLevels, type Level } from '../core/level/level';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { TIER_NAMES, tierOf, type Tier } from '../core/tier/tier';
import { createMemoryProgressStore } from '../storage/memory-store';
import type { ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressProvider } from './stored-progress';

// TASK-7.8 AC#1–AC#4: the answer that unlocks a level, and its deck's summary, name the level.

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

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

const notices = (el: Element) =>
  [...el.querySelectorAll('[data-part="level-unlocked"]')].map((n) => n.textContent);
const feedbackOf = (el: HTMLElement) => el.querySelector('section[aria-label="Feedback"]');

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
const wrongAnswer = (card: AdvancedDeckCard): Answer => {
  const wrong = legalAnswers(card.spot).find(
    (a) => gradeAdvanced(card.spot, card.hand, a).grade === 'wrong',
  );
  expect(wrong).toBeDefined();
  return wrong as Answer;
};

/** An Advanced AA record at `spot`, answered `answer`, before T. */
const record = (spot: SpotId, answer: Answer, i: number): AnswerRecord =>
  buildAnswerRecord({
    mode: 'advanced',
    hand: 'AA',
    cards: [makeCard(12, 0), makeCard(12, 1)],
    spot,
    answer,
    answerMs: 1000,
    answeredAt: T - 100_000 + i,
    deckId: 'old',
    lessonId: null,
  });

const UTG_UNOPENED: SpotId = { seat: 'UTG', situation: 'unopened' };

/** `wrong` Fold then `correct` Raise answers at UTG unopened with AA. */
const levelOneHistory = (wrong: number, correct: number): AnswerRecord[] =>
  Array.from({ length: wrong + correct }, (_, i) =>
    record(UTG_UNOPENED, i < wrong ? 'fold' : 'raise', i),
  );

/** H49: 5 Wrong then 44 Correct level-1 answers. */
const H49 = levelOneHistory(5, 44);

const levelOneDeck = (seed: number, size: 10 | 20 = 20) =>
  buildAdvancedDeck({ size, schedules: new Map(), unlocked: [1], now: T, seed });

/** Plays the shown Advanced deck in played order (retries included), checking each card. A base card is answered
 *  with `pick` (`i` = its base index), a retry card with its chart answer. `seen` gets each feedback's notices. */
async function playAdvanced(
  el: HTMLElement,
  deck: readonly AdvancedDeckCard[],
  seed: number,
  pick: (card: AdvancedDeckCard, i: number) => Answer,
  seen: (notices: readonly (string | null)[], at: number, isRetry: boolean) => void,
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
    seen(notices(el), at, isRetry);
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

async function playBasic(
  el: HTMLElement,
  deck: readonly BasicDeckCard[],
  seed: number,
  seen: (notices: readonly (string | null)[]) => void,
): Promise<void> {
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  for (let at = 0; at < deck.length + retries.length; at++) {
    const card = playedCards(deck, retries)[at] as BasicDeckCard;
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const tier: Tier = tierOf(card.hand);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    expect(feedbackOf(el), `card ${at}`).not.toBeNull();
    seen(notices(el));
    expect(feedbackOf(el)?.textContent).not.toContain('unlocked');
    retries = addRetry(deck, retries, at, isWrong(gradeBasic(card.hand, tier)), seed);
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

/** The summary's notices, checked to sit after the figures and before "Another deck". */
function summaryNotices(el: HTMLElement): readonly (string | null)[] {
  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  const figures = el.querySelector('dl.deck-summary');
  const another = buttonByText(el, 'Another deck');
  expect(figures).not.toBeNull();
  expect(another).toBeDefined();
  for (const n of el.querySelectorAll('[data-part="level-unlocked"]')) {
    expect(figures?.compareDocumentPosition(n)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(n.compareDocumentPosition(another as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  }
  return notices(el);
}

const S = 11;

it('with 44 of 49 level-1 answers Correct the next Correct level-1 answer shows "Level 2 unlocked: limpers" in its feedback and the next card does not', async () => {
  expect(H49.filter((r) => r.grade === 'correct')).toHaveLength(44);
  expect(H49.filter((r) => r.grade === 'wrong')).toHaveLength(5);
  expect(unlockedLevels(H49)).toEqual([1]);
  const deck = levelOneDeck(S);
  const [first, second] = deck as [AdvancedDeckCard, AdvancedDeckCard];

  const el = mount(
    inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />, H49),
  );
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(first));
  click(answerButton(el, correctAnswer(first)));
  await settle();
  expect(session.answers).toHaveLength(50);
  expect(unlockedLevels(session.answers)).toEqual([1, 2]);

  const feedback = feedbackOf(el);
  expect(feedback).not.toBeNull();
  const shown = el.querySelectorAll('[data-part="level-unlocked"]');
  expect(shown).toHaveLength(1);
  const notice = shown[0] as HTMLElement;
  expect(notice.textContent).toBe('Level 2 unlocked: limpers');
  expect(feedback?.contains(notice)).toBe(true);
  expect(notice.id).not.toBe('');
  const describedBy = buttonByText(el, 'Continue')?.getAttribute('aria-describedby')?.split(' ');
  expect(describedBy).toContain(notice.id);

  click(buttonByText(el, 'Continue'));
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(second));
  click(answerButton(el, correctAnswer(second)));
  await settle();
  expect(feedbackOf(el)).not.toBeNull();
  expect(notices(el)).toEqual([]);
});

it('the summary of the deck in which level 2 unlocked shows "Level 2 unlocked: limpers" once', async () => {
  const deck = levelOneDeck(S);
  const el = mount(
    inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />, H49),
  );
  await settle();
  const seen: (readonly (string | null)[])[] = [];
  await playAdvanced(el, deck, S, correctAnswer, (n) => seen.push(n));
  expect(seen).toHaveLength(20);
  expect(seen[0]).toEqual(['Level 2 unlocked: limpers']);
  expect(seen.slice(1).flat()).toEqual([]);
  expect(summaryNotices(el)).toEqual(['Level 2 unlocked: limpers']);
}, 30_000);

it('an answer that unlocks level 5 shows "Level 5 unlocked: re-raise, re-raise-not-mine"', async () => {
  const history: AnswerRecord[] = [];
  for (const level of [1, 2, 3] as const) {
    const spot = dealableSpots([level])[0] as SpotId;
    const raise = chartAnswer(spot, readCell(spot.seat, spot.situation, 'AA')).answer;
    for (let i = 0; i < 50; i++) history.push(record(spot, raise, history.length));
  }
  const spot4 = dealableSpots([4])[0] as SpotId;
  const right4 = chartAnswer(spot4, readCell(spot4.seat, spot4.situation, 'AA')).answer;
  const wrong4 = legalAnswers(spot4).find(
    (a) => gradeAdvanced(spot4, 'AA', a).grade === 'wrong',
  ) as Answer;
  for (let i = 0; i < 49; i++) history.push(record(spot4, i < 5 ? wrong4 : right4, history.length));
  expect(history.slice(0, 150).every((r) => r.grade === 'correct')).toBe(true);
  expect(history.slice(150).map((r) => r.grade)).toEqual([
    ...Array<string>(5).fill('wrong'),
    ...Array<string>(44).fill('correct'),
  ]);
  expect(unlockedLevels(history)).toEqual([1, 2, 3, 4]);

  const unlocked: Level[] = [1, 2, 3, 4];
  const deckOf = (seed: number) =>
    buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked, now: T, seed });
  let seed = 0;
  while (deckOf(seed)[0]?.spot.situation !== 'raise-and-calls') seed++;
  const first = deckOf(seed)[0] as AdvancedDeckCard;

  const el = mount(
    inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(seed)} />, history),
  );
  await settle();
  expect(shownCodes(el)).toEqual(codesOf(first));
  click(answerButton(el, correctAnswer(first)));
  await settle();
  expect(unlockedLevels(session.answers)).toEqual([1, 2, 3, 4, 5]);
  expect(notices(feedbackOf(el) as Element)).toEqual([
    'Level 5 unlocked: re-raise, re-raise-not-mine',
  ]);
}, 30_000);

it('a deck whose answers unlock nothing shows no level-unlocked notice in any feedback or its summary', async () => {
  const advanced = levelOneDeck(S);
  let el = mount(inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  let fed = 0;
  await playAdvanced(el, advanced, S, correctAnswer, (n) => {
    fed++;
    expect(n).toEqual([]);
    expect(feedbackOf(el)?.textContent).not.toContain('unlocked');
  });
  expect(fed).toBe(20);
  expect(summaryNotices(el)).toEqual([]);
  expect(el.textContent).not.toContain('unlocked');

  const B = 31;
  const basic = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: B });
  el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(B)} />));
  await settle();
  fed = 0;
  await playBasic(el, basic, B, (n) => {
    fed++;
    expect(n).toEqual([]);
  });
  expect(fed).toBe(20);
  expect(summaryNotices(el)).toEqual([]);
  expect(el.textContent).not.toContain('unlocked');
}, 30_000);

it('a Correct retry at the threshold shows no notice and the next counted Correct answer shows "Level 2 unlocked: limpers"', async () => {
  const history = levelOneHistory(0, 45);
  const deck = levelOneDeck(S, 10);
  const el = mount(
    inProvider(
      createMemoryProgressStore(),
      <AdvancedDrill seeds={seedsOf(S)} deckSize={10} />,
      history,
    ),
  );
  await settle();
  const seen: { notices: readonly (string | null)[]; isRetry: boolean }[] = [];
  await playAdvanced(
    el,
    deck,
    S,
    (card, i) => (i === 0 ? wrongAnswer(card) : correctAnswer(card)),
    (n, _at, isRetry) => seen.push({ notices: n, isRetry }),
  );
  expect(seen).toHaveLength(11);
  // Cards 1–4 (49 counted, 48 credited): no notice.
  expect(seen.slice(0, 4).flatMap((s) => s.notices)).toEqual([]);
  // Card 1's retry, played 5th, Correct: not counted, no notice.
  expect(seen[4]).toEqual({ notices: [], isRetry: true });
  // The next base card (50 counted, 49 credited) unlocks level 2.
  expect(seen[5]).toEqual({ notices: ['Level 2 unlocked: limpers'], isRetry: false });
  expect(seen.slice(6).flatMap((s) => s.notices)).toEqual([]);
  expect(summaryNotices(el)).toEqual(['Level 2 unlocked: limpers']);
}, 30_000);
