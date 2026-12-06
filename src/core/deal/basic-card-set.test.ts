import { expect, it } from 'vitest';
import { cardRank, cardSuit, RANK_CHARS } from '../cards/cards';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { TIERS, tierOf } from '../tier/tier';
import { BASIC_CARD_SET, dealRandomBasicCard, type BasicCard } from './basic-deal';

type Family = 'pair' | 'suited' | 'offsuit';
const FAMILIES: readonly Family[] = ['pair', 'suited', 'offsuit'];
const PROPERTY_SEED = 20261206;
const PROPERTY_DEALS = 10_000;

function familyOf(hand: HandClass): Family {
  if (hand.length === 2) return 'pair';
  return hand.endsWith('s') ? 'suited' : 'offsuit';
}

function referenceSet(): Set<string> {
  const r = 'AKQJT98765432';
  const set = new Set<string>();
  for (let i = 0; i < r.length; i++) {
    for (let j = i; j < r.length; j++) {
      if (i === j) {
        set.add(r.charAt(i) + r.charAt(i));
      } else {
        set.add(r.charAt(i) + r.charAt(j) + 's');
        set.add(r.charAt(i) + r.charAt(j) + 'o');
      }
    }
  }
  return set;
}

function deal(seed: number, count: number): BasicCard[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => dealRandomBasicCard(random));
}

const propertyDeals = deal(PROPERTY_SEED, PROPERTY_DEALS);

it('the Basic card set is exactly the 169 hand classes: 13 pairs, 78 suited and 78 offsuit, each with a tier', () => {
  expect(BASIC_CARD_SET).toHaveLength(169);
  const set = new Set(BASIC_CARD_SET);
  expect(set.size).toBe(169);
  expect(set).toEqual(referenceSet());
  const counts = { pair: 0, suited: 0, offsuit: 0 };
  for (const hand of BASIC_CARD_SET) {
    counts[familyOf(hand)]++;
    expect(TIERS, `tier of ${hand}`).toContain(tierOf(hand));
  }
  expect(counts).toEqual({ pair: 13, suited: 78, offsuit: 78 });
});

it('10,000 seeded deals across all 169 classes keep the suit rule and use every first suit in every family', () => {
  const seen = new Set<HandClass>();
  const firstSuits = new Map<Family, Set<number>>(FAMILIES.map((f) => [f, new Set<number>()]));
  propertyDeals.forEach(({ hand, cards: [a, b] }, i) => {
    const label = `${hand} deal ${i}`;
    expect(BASIC_CARD_SET, label).toContain(hand);
    expect(a, label).not.toBe(b);
    expect(cardRank(a), label).toBe(RANK_CHARS.indexOf(hand.charAt(0)));
    expect(cardRank(b), label).toBe(RANK_CHARS.indexOf(hand.charAt(1)));
    const family = familyOf(hand);
    if (family === 'suited') {
      expect(cardSuit(a), label).toBe(cardSuit(b));
    } else {
      expect(cardSuit(a), label).not.toBe(cardSuit(b));
    }
    seen.add(hand);
    firstSuits.get(family)?.add(cardSuit(a));
  });
  expect(seen.size).toBe(169);
  for (const family of FAMILIES) {
    expect(firstSuits.get(family), family).toEqual(new Set([0, 1, 2, 3]));
  }
});

it('the same seed deals the same 100 Basic cards, classes and suits', () => {
  const first = deal(4242, 100);
  expect(deal(4242, 100)).toEqual(first);
  expect(new Set(first.map((card) => card.hand)).size).toBeGreaterThan(1);
  expect(deal(4243, 100)).not.toEqual(first);
});

it('offsuit and pair deals use all 12 ordered suit pairs and suited deals use all 4 suits', () => {
  const suitPairs = new Map<Family, Set<string>>(FAMILIES.map((f) => [f, new Set<string>()]));
  for (const { hand, cards } of propertyDeals) {
    suitPairs.get(familyOf(hand))?.add(`${cardSuit(cards[0])},${cardSuit(cards[1])}`);
  }
  const different = new Set<string>();
  const equal = new Set<string>();
  for (let s1 = 0; s1 < 4; s1++) {
    equal.add(`${s1},${s1}`);
    for (let s2 = 0; s2 < 4; s2++) {
      if (s1 !== s2) different.add(`${s1},${s2}`);
    }
  }
  expect(different.size).toBe(12);
  expect(suitPairs.get('pair')).toEqual(different);
  expect(suitPairs.get('offsuit')).toEqual(different);
  expect(suitPairs.get('suited')).toEqual(equal);
});

it('dealRandomBasicCard deals from the Basic card set by default', () => {
  expect(BASIC_CARD_SET).toBe(HAND_CLASSES);
  for (let seed = 0; seed < 100; seed++) {
    expect(dealRandomBasicCard(createRandom(seed)), `seed ${seed}`).toEqual(
      dealRandomBasicCard(createRandom(seed), BASIC_CARD_SET),
    );
  }
});
