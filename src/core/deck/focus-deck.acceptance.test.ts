import { afterEach, expect, it, vi } from 'vitest';
import type { SpotId } from '../chart/chart';
import { focusFilterFrom } from '../focus/focus-filter';
import { cardKey, type CardSchedule } from '../schedule/schedule';
import { buildFocusDeck } from './deck';
import { deckRecordsFrom } from './deck-history';
import { startDeckRecord, unfinishedDeckOf } from './deck-record';
import { cardsLeft, resumableDeck } from './resume';

// TASK-7.12 AC#1, AC#2, AC#6: Focus decks deal only cards that pass the filter, pick filtered spots uniformly, and a
// stored filter with an unknown seat group reads as no seat-group filter.

const T = 1767225600000;
const S = 4242;

afterEach(() => {
  vi.restoreAllMocks();
});

const spotName = (spot: SpotId) => `${spot.seat} ${spot.situation}`;

it('a Late level 3 Focus deck includes the due BTN raise cards and no due CO limpers or UTG+1 raise cards', () => {
  const spots: SpotId[] = [
    { seat: 'BTN', situation: 'raise' },
    { seat: 'CO', situation: 'limpers' },
    { seat: 'UTG+1', situation: 'raise' },
  ];
  const schedules = new Map<string, CardSchedule>();
  for (const spot of spots) {
    for (const hand of ['AA', 'KK', 'QQ']) {
      schedules.set(cardKey(hand, spot), { box: 1, dueAt: T - 1, answeredAt: T - 1 });
    }
  }

  const deck = buildFocusDeck(
    { size: 20, schedules, unlocked: [1, 2, 3], now: T, seed: 5 },
    { group: 'late', level: 3 },
  );

  expect(deck).toHaveLength(20);
  const btnRaise = ['AA', 'KK', 'QQ'].map((hand) => cardKey(hand, spots[0] as SpotId));
  expect(
    deck
      .filter((c) => c.origin === 'due')
      .map((c) => c.key)
      .sort(),
  ).toEqual([...btnRaise].sort());
  const excluded = new Set(
    [spots[1], spots[2]].flatMap((spot) =>
      ['AA', 'KK', 'QQ'].map((hand) => cardKey(hand, spot as SpotId)),
    ),
  );
  for (const card of deck) {
    expect(excluded.has(card.key), card.key).toBe(false);
    expect(['CO raise', 'BTN raise'], card.key).toContain(spotName(card.spot));
  }
});

it('1,000 Late Any-level Focus decks deal new cards only in CO or BTN unopened or limpers, each within 20% of the uniform share', () => {
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i < 1000; i++) {
    const deck = buildFocusDeck(
      { size: 20, schedules: new Map(), unlocked: [1, 2], now: T, seed: i },
      { group: 'late', level: 'any' },
    );
    for (const card of deck) {
      expect(card.origin).toBe('new');
      const name = spotName(card.spot);
      counts.set(name, (counts.get(name) ?? 0) + 1);
      total++;
    }
  }
  expect(total).toBe(20_000);
  expect([...counts.keys()].sort()).toEqual(
    ['BTN limpers', 'BTN unopened', 'CO limpers', 'CO unopened'].sort(),
  );
  for (const [name, count] of counts) {
    expect(count, name).toBeGreaterThanOrEqual(4000);
    expect(count, name).toBeLessThanOrEqual(6000);
  }
}, 30_000);

it('a stored Focus filter whose seat group is not a seat group is read as no seat-group filter without throwing', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const record = startDeckRecord('focus', 20, T, S, { group: 'any', level: 1 });
  const cards = buildFocusDeck(
    { size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S },
    { group: 'any', level: 1 },
  );
  const slot = JSON.parse(JSON.stringify(unfinishedDeckOf(record, cards, 3))) as unknown;

  for (const group of ['__proto__', 'Early']) {
    // As read back from storage: plain JSON data with the stored group as a string.
    const stored = JSON.parse(JSON.stringify({ ...record, filter: { group, level: 1 } })) as {
      filter: unknown;
    };
    const { filter } = stored;
    const expected = { ...record, filter: { group: 'any', level: 1 } };

    expect(() => deckRecordsFrom([stored])).not.toThrow();
    expect(deckRecordsFrom([stored]), group).toEqual([expected]);

    const deck = resumableDeck(slot, [stored]);
    expect(deck?.mode, group).toBe('focus');
    expect(deck?.record, group).toEqual(expected);
    expect(deck === null ? -1 : cardsLeft(deck), group).toBe(17);

    const read = focusFilterFrom(filter);
    expect(read, group).toEqual({ group: 'any', level: 1 });
    expect(
      buildFocusDeck({ size: 20, schedules: new Map(), unlocked: [1], now: T, seed: S }, read),
      group,
    ).toHaveLength(20);
  }
  expect(error).not.toHaveBeenCalled();
});
