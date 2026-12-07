import { expect, it } from 'vitest';
import { legalAnswers } from '../answer/answer';
import { cardRank, cardSuit, RANK_CHARS } from '../cards/cards';
import { SEATS } from '../chart/chart';
import type { DealtAdvancedCard } from '../deal/advanced-card';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { createRandom } from '../random/random';
import { cardKey } from '../schedule/schedule';
import type { Lesson } from './lesson';
import { LESSONS } from './lessons';
import {
  dealAdvancedPractice,
  hasPractice,
  PRACTICE_CARD_COUNT,
  practiceSituations,
} from './practice';

function lessonByNumber(n: number): Lesson {
  const lesson = LESSONS.find((l) => l.number === n);
  expect(lesson, `lesson ${n}`).toBeDefined();
  return lesson as Lesson;
}

function formsHand({ hand, cards: [a, b] }: DealtAdvancedCard): boolean {
  const ranks = RANK_CHARS.charAt(cardRank(a)) + RANK_CHARS.charAt(cardRank(b));
  if (ranks !== hand.slice(0, 2)) return false;
  return hand.endsWith('s') ? cardSuit(a) === cardSuit(b) : cardSuit(a) !== cardSuit(b);
}

const isDrillable = (card: DealtAdvancedCard): boolean =>
  DRILLABLE_SPOTS.some((s) => s.seat === card.spot.seat && s.situation === card.spot.situation);

it('with a fixed seed 1,000 practice runs of lesson 2 and of lesson 3 each deal 5 Advanced unopened cards with every seat before the learner folding and no card repeated', () => {
  for (const [number, seed] of [
    [2, 20261206],
    [3, 20261207],
  ] as const) {
    const situations = practiceSituations(lessonByNumber(number));
    expect(situations).toEqual(['unopened']);
    const random = createRandom(seed);
    for (let run = 0; run < 1000; run++) {
      const cards = dealAdvancedPractice(random, situations ?? []);
      expect(cards).toHaveLength(5);
      for (const card of cards) {
        const { seat, situation } = card.spot;
        expect(situation).toBe('unopened');
        expect(isDrillable(card)).toBe(true);
        expect(card.prior).toEqual(
          SEATS.slice(0, SEATS.indexOf(seat)).map((s) => ({ seat: s, kind: 'fold' })),
        );
        expect(formsHand(card)).toBe(true);
        expect(legalAnswers(card.spot)).toEqual(['fold', 'call', 'raise']);
      }
      expect(new Set(cards.map((c) => cardKey(c.hand, c.spot))).size).toBe(5);
    }
  }
}, 30_000);

it('the same seed deals the same practice, the scope filters spots, and an empty scope throws', () => {
  const before = [...DRILLABLE_SPOTS];
  const first = dealAdvancedPractice(createRandom(42), ['unopened']);
  const second = dealAdvancedPractice(createRandom(42), ['unopened']);
  expect(second).toEqual(first);
  expect(first).toHaveLength(PRACTICE_CARD_COUNT);
  expect(DRILLABLE_SPOTS).toEqual(before);

  const random = createRandom(43);
  for (let run = 0; run < 50; run++) {
    for (const card of dealAdvancedPractice(random, ['raise'])) {
      expect(card.spot.situation).toBe('raise');
      expect(card.spot.seat).not.toBe('UTG');
    }
  }

  expect(() => dealAdvancedPractice(createRandom(1), [])).toThrow(
    new RangeError('No drillable spot to deal'),
  );

  expect(practiceSituations(lessonByNumber(2))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(3))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(1))).toBeUndefined();
  for (const n of [1, 2, 3]) expect(hasPractice(lessonByNumber(n))).toBe(true);
  const lesson99: Lesson = {
    ...lessonByNumber(1),
    id: 'lesson-99',
    number: 99,
    title: 'No practice',
  };
  expect(hasPractice(lesson99)).toBe(false);
});
