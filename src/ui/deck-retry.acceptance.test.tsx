// @vitest-environment happy-dom
import { IDBFactory } from 'fake-indexeddb';
import { act, useContext, useEffect, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  ANSWER_NAMES,
  chartAnswer,
  chartAnswerText,
  legalAnswers,
  type Answer,
} from '../core/answer/answer';
import { formatCard } from '../core/cards/cards';
import { readCell } from '../core/chart/full-ring';
import { dealBasicCard } from '../core/deal/basic-deal';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from '../core/deck/deck';
import { startDeckRecord, type UnfinishedDeck } from '../core/deck/deck-record';
import { spotText } from '../core/deck/deck-summary';
import { retryCard } from '../core/deck/retry';
import { gradeAdvanced, gradeBasic } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import { countedAnswers } from '../core/record/counted-answers';
import { cardKey, type CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, TIERS, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { BasicDrill } from './BasicDrill';
import { DeckSummary } from './deck-view';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.5 AC#1–AC#8: a card answered Wrong comes back once later in the same deck as a retry card.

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

const status = (el: HTMLElement) => el.querySelector('[role="status"]');
const progress = (el: HTMLElement) => el.querySelector('.deck-progress')?.textContent;
const heading = (el: HTMLElement) => el.querySelector('h1')?.textContent;
const buttonByText = (el: HTMLElement, text: string) =>
  [...el.querySelectorAll('button')].find((b) => b.textContent === text);
const shownCodes = (el: HTMLElement) =>
  [...el.querySelectorAll('ul[aria-label="Hole cards"] [data-card]')].map((n) =>
    n.getAttribute('data-card'),
  );
const codesOf = (card: { cards: readonly number[] }) => card.cards.map(formatCard);

function click(el: Element | null | undefined): void {
  expect(el).toBeTruthy();
  act(() => (el as HTMLElement).click());
}

/** The summary's figure under `term`. */
const figure = (el: HTMLElement, term: string) =>
  [...el.querySelectorAll('dl.deck-summary dt')].find((dt) => dt.textContent === term)
    ?.nextElementSibling?.textContent;
/** Each row's `[data-part]` texts of the list `selector`. */
const rowsOf = (el: HTMLElement, selector: string) =>
  [...el.querySelectorAll(`${selector} li`)].map((li) =>
    Object.fromEntries(
      [...li.querySelectorAll('[data-part]')].map((n) => [
        n.getAttribute('data-part'),
        n.textContent,
      ]),
    ),
  );

/** A tier that grades `hand` Wrong (not Major). */
const wrongTier = (hand: string): Tier =>
  TIERS.find((t) => {
    const g = gradeBasic(hand, t);
    return g.grade === 'wrong' && !g.major;
  }) ?? (TIERS.find((t) => gradeBasic(hand, t).grade === 'wrong') as Tier);
const correctAnswer = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;
/** A legal answer that grades `card` Wrong, if any. */
const wrongAnswer = (card: AdvancedDeckCard): Answer | undefined =>
  legalAnswers(card.spot).find((a) => gradeAdvanced(card.spot, card.hand, a).grade === 'wrong');

const basicDeck = (size: 10 | 20, seed: number) =>
  buildBasicDeck({ size, schedules: new Map(), now: T, seed });
const levelOneDeck = (size: 10 | 20, seed: number) =>
  buildAdvancedDeck({ size, schedules: new Map(), unlocked: [1], now: T, seed });

/** The session state the provider holds, as last rendered. */
const session: {
  answers: readonly AnswerRecord[];
  schedules: ReadonlyMap<string, CardSchedule>;
} = { answers: [], schedules: new Map() };

function Probe(): null {
  const answers = useContext(StoredAnswersContext);
  const { schedules } = useContext(StoredProgressContext);
  useEffect(() => {
    session.answers = answers;
    session.schedules = schedules;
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

interface Step<C> {
  readonly card: C;
  readonly pick: string;
}

/** Plays `steps` in order: checks each shown card's codes, clicks its pick and continues it (the last only when
 *  `last`). Returns the progress read after each answer's feedback. */
async function play<C extends { cards: readonly number[] }>(
  el: HTMLElement,
  steps: readonly Step<C>[],
  last = true,
): Promise<string[]> {
  const read: string[] = [];
  for (const [i, { card, pick }] of steps.entries()) {
    expect(shownCodes(el), `card ${i + 1}`).toEqual(codesOf(card));
    click(buttonByText(el, pick));
    await settle();
    expect(status(el), `card ${i + 1}`).not.toBeNull();
    read.push(progress(el) ?? '');
    if (i < steps.length - 1 || last) {
      click(buttonByText(el, 'Continue'));
      await settle();
    }
  }
  return read;
}

const tierStep = (card: BasicDeckCard, wrong = false): Step<BasicDeckCard> => ({
  card,
  pick: TIER_NAMES[wrong ? wrongTier(card.hand) : tierOf(card.hand)],
});
const answerStep = (card: AdvancedDeckCard, wrong = false): Step<AdvancedDeckCard> => ({
  card,
  pick: ANSWER_NAMES[wrong ? (wrongAnswer(card) as Answer) : correctAnswer(card)],
});

it('in a 10-card deck card 2 answered Wrong comes back as card 6 and the progress reads 2 / 11', async () => {
  const S = 1;
  const base = basicDeck(10, S);
  const b = (i: number) => base[i] as BasicDeckCard;
  const retry = retryCard(b(1), S, 0);
  expect(retry.hand).toBe(b(1).hand);

  const el = mount(
    inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} deckSize={10} />),
  );
  await settle();
  expect(progress(el)).toBe('0 / 10');
  const steps = [
    tierStep(b(0)),
    tierStep(b(1), true),
    tierStep(b(2)),
    tierStep(b(3)),
    tierStep(b(4)),
    tierStep(retry),
    ...base.slice(5).map((c) => tierStep(c)),
  ];
  const read = await play(el, steps);

  expect(read[0]).toBe('1 / 10');
  expect(read[1]).toBe('2 / 11');
  expect(read.slice(2)).toStrictEqual(Array.from({ length: 9 }, (_, i) => `${String(i + 3)} / 11`));
  expect(steps).toHaveLength(11);
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('11 / 11');
  expect(shownCodes(el)).toEqual([]);
}, 30_000);

it('in a 10-card deck card 9 answered Wrong gets its retry as card 11 at the end before the summary', async () => {
  const S = 2;
  const base = basicDeck(10, S);
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <BasicDrill seeds={seedsOf(S)} deckSize={10} />));
  await settle();
  const steps = [
    ...base.map((c, i) => tierStep(c, i === 8)),
    tierStep(retryCard(base[8] as BasicDeckCard, S, 0)),
  ];
  expect(steps[10]?.card.hand).toBe(base[8]?.hand);
  const read = await play(el, steps, false);
  expect(read[8]).toBe('9 / 11');
  expect(read[9]).toBe('10 / 11');
  expect(read[10]).toBe('11 / 11');
  const slot = (await store.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck;
  expect(slot.retries).toHaveLength(1);
  expect(slot.retries[0]?.index).toBe(10);
  expect(slot.retries[0]?.key).toBe(cardKey((base[8] as BasicDeckCard).hand, null));

  click(buttonByText(el, 'Continue'));
  await settle();
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('11 / 11');
}, 30_000);

it('a 20-card deck with 7 Wrong cards in its first 12 adds exactly 5 retries and stops at 25', async () => {
  let S = 0;
  while (
    !levelOneDeck(20, S)
      .slice(0, 7)
      .every((c) => wrongAnswer(c) !== undefined)
  )
    S += 1;
  const base = levelOneDeck(20, S);
  const b = (i: number) => base[i] as AdvancedDeckCard;
  const r = (k: number) => retryCard(b(k), S, k);
  const store = createMemoryProgressStore();
  const el = mount(inProvider(store, <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  expect(progress(el)).toBe('0 / 20');

  const steps = [
    ...[0, 1, 2, 3].map((i) => answerStep(b(i), true)),
    ...[0, 1, 2, 3].map((k) => answerStep(r(k))),
    ...[4, 5, 6].map((i) => answerStep(b(i), true)),
    answerStep(b(7)),
    answerStep(r(4)),
    ...base.slice(8).map((c) => answerStep(c)),
  ];
  expect(steps).toHaveLength(25);
  const read = await play(el, steps);
  expect(read).toStrictEqual([
    '1 / 21',
    '2 / 22',
    '3 / 23',
    '4 / 24',
    '5 / 24',
    '6 / 24',
    '7 / 24',
    '8 / 24',
    ...Array.from({ length: 17 }, (_, i) => `${String(i + 9)} / 25`),
  ]);
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('25 / 25');
  const answers = await store.readAnswers();
  expect(answers).toHaveLength(25);
  expect(answers.filter((a) => a.retry)).toHaveLength(5);
  const slot = (await store.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck;
  expect(slot.retries.map((x) => x.index)).toStrictEqual([4, 5, 6, 7, 12]);
}, 30_000);

it('a retry answered Wrong again does not come back', async () => {
  const S = 3;
  const base = basicDeck(10, S);
  const first = base[0] as BasicDeckCard;
  const el = mount(
    inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} deckSize={10} />),
  );
  await settle();
  const steps = [
    tierStep(first, true),
    ...base.slice(1, 4).map((c) => tierStep(c)),
    tierStep(retryCard(first, S, 0), true),
    ...base.slice(4).map((c) => tierStep(c)),
  ];
  const read = await play(el, steps);
  expect(read.every((p) => p.endsWith('/ 11'))).toBe(true);
  expect(steps.filter((s) => s.card.hand === first.hand)).toHaveLength(2);
  expect(heading(el)).toBe('Deck complete');
  expect(progress(el)).toBe('11 / 11');
}, 30_000);

it('a retry card shows its grade feedback and the summary lists it marked Retry with its grade', async () => {
  // Advanced.
  let S = 0;
  while (wrongAnswer(levelOneDeck(10, S)[0] as AdvancedDeckCard) === undefined) S += 1;
  const adv = levelOneDeck(10, S);
  const a0 = adv[0] as AdvancedDeckCard;
  let el = mount(
    inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} deckSize={10} />),
  );
  await settle();
  await play(el, [answerStep(a0, true), ...adv.slice(1, 4).map((c) => answerStep(c))]);
  const advRetry = answerStep(retryCard(a0, S, 0));
  await play(el, [advRetry], false);
  expect(status(el)?.textContent).toBe('Correct');
  expect(buttonByText(el, 'Continue')).toBeTruthy();
  click(buttonByText(el, 'Continue'));
  await settle();
  await play(
    el,
    adv.slice(4).map((c) => answerStep(c)),
  );
  expect(heading(el)).toBe('Deck complete');
  expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).toContain('Retry cards');
  const chart = chartAnswerText(a0.spot, readCell(a0.spot.seat, a0.spot.situation, a0.hand));
  expect(rowsOf(el, 'ul.retry-cards')).toStrictEqual([
    {
      tag: 'Retry',
      hand: a0.hand,
      spot: spotText(a0.spot),
      grade: 'Correct',
      answer: ANSWER_NAMES[correctAnswer(a0)],
      chart,
    },
  ]);
  expect(rowsOf(el, 'ul.wrong-cards').map((row) => row.hand)).toStrictEqual([a0.hand]);

  // Basic.
  const B = 4;
  const basic = basicDeck(10, B);
  const b0 = basic[0] as BasicDeckCard;
  el = mount(
    inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(B)} deckSize={10} />),
  );
  await settle();
  await play(el, [
    tierStep(b0, true),
    ...basic.slice(1, 4).map((c) => tierStep(c)),
    tierStep(retryCard(b0, B, 0)),
    ...basic.slice(4).map((c) => tierStep(c)),
  ]);
  const tier = TIER_NAMES[tierOf(b0.hand)];
  expect(rowsOf(el, 'ul.retry-cards')).toStrictEqual([
    { tag: 'Retry', hand: b0.hand, grade: 'Correct', answer: tier, chart: tier },
  ]);
  const row = el.querySelector('ul.retry-cards li');
  expect(row?.textContent).toContain('Your pick:');
  expect(row?.textContent).toContain("Hand's tier:");
  expect(rowsOf(el, 'ul.wrong-cards').map((r) => r.hand)).toStrictEqual([b0.hand]);
}, 30_000);

/** A Basic AA record of deck 'deck-1-1': `tier`, `answerMs`, `retry`. */
const aaRecord = (tier: Tier, answerMs: number, retry = false): AnswerRecord =>
  buildAnswerRecord({
    mode: 'basic',
    hand: 'AA',
    cards: dealBasicCard(createRandom(answerMs), 'AA').cards,
    spot: null,
    answer: tier,
    answerMs,
    answeredAt: T,
    deckId: 'deck-1-1',
    lessonId: null,
    retry,
  });

it('a deck with 9 Correct and 1 Wrong whose retry is Wrong in 9.0 s reads 90.0% and a median of 1.0 s with the retry listed separately', () => {
  const wrong = wrongTier('AA');
  expect(gradeBasic('AA', wrong)).toStrictEqual({ grade: 'wrong', major: false });
  const records = [
    aaRecord('premium', 1000),
    aaRecord(wrong, 1000),
    aaRecord(wrong, 9000, true),
    ...Array.from({ length: 8 }, () => aaRecord('premium', 1000)),
  ];
  let el = mount(
    <DeckSummary answered={11} total={11} records={records} onAnother={() => undefined} />,
  );
  expect(progress(el)).toBe('11 / 11');
  expect(figure(el, 'Accuracy')).toBe('90.0% (0 Acceptable)');
  expect(figure(el, 'Correct')).toBe('9');
  expect(figure(el, 'Acceptable')).toBe('0');
  expect(figure(el, 'Wrong')).toBe('1');
  expect(figure(el, 'Major')).toBe('0');
  expect(figure(el, 'Median answer time')).toBe('1.0 s');
  expect(rowsOf(el, 'ul.wrong-cards')).toHaveLength(1);
  const retryRows = rowsOf(el, 'ul.retry-cards');
  expect(retryRows).toHaveLength(1);
  expect(retryRows[0]).toMatchObject({ tag: 'Retry', hand: 'AA', grade: 'Wrong' });

  // Discriminating: counting the retries would give a median of 5.0 s.
  const mixed = [
    ...Array.from({ length: 5 }, () => aaRecord('premium', 1000)),
    ...Array.from({ length: 5 }, () => aaRecord('premium', 9000, true)),
  ];
  el = mount(<DeckSummary answered={10} total={10} records={mixed} onAnother={() => undefined} />);
  expect(figure(el, 'Median answer time')).toBe('1.0 s');
  expect(figure(el, 'Correct')).toBe('5');
  expect(rowsOf(el, 'ul.retry-cards')).toHaveLength(5);
});

it('a retry answered Correct leaves the card in box 1 with the same due time', async () => {
  const S = 5;
  const base = basicDeck(10, S);
  const first = base[0] as BasicDeckCard;
  const factory = new IDBFactory();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <Probe />
      <BasicDrill seeds={seedsOf(S)} deckSize={10} />
    </StorageGate>,
  );
  await settle();
  await play(el, [tierStep(first, true), ...base.slice(1, 4).map((c) => tierStep(c))]);
  const key = cardKey(first.hand, null);
  const missed = { box: 1, dueAt: T, answeredAt: T };
  expect(session.schedules.get(key)).toStrictEqual(missed);

  vi.mocked(Date.now).mockReturnValue(T + 60_000);
  await play(el, [tierStep(retryCard(first, S, 0))], false);
  await settle();

  const reader = openProgressStore(factory);
  const schedules = await reader.readEntries('schedules');
  const answers = await reader.readAnswers();
  reader.close();
  expect(schedules.get(key)).toStrictEqual(missed);
  expect(session.schedules.get(key)).toStrictEqual(missed);
  expect(answers).toHaveLength(5);
  expect(answers[4]).toMatchObject({
    hand: first.hand,
    retry: true,
    grade: 'correct',
    answeredAt: T + 60_000,
  });
}, 30_000);

it('a level-1 retry answered Correct is stored flagged and leaves level 2 locked for the next deck', async () => {
  // 45 counted level-1 Correct answers (Q-4).
  const earlier = Array.from({ length: 45 }, (_, i) =>
    buildAnswerRecord({
      mode: 'advanced',
      hand: 'AA',
      cards: dealBasicCard(createRandom(i), 'AA').cards,
      spot: { seat: 'UTG', situation: 'unopened' },
      answer: 'raise',
      answerMs: 1000,
      answeredAt: T - 100_000 + i,
      deckId: 'deck-1-1',
      lessonId: null,
    }),
  );
  expect(earlier.every((r) => r.grade === 'correct')).toBe(true);
  let S = 0;
  while (wrongAnswer(levelOneDeck(10, S)[0] as AdvancedDeckCard) === undefined) S += 1;
  // The next deck's seed would deal a level-2 card if level 2 were unlocked.
  const hasLevelTwo = (seed: number) =>
    buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1, 2], now: T, seed }).some(
      (c) => c.spot.situation !== 'unopened',
    );
  let N = 1000;
  while (!hasLevelTwo(N)) N += 1;

  const store = createMemoryProgressStore();
  const tree = (key: string, child: ReactNode) => (
    <StoredProgressProvider store={store} answers={earlier} schedules={new Map()}>
      <Probe />
      <div key={key}>{child}</div>
    </StoredProgressProvider>
  );
  const el = mount(tree('first', <AdvancedDrill seeds={seedsOf(S)} deckSize={10} />));
  await settle();
  const base = levelOneDeck(10, S);
  const a0 = base[0] as AdvancedDeckCard;
  await play(el, [
    answerStep(a0, true),
    ...base.slice(1, 4).map((c) => answerStep(c)),
    answerStep(retryCard(a0, S, 0)),
  ]);

  const stored = await store.readAnswers();
  expect(stored).toHaveLength(5);
  expect(stored[4]).toMatchObject({ hand: a0.hand, retry: true, grade: 'correct' });
  expect(stored.slice(0, 4).every((r) => !r.retry)).toBe(true);
  expect(session.answers).toHaveLength(50);
  expect(countedAnswers(session.answers)).toHaveLength(49);
  expect(unlockedLevels(session.answers)).toStrictEqual([1]);
  // Counting the retry would fill the window with 49 of 50 credited and unlock level 2.
  expect(unlockedLevels(session.answers.map((r) => ({ ...r, retry: false })))).toStrictEqual([
    1, 2,
  ]);

  act(() => root?.render(tree('second', <AdvancedDrill seeds={seedsOf(N)} />)));
  await settle();
  click(buttonByText(el, 'Yes, discard it'));
  await settle();
  const slot = (await store.readSlot('unfinishedDeck')) as unknown as UnfinishedDeck;
  expect(slot.deckId).toBe(startDeckRecord('advanced', 20, T, N).id);
  expect(slot.cards).toHaveLength(20);
  for (const card of slot.cards) expect(card.key).toMatch(/^adv:[^:]+:unopened:[^:]+$/);
}, 30_000);
