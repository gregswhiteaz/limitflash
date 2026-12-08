import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { priorActionFor } from '../deal/advanced-card';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { dealBasicCard } from '../deal/basic-deal';
import { createRandom } from '../random/random';
import { cardKey } from '../schedule/schedule';
import {
  buildAdvancedDeck,
  buildBasicDeck,
  buildFocusDeck,
  type AdvancedDeckCard,
  type BasicDeckCard,
} from './deck';
import { DEFAULT_FOCUS_FILTER } from '../focus/focus-filter';
import { isDeckRecord } from './deck-history';
import { startDeckRecord, unfinishedDeckOf, type DeckRecord } from './deck-record';
import {
  cardsLeft,
  resumableDeck,
  resumableOf,
  unfinishedDeckText,
  type ResumableDeck,
} from './resume';
import { addRetry, MAX_RETRIES, playedCards, type DeckRetry } from './retry';

// TASK-7.6 SPEC-07: slot validation and rebuild rules (R1, R2, A-6 as amended by DEV-1).

const T = 1767225600000;
const S = 4242;

let error: ReturnType<typeof vi.spyOn>;

beforeEach(() => {
  error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  vi.restoreAllMocks();
});

type Json = Record<string, unknown>;
const json = (value: unknown): Json => structuredClone(value) as Json;
const withoutOrigin = <C extends { origin: unknown }>(card: C) => ({ ...card, origin: undefined });

const basicRecord = startDeckRecord('basic', 20, T, S);
const basicCards = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: S });
/** Cards 1 and 3 Wrong: retries at played indexes 5 and 7. */
const basicRetries = addRetry(basicCards, addRetry(basicCards, [], 1, true, S), 3, true, S);
const basicSlot = () => json(unfinishedDeckOf(basicRecord, basicCards, 4, basicRetries));

const advancedRecord = startDeckRecord('advanced', 10, T, S);
const advancedCards = buildAdvancedDeck({
  size: 10,
  schedules: new Map(),
  unlocked: [1, 2, 3, 4, 5],
  now: T,
  seed: S,
});
const advancedRetries = addRetry(advancedCards, [], 0, true, S);
const advancedSlot = () =>
  json(unfinishedDeckOf(advancedRecord, advancedCards, 2, advancedRetries));

/** The Basic slot with `change` applied to a copy, and its record. */
function basicWith(change: (slot: Json, record: Json) => void): [Json, Json[]] {
  const slot = basicSlot();
  const record = json(basicRecord);
  change(slot, record);
  return [slot, [record]];
}

const cardsOf = (slot: Json) => slot.cards as Json[];
const retriesOf = (slot: Json) => slot.retries as Json[];

it('a valid Basic slot with retries rebuilds the same deck, origin resumed, with its seed and position', () => {
  const deck = resumableDeck(basicSlot(), [json(basicRecord)]);
  expect(deck).not.toBeNull();
  const resumed = deck as Extract<ResumableDeck, { mode: 'basic' }>;
  expect(resumed.mode).toBe('basic');
  expect(resumed.record).toEqual(basicRecord);
  expect(resumed.seed).toBe(S);
  expect(resumed.position).toBe(4);
  expect(resumed.cards.map(withoutOrigin)).toEqual(basicCards.map(withoutOrigin));
  expect(resumed.cards.every((c) => c.origin === 'resumed')).toBe(true);
  expect(resumed.retries.map((r) => ({ ...r, card: withoutOrigin(r.card) }))).toEqual(
    basicRetries.map((r) => ({ ...r, card: withoutOrigin(r.card) })),
  );
  expect(playedCards(resumed.cards, resumed.retries).map((c) => c.cards)).toEqual(
    playedCards(basicCards, basicRetries).map((c) => c.cards),
  );
  expect(cardsLeft(resumed)).toBe(22 - 4);
  expect(error).not.toHaveBeenCalled();
});

it('a valid Advanced slot with a retry rebuilds spots and prior actions', () => {
  const deck = resumableDeck(advancedSlot(), [
    json(startDeckRecord('basic', 20, T, 1)),
    json(advancedRecord),
  ]);
  expect(deck?.mode).toBe('advanced');
  const resumed = deck as Extract<ResumableDeck, { mode: 'advanced' }>;
  expect(resumed.cards.map(withoutOrigin)).toEqual(advancedCards.map(withoutOrigin));
  expect(resumed.retries.map((r) => ({ ...r, card: withoutOrigin(r.card) }))).toEqual(
    advancedRetries.map((r) => ({ ...r, card: withoutOrigin(r.card) })),
  );
  // The spot is the DRILLABLE_SPOTS object itself.
  for (const card of resumed.cards) expect(DRILLABLE_SPOTS).toContain(card.spot);
  expect(resumed.seed).toBe(S);
  expect(cardsLeft(resumed)).toBe(11 - 2);
  // Continuing adds retries with the next ordinal, as an uninterrupted run would.
  expect(addRetry(resumed.cards, resumed.retries, 2, true, S).at(-1)?.card.cards).toEqual(
    addRetry(advancedCards, advancedRetries, 2, true, S).at(-1)?.card.cards,
  );
});

it('DEV-1: a real BB re-raise prior of more than 9 entries with seats repeating validates', () => {
  const spot = DRILLABLE_SPOTS.find((s) => s.seat === 'BB' && s.situation === 're-raise') as SpotId;
  let seed = 0;
  while (priorActionFor(spot, createRandom(seed)).length < 12) seed += 1;
  const prior = priorActionFor(spot, createRandom(seed));
  expect(prior).toHaveLength(12);
  const order = prior.map((a) => SEATS.indexOf(a.seat));
  expect(order.some((seat, i) => i > 0 && seat <= (order[i - 1] as number))).toBe(true);

  const card: AdvancedDeckCard = {
    spot,
    hand: 'AKo',
    cards: dealBasicCard(createRandom(1), 'AKo').cards,
    prior,
    key: cardKey('AKo', spot),
    origin: 'new',
  };
  const record = startDeckRecord('advanced', 10, T, S);
  const cards = [card, ...advancedCards.filter((c) => c.key !== card.key).slice(0, 9)];
  const deck = resumableDeck(json(unfinishedDeckOf(record, cards, 1)), [json(record)]);
  expect(deck).not.toBeNull();
  expect((deck?.cards[0] as AdvancedDeckCard).prior).toEqual(prior);
  expect(error).not.toHaveBeenCalled();
});

const INVALID: readonly [string, (slot: Json, record: Json) => void][] = [
  ['cards not an array', (slot) => Object.assign(slot, { cards: 'x' })],
  ['extra slot key', (slot) => Object.assign(slot, { extra: 1 })],
  ['missing slot key', (slot) => delete slot.position],
  ['schemaVersion 2', (slot) => Object.assign(slot, { schemaVersion: 2 })],
  ['mode of another record', (slot) => Object.assign(slot, { mode: 'focus' })],
  ['unknown mode', (slot) => Object.assign(slot, { mode: 'lesson' })],
  ['malformed deck id', (slot) => Object.assign(slot, { deckId: 'deck-x-1' })],
  [
    'seed above MAX_SEED',
    (slot) => Object.assign(slot, { deckId: `deck-${String(T)}-4294967296` }),
  ],
  ['record missing', (slot) => Object.assign(slot, { deckId: `deck-${String(T)}-1` })],
  ['record of the other mode', (_, record) => Object.assign(record, { mode: 'advanced' })],
  ['mismatched startedAt', (_, record) => Object.assign(record, { startedAt: T + 1 })],
  ['record with an extra key', (_, record) => Object.assign(record, { extra: 1 })],
  ['record size 25', (_, record) => Object.assign(record, { size: 25 })],
  ['in-progress record with an end time', (_, record) => Object.assign(record, { endedAt: T })],
  ['unknown record status', (_, record) => Object.assign(record, { status: 'paused' })],
  ['no cards', (slot) => Object.assign(slot, { cards: [], retries: [], position: 0 })],
  ['more cards than the record size', (_, record) => Object.assign(record, { size: 10 })],
  ['duplicate card keys', (slot) => cardsOf(slot).splice(1, 1, cardsOf(slot)[0] as Json)],
  ['key basic:AKx', (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AKx' })],
  [
    'an Advanced key in a Basic deck',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'adv:UTG:unopened:AA' }),
  ],
  ['extra card key', (slot) => Object.assign(cardsOf(slot)[0] as Json, { origin: 'new' })],
  ['card codes not an array', (slot) => Object.assign(cardsOf(slot)[0] as Json, { cards: 'AhKh' })],
  [
    'codes Ah Kh for AKo',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AKo', cards: ['Ah', 'Kh'] }),
  ],
  [
    'codes Kh Ah for AKo',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AKo', cards: ['Kh', 'Ad'] }),
  ],
  [
    'codes Ah Kd for AKs',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AKs', cards: ['Ah', 'Kd'] }),
  ],
  [
    'duplicate codes',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AA', cards: ['Ah', 'Ah'] }),
  ],
  [
    'code 1h',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AA', cards: ['Ah', '1h'] }),
  ],
  [
    'a Basic card with a prior',
    (slot) => Object.assign(cardsOf(slot)[0] as Json, { prior: [{ seat: 'UTG', kind: 'fold' }] }),
  ],
  ['retries descending', (slot) => retriesOf(slot).reverse()],
  [
    'retry index equal to the previous',
    (slot) => Object.assign(retriesOf(slot)[1] as Json, { index: 5 }),
  ],
  ['retry index 0', (slot) => Object.assign(retriesOf(slot)[0] as Json, { index: 0 })],
  ['retry index >= total', (slot) => Object.assign(retriesOf(slot)[1] as Json, { index: 22 })],
  ['retry index 1.5', (slot) => Object.assign(retriesOf(slot)[0] as Json, { index: 1.5 })],
  [
    `${String(MAX_RETRIES + 1)} retries`,
    (slot) => {
      const extra = retriesOf(slot)
        .slice(0, 2)
        .map((r) => ({ ...r }));
      retriesOf(slot).push(...extra, ...extra.slice(0, 2));
      retriesOf(slot).forEach((r, i) => Object.assign(r, { index: 2 + i }));
    },
  ],
  [
    'a retry key not in the deck',
    (slot) => {
      const hand = ['AA', 'KK', 'QQ', 'AKs', 'AKo'].find(
        (h) => !basicCards.some((c) => c.hand === h),
      ) as string;
      const absent = { ...dealBasicCard(createRandom(1), hand), key: cardKey(hand, null) };
      const [card] = cardsOf(
        json(unfinishedDeckOf(basicRecord, [{ ...absent, origin: 'new' }], 0)),
      );
      Object.assign(retriesOf(slot)[0] as Json, card);
    },
  ],
  ['retry without index', (slot) => delete (retriesOf(slot)[0] as Json).index],
  ['retries not an array', (slot) => Object.assign(slot, { retries: {} })],
  ['position 1.5', (slot) => Object.assign(slot, { position: 1.5 })],
  ['position -1', (slot) => Object.assign(slot, { position: -1 })],
  ['position above total', (slot) => Object.assign(slot, { position: 23 })],
];

it('the hands the invalid cases set are not in the Basic deck, so each case breaks one rule', () => {
  for (const hand of ['AA', 'AKs', 'AKo']) {
    expect(basicCards.some((c) => c.hand === hand)).toBe(false);
  }
  expect(resumableDeck(...basicWith(() => undefined))).not.toBeNull();
});

it.each(INVALID)('null and one fixed log for a slot with %s', (_, change) => {
  expect(resumableDeck(...basicWith(change))).toBeNull();
  expect(error).toHaveBeenCalledExactlyOnceWith('Unfinished deck could not be resumed');
});

it('null without a log for a valid slot that is not resumable', () => {
  const cases: [unknown, unknown[]][] = [
    [undefined, []],
    basicWith((slot) => Object.assign(slot, { position: 0 })),
    basicWith((slot) => Object.assign(slot, { position: 22 })),
    basicWith((_, record) => Object.assign(record, { status: 'finished', endedAt: T })),
    basicWith((_, record) => Object.assign(record, { status: 'discarded', endedAt: T })),
  ];
  for (const [slot, decks] of cases) expect(resumableDeck(slot, decks)).toBeNull();
  expect(error).not.toHaveBeenCalled();
});

it('null for a non-object slot, two records with the deck id and a record that is not an object', () => {
  for (const slot of [null, 'slot', 42, [], [basicSlot()]]) {
    expect(resumableDeck(slot, [json(basicRecord)])).toBeNull();
  }
  const [slot, [record]] = basicWith(() => undefined);
  expect(resumableDeck(slot, [record, json(record)])).toBeNull();
  expect(resumableDeck(slot, [null, 'deck', 7])).toBeNull();
  expect(resumableDeck(slot, [[record]])).toBeNull();
});

const PRIOR_INVALID: readonly [string, unknown][] = [
  ['an unknown seat', { seat: 'UTG+2', kind: 'fold' }],
  ['an unknown kind', { seat: 'UTG', kind: 'shove' }],
  ['an extra key', { seat: 'UTG', kind: 'fold', amount: 2 }],
  ['a missing key', { seat: 'UTG' }],
  ['a non-object', 'UTG fold'],
];

it.each(PRIOR_INVALID)('null for an Advanced prior entry with %s', (_, entry) => {
  const slot = advancedSlot();
  (cardsOf(slot)[0]?.prior as unknown[]).push(entry);
  expect(resumableDeck(slot, [json(advancedRecord)])).toBeNull();
  expect(error).toHaveBeenCalledOnce();
});

it('null for an Advanced prior of 13 entries and for a prior that is not an array', () => {
  let slot = advancedSlot();
  Object.assign(cardsOf(slot)[0] as Json, {
    prior: Array.from({ length: 13 }, () => ({ seat: 'UTG', kind: 'fold' })),
  });
  expect(resumableDeck(slot, [json(advancedRecord)])).toBeNull();
  slot = advancedSlot();
  Object.assign(cardsOf(slot)[0] as Json, { prior: {} });
  expect(resumableDeck(slot, [json(advancedRecord)])).toBeNull();
  slot = advancedSlot();
  Object.assign(cardsOf(slot)[0] as Json, { key: 'basic:AA', cards: ['Ah', 'Ad'], prior: [] });
  expect(resumableDeck(slot, [json(advancedRecord)])).toBeNull();
});

/** A seeded arbitrary JSON value up to `depth` levels deep. */
function arbitrary(random: ReturnType<typeof createRandom>, depth: number): unknown {
  const pick = random.int(depth > 0 ? 9 : 6);
  switch (pick) {
    case 0:
      return null;
    case 1:
      return random.int(2) === 0;
    case 2:
      return random.int(100) - 50;
    case 3:
      return random.int(1000) / 7;
    case 4:
      return ['', 'basic', 'advanced', 'deck-1-1', 'AA', 'Ah'][random.int(6)];
    case 5:
      return undefined;
    case 6:
    case 7:
      return Array.from({ length: random.int(4) }, () => arbitrary(random, depth - 1));
    default:
      return Object.fromEntries(
        ['schemaVersion', 'deckId', 'mode', 'cards', 'position', 'retries', 'key', 'index']
          .filter(() => random.int(2) === 0)
          .map((k) => [k, arbitrary(random, depth - 1)]),
      );
  }
}

it('never throws on arbitrary JSON or on a valid slot with one field replaced by arbitrary JSON', () => {
  const random = createRandom(7);
  const fields = ['schemaVersion', 'deckId', 'mode', 'cards', 'position', 'retries'];
  for (let i = 0; i < 500; i++) {
    expect(() => resumableDeck(arbitrary(random, 3), [arbitrary(random, 3)])).not.toThrow();
    const [slot, decks] = basicWith((s) => {
      const field = fields[random.int(fields.length)] as string;
      s[field] = arbitrary(random, 3);
    });
    expect(() => resumableDeck(slot, decks)).not.toThrow();
    const advanced = advancedSlot();
    const card = cardsOf(advanced)[random.int(10)] as Json;
    card[['key', 'cards', 'prior'][random.int(3)] as string] = arbitrary(random, 2);
    expect(() => resumableDeck(advanced, [json(advancedRecord)])).not.toThrow();
  }
});

it('resumableOf is the in-session deck while 1 <= position < total, and cardsLeft counts retries', () => {
  const record: DeckRecord = basicRecord;
  const retries: readonly DeckRetry<BasicDeckCard>[] = basicRetries;
  expect(resumableOf(record, S, basicCards, retries, 0)).toBeNull();
  expect(resumableOf(record, S, basicCards, retries, 22)).toBeNull();
  const deck = resumableOf(record, S, basicCards, retries, 21);
  expect(deck).toEqual({
    mode: 'basic',
    record,
    seed: S,
    cards: basicCards,
    retries,
    position: 21,
  });
  expect(cardsLeft(deck as ResumableDeck)).toBe(1);
  expect(resumableOf(advancedRecord, S, advancedCards, [], 1)?.mode).toBe('advanced');
  expect(cardsLeft(resumableOf(record, S, basicCards, [], 1) as ResumableDeck)).toBe(19);
});

// TASK-7.9 SPEC-08: the words Home's Resume deck and the discard question share.
it('unfinishedDeckText names the mode and the cards left, retries included, singular for one', () => {
  const basic = (retries: readonly DeckRetry<BasicDeckCard>[], position: number) =>
    resumableOf(basicRecord, S, basicCards, retries, position) as ResumableDeck;
  expect(unfinishedDeckText(basic([], 4))).toBe('Basic · 16 cards left');
  expect(unfinishedDeckText(basic(basicRetries, 1))).toBe('Basic · 21 cards left');
  const cards = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1],
    now: T,
    seed: S,
  });
  const record = startDeckRecord('advanced', 20, T, S);
  const retries = addRetry(cards, [], 0, true, S);
  const advanced = resumableOf(record, S, cards, retries, 20) as ResumableDeck;
  expect(unfinishedDeckText(advanced)).toBe('Advanced · 1 card left');
});

// TASK-7.12 SPEC-08: Focus deck records and slots.
it('a Focus slot round-trips through JSON with its filter, and only a Focus record has a filter', () => {
  const filter = { group: 'late', level: 2 } as const;
  const record = startDeckRecord('focus', 20, T, S, filter);
  expect(record).toEqual({ ...startDeckRecord('advanced', 20, T, S), mode: 'focus', filter });
  expect(() => startDeckRecord('focus', 20, T, 1)).toThrow(
    new RangeError('focus deck needs a filter'),
  );
  expect(() => startDeckRecord('basic', 20, T, 1, DEFAULT_FOCUS_FILTER)).toThrow(
    new RangeError('only a focus deck has a filter'),
  );
  expect(isDeckRecord(json(record))).toBe(true);
  expect(isDeckRecord({ ...json(record), extra: 1 })).toBe(false);
  const withoutFilter = json(record);
  delete withoutFilter.filter;
  expect(isDeckRecord(withoutFilter)).toBe(false);
  expect(isDeckRecord({ ...json(startDeckRecord('basic', 20, T, S)), filter })).toBe(false);

  const cards = buildFocusDeck(
    { size: 20, schedules: new Map(), unlocked: [1, 2], now: T, seed: S },
    filter,
  );
  const retries = addRetry(cards, [], 0, true, S);
  const deck = resumableDeck(json(unfinishedDeckOf(record, cards, 20, retries)), [json(record)]);
  expect(deck?.mode).toBe('focus');
  const resumed = deck as Extract<ResumableDeck, { mode: 'focus' }>;
  expect(resumed.record).toEqual(record);
  expect(resumed.cards.map(withoutOrigin)).toEqual(cards.map(withoutOrigin));
  expect(unfinishedDeckText(resumed)).toBe('Focus · 1 card left');

  // A Focus slot needs a Focus record with a filter, and a Focus record needs a Focus slot.
  const slot = json(unfinishedDeckOf(record, cards, 3));
  expect(resumableDeck(slot, [withoutFilter])).toBeNull();
  expect(resumableDeck({ ...slot, mode: 'advanced' }, [json(record)])).toBeNull();
  expect(resumableDeck(slot, [{ ...json(record), filter: 'late' }])?.record.filter).toEqual(
    DEFAULT_FOCUS_FILTER,
  );
  expect(error).toHaveBeenCalledTimes(2);
});
