import { expect, it } from 'vitest';
import { cardRank, cardSuit, RANK_CHARS } from '../cards/cards';
import { HAND_CLASSES } from '../chart/hand-class';
import { BASIC_CARD_SET, type BasicCard } from '../deal/basic-deal';
import { createRandom } from '../random/random';
import { dealBasicPractice, PRACTICE_CARD_COUNT } from './practice';

function formsHand({ hand, cards: [a, b] }: BasicCard): boolean {
  const ranks = RANK_CHARS.charAt(cardRank(a)) + RANK_CHARS.charAt(cardRank(b));
  if (ranks !== hand.slice(0, 2)) return false;
  return hand.endsWith('s') ? cardSuit(a) === cardSuit(b) : cardSuit(a) !== cardSuit(b);
}

it('with a fixed seed 1,000 practice runs each deal exactly 5 Basic cards with no hand class repeated', () => {
  const random = createRandom(20261206);
  for (let run = 0; run < 1000; run++) {
    const cards = dealBasicPractice(random);
    expect(cards).toHaveLength(5);
    const hands = cards.map((c) => c.hand);
    expect(hands.every((h) => HAND_CLASSES.includes(h))).toBe(true);
    expect(new Set(hands).size).toBe(5);
    expect(cards.every(formsHand)).toBe(true);
  }
}, 30_000);

it('the same seed deals the same 5 practice cards and the card set is not changed', () => {
  const before = [...BASIC_CARD_SET];
  const first = dealBasicPractice(createRandom(42));
  const second = dealBasicPractice(createRandom(42));
  expect(second).toEqual(first);
  expect(BASIC_CARD_SET).toEqual(before);
  expect(PRACTICE_CARD_COUNT).toBe(5);
});
