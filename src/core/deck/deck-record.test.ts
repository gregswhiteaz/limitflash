import { expect, it } from 'vitest';
import { makeCard } from '../cards/cards';
import { buildAdvancedDeck, buildBasicDeck, type BasicDeckCard } from './deck';
import { deckId, startDeckRecord, unfinishedDeckOf } from './deck-record';

const T = 1767225600000;

it('deckId joins the start time and the seed', () => {
  expect(deckId(T, 4242)).toBe('deck-1767225600000-4242');
  expect(deckId(0, 0)).toBe('deck-0-0');
});

it('startDeckRecord is an in-progress record with no end time', () => {
  expect(startDeckRecord('basic', 20, T, 7)).toEqual({
    schemaVersion: 1,
    id: 'deck-1767225600000-7',
    mode: 'basic',
    size: 20,
    startedAt: T,
    endedAt: null,
    status: 'in-progress',
  });
  expect(startDeckRecord('advanced', 20, T, 8).mode).toBe('advanced');
});

it('unfinishedDeckOf keeps the card keys, card codes, prior action and position', () => {
  const record = startDeckRecord('basic', 20, T, 7);
  const aks: BasicDeckCard = {
    hand: 'AKs',
    cards: [makeCard(12, 3), makeCard(11, 3)],
    key: 'basic:AKs',
    origin: 'new',
  };
  const cards = [aks, ...buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 7 })];
  const before = structuredClone(cards);
  const slot = unfinishedDeckOf(record, cards, 3);

  expect(slot.schemaVersion).toBe(1);
  expect(slot.deckId).toBe(record.id);
  expect(slot.mode).toBe('basic');
  expect(slot.position).toBe(3);
  expect(slot.retries).toEqual([]);
  expect(slot.cards).toHaveLength(21);
  expect(slot.cards[0]).toEqual({ key: 'basic:AKs', cards: ['As', 'Ks'], prior: [] });
  expect(slot.cards.map((c) => c.key)).toEqual(cards.map((c) => c.key));
  expect(structuredClone(slot)).toEqual(slot);
  expect(JSON.parse(JSON.stringify(slot))).toEqual(slot);
  expect(cards).toEqual(before);
});

it('unfinishedDeckOf copies an Advanced card prior action as seat and kind', () => {
  const record = startDeckRecord('advanced', 20, T, 9);
  const cards = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1, 2],
    now: T,
    seed: 9,
  });
  const before = structuredClone(cards);
  const slot = unfinishedDeckOf(record, cards, 0);

  expect(slot.mode).toBe('advanced');
  expect(slot.position).toBe(0);
  for (const [i, card] of cards.entries()) {
    expect(slot.cards[i]?.key).toBe(card.key);
    expect(slot.cards[i]?.prior).toEqual(card.prior.map(({ seat, kind }) => ({ seat, kind })));
    expect(slot.cards[i]?.prior).not.toBe(card.prior);
  }
  expect(cards.some((card) => card.prior.length > 0)).toBe(true);
  expect(cards).toEqual(before);
  expect(unfinishedDeckOf(record, cards, 20).position).toBe(20);
});

it('unfinishedDeckOf rejects a position outside 0..cards.length', () => {
  const record = startDeckRecord('basic', 20, T, 7);
  const cards = buildBasicDeck({ size: 20, schedules: new Map(), now: T, seed: 7 });
  for (const position of [-1, 21, 1.5, Number.NaN]) {
    expect(() => unfinishedDeckOf(record, cards, position)).toThrow(
      new RangeError(`Invalid position ${String(position)}`),
    );
  }
});
