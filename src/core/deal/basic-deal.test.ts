import { readFileSync } from 'node:fs';
import { afterEach, expect, it, vi } from 'vitest';
import { cardSuit, formatCard } from '../cards/cards';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { dealBasicCard, dealRandomBasicCard } from './basic-deal';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it('a deal has the hand class ranks with the first rank first and two different cards', () => {
  const cases = [
    ['QJo', 'Q', 'J'],
    ['AKs', 'A', 'K'],
    ['T9s', 'T', '9'],
    ['72o', '7', '2'],
    ['77', '7', '7'],
  ] as const;
  for (const [hand, first, second] of cases) {
    for (let seed = 0; seed < 50; seed++) {
      const card = dealBasicCard(createRandom(seed), hand);
      const codes = card.cards.map(formatCard);
      expect(card.hand).toBe(hand);
      expect(codes).toHaveLength(2);
      expect(codes[0]?.charAt(0), `${hand} seed ${seed}`).toBe(first);
      expect(codes[1]?.charAt(0), `${hand} seed ${seed}`).toBe(second);
      expect(codes[0]).not.toBe(codes[1]);
    }
  }
});

it('suited deals share one suit', () => {
  for (const hand of ['AKs', '32s']) {
    const suits = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      const [a, b] = dealBasicCard(createRandom(seed), hand).cards;
      expect(cardSuit(a), `${hand} seed ${seed}`).toBe(cardSuit(b));
      suits.add(cardSuit(a));
    }
    expect([...suits].sort(), hand).toEqual([0, 1, 2, 3]);
  }
});

it('offsuit and pair deals use two different suits', () => {
  for (const hand of ['AKo', '72o', '77', 'AA']) {
    const firstSuits = new Set<number>();
    for (let seed = 0; seed < 200; seed++) {
      const [a, b] = dealBasicCard(createRandom(seed), hand).cards;
      expect(cardSuit(a), `${hand} seed ${seed}`).not.toBe(cardSuit(b));
      firstSuits.add(cardSuit(a));
    }
    expect([...firstSuits].sort(), hand).toEqual([0, 1, 2, 3]);
  }
});

it('the same seed deals the same suits and no Math.random or crypto is used', () => {
  const sequence = () => {
    const random = createRandom(12345);
    return ['AKs', 'AKo', '77'].map((hand) => dealBasicCard(random, hand).cards);
  };
  expect(sequence()).toEqual(sequence());
  expect(dealRandomBasicCard(createRandom(12345))).toEqual(
    dealRandomBasicCard(createRandom(12345)),
  );

  const mathRandom = vi.spyOn(Math, 'random');
  const getRandomValues = vi.fn();
  const randomUUID = vi.fn();
  vi.stubGlobal('crypto', { getRandomValues, randomUUID });
  for (let i = 0; i < 100; i++) {
    dealRandomBasicCard(createRandom(i));
  }
  expect(mathRandom).not.toHaveBeenCalled();
  expect(getRandomValues).not.toHaveBeenCalled();
  expect(randomUUID).not.toHaveBeenCalled();

  for (const file of ['./basic-deal.ts', '../cards/cards.ts']) {
    const source = readFileSync(new URL(file, import.meta.url), 'utf8');
    expect(source, file).not.toContain('Math.random');
    expect(source, file).not.toContain('crypto');
  }
});

it('unknown hand classes throw and dealRandomBasicCard picks the class from its list', () => {
  for (const hand of ['AKx', 'KA', 'aa', '']) {
    expect(() => dealBasicCard(createRandom(1), hand)).toThrow(
      new RangeError(`Unknown hand class ${hand}`),
    );
  }
  expect(() => dealBasicCard(createRandom(1), 'A'.repeat(25))).toThrow(
    new RangeError(`Unknown hand class ${'A'.repeat(20)}...`),
  );

  expect(dealRandomBasicCard(createRandom(9), ['AKs']).hand).toBe('AKs');
  expect(dealRandomBasicCard(createRandom(9)).hand).toBe(createRandom(9).pick(HAND_CLASSES));
  expect(() => dealRandomBasicCard(createRandom(9), [])).toThrow(
    new RangeError('pick needs a non-empty list'),
  );
});
