import { expect, it } from 'vitest';
import { cardRank, cardSuit, RANK_CHARS, type Card } from '../cards/cards';
import { dealBasicCard } from '../deal/basic-deal';
import { createRandom } from '../random/random';
import { buildAdvancedDeck, buildBasicDeck, type BasicDeckCard } from './deck';
import {
  addRetry,
  isWrong,
  MAX_RETRIES,
  playedCards,
  RETRY_GAP,
  retryCard,
  retrySeed,
  type DeckRetry,
} from './retry';

// TASK-7.5 SPEC-12: placement, cap and suits of retry cards (REQ-023.4, REQ-023.6).

const T = 1767225600000;
const basic = (size: 10 | 20, seed: number) =>
  buildBasicDeck({ size, schedules: new Map(), now: T, seed });

/** Plays `deck` in played order, answering the base cards at `wrong` (base indices) Wrong and every other card
 *  (retries included) not Wrong; returns the retries and the played order. */
function play(deck: readonly BasicDeckCard[], wrong: readonly number[], seed = 7) {
  let retries: readonly DeckRetry<BasicDeckCard>[] = [];
  let base = 0;
  for (let at = 0; at < deck.length + retries.length; at++) {
    const isRetry = retries.some((r) => r.index === at);
    const w = !isRetry && wrong.includes(base);
    if (!isRetry) base++;
    retries = addRetry(deck, retries, at, w, seed);
  }
  return { retries, played: playedCards(deck, retries) };
}

/** The hand class two cards form, higher rank first. */
function classOf([a, b]: readonly [Card, Card]): string {
  const [hi, lo] = cardRank(a) >= cardRank(b) ? [a, b] : [b, a];
  const ranks = (RANK_CHARS[cardRank(hi)] ?? '') + (RANK_CHARS[cardRank(lo)] ?? '');
  if (cardRank(a) === cardRank(b)) return ranks;
  return ranks + (cardSuit(a) === cardSuit(b) ? 's' : 'o');
}

it('the gap is 3 cards and the cap 5 retries', () => {
  expect(RETRY_GAP).toBe(3);
  expect(MAX_RETRIES).toBe(5);
});

it('a Wrong card 2 of 10 comes back as card 6; card 9 comes back as card 11', () => {
  const deck = basic(10, 1);
  const two = play(deck, [1]);
  expect(two.retries.map((r) => r.index)).toStrictEqual([5]);
  expect(two.played).toHaveLength(11);
  expect(two.played.slice(0, 5)).toStrictEqual(deck.slice(0, 5));
  expect(two.played[5]).toStrictEqual(retryCard(deck[1] as BasicDeckCard, 7, 0));
  expect(two.played.slice(6)).toStrictEqual(deck.slice(5));

  const nine = play(deck, [8]);
  expect(nine.retries.map((r) => r.index)).toStrictEqual([10]);
  expect(nine.played[9]).toStrictEqual(deck[9]);
  expect(nine.played[10]?.hand).toBe(deck[8]?.hand);

  expect(play(deck, [8, 9]).retries.map((r) => r.index)).toStrictEqual([10, 11]);
  // The last card Wrong: its retry is the next and last card.
  const last = play(deck, [9]);
  expect(last.retries.map((r) => r.index)).toStrictEqual([10]);
  expect(last.played).toHaveLength(11);
});

it('7 Wrong cards in a row of 20 add exactly 5 retries at 4, 5, 6, 7 and 12', () => {
  const deck = basic(20, 3);
  const { retries, played } = play(deck, [0, 1, 2, 3, 4, 5, 6]);
  expect(retries.map((r) => r.index)).toStrictEqual([4, 5, 6, 7, 12]);
  expect(played).toHaveLength(25);
  expect(retries.map((r) => r.card.hand)).toStrictEqual(deck.slice(0, 5).map((c) => c.hand));
  expect(played.slice(8, 12)).toStrictEqual(deck.slice(4, 8));
});

it('addRetry returns the same array for a non-Wrong answer, a retry card and at the cap', () => {
  const deck = basic(20, 5);
  const none: readonly DeckRetry<BasicDeckCard>[] = [];
  expect(addRetry(deck, none, 0, false, 1)).toBe(none);

  const one = addRetry(deck, none, 0, true, 1);
  expect(one).toHaveLength(1);
  const retryAt = (one[0] as DeckRetry<BasicDeckCard>).index;
  expect(addRetry(deck, one, retryAt, true, 1)).toBe(one);

  const capped = play(deck, [0, 1, 2, 3, 4]).retries;
  expect(capped).toHaveLength(MAX_RETRIES);
  expect(addRetry(deck, capped, 19, true, 1)).toBe(capped);
});

it('Acceptable never retries; Major and a time-out with a credited grade do', () => {
  expect(isWrong({ grade: 'acceptable' })).toBe(false);
  expect(isWrong({ grade: 'correct', timedOut: false })).toBe(false);
  // Major is a Wrong grade.
  expect(isWrong({ grade: 'wrong' })).toBe(true);
  expect(isWrong({ grade: 'correct', timedOut: true })).toBe(true);
  expect(isWrong({ grade: 'acceptable', timedOut: true })).toBe(true);
});

it('retry indices strictly increase', () => {
  for (let seed = 0; seed < 20; seed++) {
    const deck = basic(20, seed);
    const wrong = [seed % 20, (seed * 7) % 20, (seed * 3 + 1) % 20, 18, 19];
    const indices = play(deck, wrong, seed).retries.map((r) => r.index);
    for (let i = 1; i < indices.length; i++) {
      expect(indices[i]).toBeGreaterThan(indices[i - 1] as number);
    }
  }
});

it('retryCard keeps hand, spot, prior, key and origin and deals seeded suits of the class', () => {
  const advanced = buildAdvancedDeck({
    size: 20,
    schedules: new Map(),
    unlocked: [1, 2, 3],
    now: T,
    seed: 9,
  });
  for (const [k, card] of advanced.entries()) {
    const retry = retryCard(card, 9, k);
    expect({ ...retry, cards: card.cards }).toStrictEqual(card);
    expect(classOf(retry.cards)).toBe(card.hand);
    expect(retry.cards).toStrictEqual(
      dealBasicCard(createRandom(retrySeed(9, k)), card.hand).cards,
    );
    expect(retryCard(card, 9, k)).toStrictEqual(retry);
  }
  const card = basic(10, 2)[0] as BasicDeckCard;
  const seen = new Set(Array.from({ length: 30 }, (_, k) => retryCard(card, 2, k).cards.join(',')));
  expect(seen.size).toBeGreaterThan(1);
});

it('retrySeed is a 32-bit seed that depends on the deck seed and the ordinal', () => {
  expect(retrySeed(5, 0)).toBe((5 + Math.imul(0x9e3779b9, 1)) >>> 0);
  expect(retrySeed(0xffffffff, 4)).toBeLessThanOrEqual(0xffffffff);
  expect(retrySeed(0xffffffff, 4)).toBeGreaterThanOrEqual(0);
  expect(new Set([0, 1, 2, 3, 4].map((k) => retrySeed(5, k))).size).toBe(5);
  expect(retrySeed(5, 0)).not.toBe(retrySeed(6, 0));
});

it('addRetry throws RangeError for a position outside the played order', () => {
  const deck = basic(10, 4);
  for (const at of [-1, 10, 1.5, Number.NaN]) {
    expect(() => addRetry(deck, [], at, true, 1)).toThrow(
      new RangeError(`Invalid retry position ${String(at)}`),
    );
  }
  const one = addRetry(deck, [], 0, true, 1);
  expect(() => addRetry(deck, one, 10, true, 1)).not.toThrow();
  expect(() => addRetry(deck, one, 11, true, 1)).toThrow(RangeError);
});
