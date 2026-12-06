import { expect, it } from 'vitest';
import { cardRank, cardSuit, formatCard, makeCard } from './cards';

it('makeCard, cardRank, cardSuit and formatCard round-trip every card', () => {
  const codes = new Set<string>();
  for (let rank = 0; rank <= 12; rank++) {
    for (let suit = 0; suit <= 3; suit++) {
      const card = makeCard(rank, suit);
      expect(card).toBe(rank * 4 + suit);
      expect(cardRank(card)).toBe(rank);
      expect(cardSuit(card)).toBe(suit);
      codes.add(formatCard(card));
    }
  }
  expect(codes.size).toBe(52);
  expect(makeCard(12, 3)).toBe(51);
  expect(formatCard(51)).toBe('As');
  expect(formatCard(0)).toBe('2c');
  expect(formatCard(makeCard(8, 2))).toBe('Th');
});

it('makeCard and formatCard reject out-of-range values', () => {
  for (const [rank, suit] of [
    [13, 0],
    [0, 4],
    [-1, 0],
    [1.5, 0],
  ] as const) {
    expect(() => makeCard(rank, suit)).toThrow(
      new RangeError(`Invalid rank or suit: ${rank}, ${suit}`),
    );
  }
  for (const card of [52, -1, 0.5]) {
    expect(() => formatCard(card)).toThrow(new RangeError(`Invalid card: ${card}`));
  }
});
