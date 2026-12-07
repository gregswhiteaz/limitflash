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
import { startDeckRecord, unfinishedDeckOf, type DeckRecord } from '../core/deck/deck-record';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { gradeAdvanced, gradeBasic } from '../core/grade/grade';
import { unlockedLevels } from '../core/level/level';
import { createRandom } from '../core/random/random';
import { buildAnswerRecord, type AnswerRecord } from '../core/record/answer-record';
import type { CardSchedule } from '../core/schedule/schedule';
import { TIER_NAMES, tierOf, type Tier } from '../core/tier/tier';
import { createAppStorage } from '../storage/app-storage';
import { createMemoryProgressStore } from '../storage/memory-store';
import { openProgressStore, type ProgressStore } from '../storage/progress-store';
import { AdvancedDrill } from './AdvancedDrill';
import { App } from './App';
import { BasicDrill } from './BasicDrill';
import { DeckSummary } from './deck-view';
import type { RouteEntry } from './routes';
import { StorageGate } from './StorageGate';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext, StoredProgressProvider } from './stored-progress';

// TASK-7.4 AC#1–AC#8: the deck summary and the finished deck record.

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

/** The summary's figure under `term`. */
const figure = (el: HTMLElement, term: string) =>
  [...el.querySelectorAll('dl.deck-summary dt')].find((dt) => dt.textContent === term)
    ?.nextElementSibling?.textContent;
/** Each Wrong row's `[data-part]` texts. */
const wrongRows = (el: HTMLElement) =>
  [...el.querySelectorAll('ul.wrong-cards li')].map((li) =>
    Object.fromEntries(
      [...li.querySelectorAll('[data-part]')].map((n) => [
        n.getAttribute('data-part'),
        n.textContent,
      ]),
    ),
  );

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

function inProvider(store: ProgressStore, child: ReactNode): ReactNode {
  return (
    <StoredProgressProvider store={store} answers={[]} schedules={new Map()}>
      <Probe />
      {child}
    </StoredProgressProvider>
  );
}

const levelOneDeck = (seed: number) =>
  buildAdvancedDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed });
const correctAnswer = (card: AdvancedDeckCard): Answer =>
  chartAnswer(card.spot, readCell(card.spot.seat, card.spot.situation, card.hand)).answer;

/** Plays the shown Advanced deck card by card in played order (TASK-7.5 retries included), checking each card is
 *  `deck`'s or its retry's, then continues each. A base card is answered with `pick` (`i` = its base index), a retry
 *  card with its chart answer. */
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
    const graded = gradeAdvanced(card.spot, card.hand, answer);
    retries = addRetry(deck, retries, at, isWrong(graded), seed);
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

async function playBasic(
  el: HTMLElement,
  deck: readonly BasicDeckCard[],
  seed: number,
  pick: (card: BasicDeckCard) => Tier,
): Promise<void> {
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  for (let at = 0; at < deck.length + retries.length; at++) {
    const card = playedCards(deck, retries)[at] as BasicDeckCard;
    const isRetry = retries.some((r) => r.index === at);
    expect(shownCodes(el), `card ${at}`).toEqual(codesOf(card));
    const tier = isRetry ? tierOf(card.hand) : pick(card);
    click(buttonByText(el, TIER_NAMES[tier]));
    await settle();
    retries = addRetry(deck, retries, at, isWrong(gradeBasic(card.hand, tier)), seed);
    click(buttonByText(el, 'Continue'));
    await settle();
  }
}

type Role = 'acceptable' | 'major' | 'wrong';

/** A legal answer of `card` with the role's grade, if any. */
function answerFor(card: AdvancedDeckCard, role: Role): Answer | undefined {
  return legalAnswers(card.spot).find((a) => {
    const g = gradeAdvanced(card.spot, card.hand, a);
    if (role === 'acceptable') return g.grade === 'acceptable';
    return g.grade === 'wrong' && g.major === (role === 'major');
  });
}

/** Distinct deck cards for each role, as card index → answer; undefined when the deck has none. */
function assignRoles(
  deck: readonly AdvancedDeckCard[],
  roles: readonly Role[],
  used: ReadonlyMap<number, Answer> = new Map(),
): ReadonlyMap<number, Answer> | undefined {
  const [role, ...rest] = roles;
  if (role === undefined) return used;
  for (const [i, card] of deck.entries()) {
    const answer = used.has(i) ? undefined : answerFor(card, role);
    if (answer === undefined) continue;
    const found = assignRoles(deck, rest, new Map(used).set(i, answer));
    if (found) return found;
  }
  return undefined;
}

it('an Advanced deck with 15 Correct 2 Acceptable and 3 Wrong of which 1 Major reads 85.0% with 2 Acceptable and those counts', async () => {
  const roles: Role[] = ['acceptable', 'acceptable', 'major', 'wrong', 'wrong'];
  let S = 0;
  let plan = assignRoles(levelOneDeck(S), roles);
  while (plan === undefined && S < 10_000) {
    S += 1;
    plan = assignRoles(levelOneDeck(S), roles);
  }
  expect(S).toBeLessThan(10_000);
  const picks = plan as ReadonlyMap<number, Answer>;

  const el = mount(inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  await playAdvanced(el, levelOneDeck(S), S, (card, i) => picks.get(i) ?? correctAnswer(card));

  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(figure(el, 'Accuracy')).toBe('85.0% (2 Acceptable)');
  expect(figure(el, 'Correct')).toBe('15');
  expect(figure(el, 'Acceptable')).toBe('2');
  expect(figure(el, 'Wrong')).toBe('3');
  expect(figure(el, 'Major')).toBe('1');
  expect(wrongRows(el)).toHaveLength(3);
}, 30_000);

it('a 10-card deck with those answer times reads a median of 1.8 s', () => {
  const times = [2900, 1000, 4000, 1500, 2200, 1200, 3100, 1600, 2000, 1400];
  const records = times.map((answerMs) =>
    buildAnswerRecord({
      mode: 'basic',
      hand: 'AA',
      cards: dealBasicCard(createRandom(answerMs), 'AA').cards,
      spot: null,
      answer: 'premium',
      answerMs,
      answeredAt: T,
      deckId: 'deck-1-1',
      lessonId: null,
    }),
  );
  const el = mount(
    <DeckSummary answered={10} total={10} records={records} onAnother={() => undefined} />,
  );
  expect(figure(el, 'Median answer time')).toBe('1.8 s');
});

it('an Advanced deck lists KQo in LJ unopened answered Call with its spot and chart answer', async () => {
  const isTarget = (c: AdvancedDeckCard) =>
    c.hand === 'KQo' && c.spot.seat === 'LJ' && c.spot.situation === 'unopened';
  let S = 0;
  while (!levelOneDeck(S).some(isTarget) && S < 20_000) S += 1;
  expect(S).toBeLessThan(20_000);

  const el = mount(inProvider(createMemoryProgressStore(), <AdvancedDrill seeds={seedsOf(S)} />));
  await settle();
  await playAdvanced(el, levelOneDeck(S), S, (card) =>
    isTarget(card) ? 'call' : correctAnswer(card),
  );

  const chart = chartAnswerText(
    { seat: 'LJ', situation: 'unopened' },
    readCell('LJ', 'unopened', 'KQo'),
  );
  expect(chart).toBe('Raise');
  expect(wrongRows(el)).toEqual([
    { hand: 'KQo', spot: 'LJ (Middle) unopened', answer: 'Call', chart },
  ]);
}, 30_000);

it('a Basic deck lists AA answered Playable with chart answer Premium and no spot', async () => {
  const basicDeck = (seed: number) =>
    buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed });
  let S = 0;
  while (!basicDeck(S).some((c) => c.hand === 'AA')) S += 1;

  const el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(S)} />));
  await settle();
  await playBasic(el, basicDeck(S), S, (card) =>
    card.hand === 'AA' ? 'playable' : tierOf(card.hand),
  );

  expect(wrongRows(el)).toEqual([{ hand: 'AA', answer: 'Playable', chart: 'Premium' }]);
  const row = el.querySelector('ul.wrong-cards li');
  expect(row?.querySelector('[data-part="spot"]')).toBeNull();
  expect(row?.textContent).toContain('Your pick:');
  expect(row?.textContent).toContain("Hand's tier:");
}, 30_000);

it('a deck with no Wrong answers lists no Wrong card and reads Wrong 0 and Major 0', async () => {
  const el = mount(inProvider(createMemoryProgressStore(), <BasicDrill seeds={seedsOf(31)} />));
  await settle();
  await playBasic(
    el,
    buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 31 }),
    31,
    (card) => tierOf(card.hand),
  );

  expect(el.querySelector('h1')?.textContent).toBe('Deck complete');
  expect(el.querySelector('ul.wrong-cards')).toBeNull();
  expect([...el.querySelectorAll('h2')].map((h) => h.textContent)).not.toContain('Wrong cards');
  expect(el.querySelector('[data-part="hand"]')).toBeNull();
  expect(figure(el, 'Wrong')).toBe('0');
  expect(figure(el, 'Major')).toBe('0');
  expect(figure(el, 'Correct')).toBe('20');
  expect(figure(el, 'Accuracy')).toBe('100.0% (0 Acceptable)');
}, 30_000);

it('from an Advanced summary Another deck starts a new Advanced deck at 0 / 20 and Home shows Home', async () => {
  const firstLegal = (card: AdvancedDeckCard): Answer => legalAnswers(card.spot)[0] as Answer;

  // (a) Another deck.
  const store = createMemoryProgressStore();
  let el = mount(inProvider(store, <AdvancedDrill seeds={seedsOf(41, 42)} />));
  await settle();
  await playAdvanced(el, levelOneDeck(41), 41, firstLegal);
  expect(el.querySelector('dl.deck-summary')).not.toBeNull();
  click(buttonByText(el, 'Another deck'));
  await settle();

  expect(el.querySelector('h1')?.textContent).toBe('Advanced drill');
  expect(el.querySelector('.deck-progress')?.textContent).toBe('0 / 20');
  const next = buildAdvancedDeck({
    size: 20,
    schedules: session.schedules,
    unlocked: unlockedLevels(session.answers),
    now: T,
    seed: 42,
  })[0] as AdvancedDeckCard;
  expect(shownCodes(el)).toEqual(codesOf(next));
  expect(el.querySelector('dl.deck-summary')).toBeNull();
  const decks = (await store.readDecks()) as unknown as DeckRecord[];
  expect(decks.map((d) => [d.id, d.status])).toEqual([
    ['deck-1767225600000-41', 'finished'],
    ['deck-1767225600000-42', 'in-progress'],
  ]);

  // (b) Home.
  const seeds = seedsOf(43);
  const routes: readonly RouteEntry[] = [
    {
      id: 'advanced',
      label: 'Advanced drill',
      path: '/advanced',
      order: 3,
      Screen: () => <AdvancedDrill seeds={seeds} />,
    },
  ];
  history.replaceState(null, '', '/#/advanced');
  el = mount(inProvider(createMemoryProgressStore(), <App routes={routes} />));
  await settle();
  await playAdvanced(el, levelOneDeck(43), 43, firstLegal);
  click([...el.querySelectorAll('a')].find((a) => a.textContent === 'Home'));
  await settle();
  expect(location.hash).toBe('#/');
  expect(el.querySelector('h1')?.textContent).toBe('LimitFlash');
}, 30_000);

it('continuing the last card sets the deck record to finished with its end time', async () => {
  const factory = new IDBFactory();
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(51)} />
    </StorageGate>,
  );
  await settle();
  const deck = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 51 });
  const record = startDeckRecord('basic', 20, T, 51);
  const readBack = async () => {
    const reader = openProgressStore(factory);
    const decks = await reader.readDecks();
    const slot = await reader.readSlot('unfinishedDeck');
    reader.close();
    return { decks, slot };
  };

  for (const [i, card] of deck.entries()) {
    click(buttonByText(el, TIER_NAMES[tierOf(card.hand)]));
    await settle();
    if (i < 19) {
      click(buttonByText(el, 'Continue'));
      await settle();
    }
  }
  await settle();
  expect((await readBack()).decks).toEqual([record]);

  vi.mocked(Date.now).mockReturnValue(T + 60_000);
  click(buttonByText(el, 'Continue'));
  await settle();
  const after = await readBack();
  expect(after.decks).toEqual([{ ...record, status: 'finished', endedAt: T + 60_000 }]);
  expect(after.slot).toEqual(unfinishedDeckOf(record, deck, 20));
}, 30_000);

it('40 finished deck records are kept unchanged across a relaunch and 3 more decks', async () => {
  const factory = new IDBFactory();
  const seeding = openProgressStore(factory);
  const written: DeckRecord[] = [];
  for (let k = 1; k <= 40; k++) {
    const startedAt = T - k * 3_600_000;
    const record: DeckRecord = {
      ...startDeckRecord(k % 2 === 0 ? 'basic' : 'advanced', 20, startedAt, k),
      status: 'finished',
      endedAt: startedAt + 600_000,
    };
    expect(record.id).toBe(`deck-${String(startedAt)}-${String(k)}`);
    written.push(record);
    await seeding.putDeck(record);
  }
  seeding.close();

  // The first launch, then the app is closed.
  const first = openProgressStore(factory);
  mount(
    <StorageGate storage={createAppStorage(first)}>
      <h1>LimitFlash</h1>
    </StorageGate>,
  );
  await settle();
  cleanup();
  first.close();

  // The relaunch: 3 Basic decks, each next one through Another deck.
  const el = mount(
    <StorageGate storage={createAppStorage(openProgressStore(factory))}>
      <BasicDrill seeds={seedsOf(61, 62, 63)} />
    </StorageGate>,
  );
  await settle();
  for (let d = 0; d < 3; d++) {
    if (d > 0) {
      click(buttonByText(el, 'Another deck'));
      await settle();
    }
    for (let i = 0; i < 20; i++) {
      const [a = '', b = ''] = shownCodes(el) as string[];
      const suited = a.charAt(1) === b.charAt(1) ? 's' : 'o';
      const hand = a.charAt(0) + b.charAt(0) + (a.charAt(0) === b.charAt(0) ? '' : suited);
      click(buttonByText(el, TIER_NAMES[tierOf(hand)]));
      await settle();
      click(buttonByText(el, 'Continue'));
      await settle();
    }
    expect(el.querySelector('dl.deck-summary'), `deck ${d}`).not.toBeNull();
  }
  await settle();

  const reader = openProgressStore(factory);
  const decks = (await reader.readDecks()) as unknown as DeckRecord[];
  const answers = await reader.readAnswers();
  reader.close();
  expect(decks).toHaveLength(43);
  for (const record of written) {
    expect(decks.find((d) => d.id === record.id)).toEqual(record);
  }
  const added = decks.filter((d) => !written.some((w) => w.id === d.id));
  expect(added.map((d) => d.id).sort()).toEqual(
    [61, 62, 63].map((seed) => `deck-${String(T)}-${String(seed)}`),
  );
  for (const record of added) {
    expect(record.status).toBe('finished');
    expect(record.endedAt).toBe(T);
  }
  expect(answers).toHaveLength(60);
}, 30_000);
