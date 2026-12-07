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
import { dealAdvancedPractice, hasPractice, practiceSituations } from './practice';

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

/** The seats before the learner, in SEATS order, each once. */
const seatsBefore = (card: DealtAdvancedCard) => SEATS.slice(0, SEATS.indexOf(card.spot.seat));

it('with a fixed seed 1,000 practice runs of lesson 4 each deal 5 distinct Advanced cards in drillable limpers spots with a limp story before the learner', () => {
  const situations = practiceSituations(lessonByNumber(4));
  expect(situations).toEqual(['limpers']);
  const random = createRandom(20261208);
  let bbCards = 0;
  for (let run = 0; run < 1000; run++) {
    const cards = dealAdvancedPractice(random, situations ?? []);
    expect(cards).toHaveLength(5);
    for (const card of cards) {
      const { seat, situation } = card.spot;
      expect(situation).toBe('limpers');
      expect(isDrillable(card)).toBe(true);
      expect(formsHand(card)).toBe(true);
      expect(card.prior.map((a) => a.seat)).toEqual(seatsBefore(card));
      for (const { seat: s, kind } of card.prior) {
        expect(s === 'SB' ? ['fold', 'limp', 'complete'] : ['fold', 'limp']).toContain(kind);
      }
      const entered = card.prior.filter((a) => a.kind !== 'fold').length;
      expect(entered).toBeGreaterThanOrEqual(1);
      expect(entered).toBeLessThanOrEqual(3);
      expect(legalAnswers(card.spot)).toEqual(
        seat === 'BB' ? ['check', 'raise'] : ['fold', 'call', 'raise'],
      );
      if (seat === 'BB') bbCards++;
    }
    expect(new Set(cards.map((c) => cardKey(c.hand, c.spot))).size).toBe(5);
  }
  expect(bbCards).toBeGreaterThan(0);
}, 30_000);

it('with a fixed seed 1,000 practice runs of lesson 5 each deal 5 distinct cards in drillable raise or raise-and-calls spots and both situations appear', () => {
  const situations = practiceSituations(lessonByNumber(5));
  expect(situations).toEqual(['raise', 'raise-and-calls']);
  const random = createRandom(20261209);
  const counts = { raise: 0, 'raise-and-calls': 0 };
  for (let run = 0; run < 1000; run++) {
    const cards = dealAdvancedPractice(random, situations ?? []);
    expect(cards).toHaveLength(5);
    for (const card of cards) {
      const { seat, situation } = card.spot;
      expect(['raise', 'raise-and-calls']).toContain(situation);
      expect(isDrillable(card)).toBe(true);
      expect(seat === 'UTG' || (seat === 'UTG+1' && situation === 'raise-and-calls')).toBe(false);
      expect(formsHand(card)).toBe(true);
      expect(legalAnswers(card.spot)).toEqual(['fold', 'call', 'raise']);
      expect(card.prior.map((a) => a.seat)).toEqual(seatsBefore(card));

      const kinds = card.prior.map((a) => a.kind);
      const raiseAt = kinds.indexOf('raise');
      expect(kinds.filter((k) => k === 'raise')).toHaveLength(1);
      const before = kinds.slice(0, raiseAt);
      const after = kinds.slice(raiseAt + 1);
      if (situation === 'raise') {
        expect(before.every((k) => k === 'limp' || k === 'fold')).toBe(true);
        expect(after.every((k) => k === 'fold')).toBe(true);
      } else {
        expect(kinds.length - raiseAt).toBeGreaterThanOrEqual(2);
        expect(before.every((k) => k === 'fold')).toBe(true);
        expect(after.every((k) => k === 'call' || k === 'fold')).toBe(true);
        const calls = after.filter((k) => k === 'call').length;
        expect(calls).toBeGreaterThanOrEqual(1);
        expect(calls).toBeLessThanOrEqual(2);
      }
      counts[situation as keyof typeof counts]++;
    }
    expect(new Set(cards.map((c) => cardKey(c.hand, c.spot))).size).toBe(5);
  }
  expect(counts.raise).toBeGreaterThan(0);
  expect(counts['raise-and-calls']).toBeGreaterThan(0);
  const share = counts.raise / 5000;
  expect(share).toBeGreaterThanOrEqual(0.5);
  expect(share).toBeLessThanOrEqual(0.59);
}, 30_000);

it('lessons 4 and 5 have their own practice scopes and deal deterministically per seed', () => {
  expect(practiceSituations(lessonByNumber(4))).toEqual(['limpers']);
  expect(practiceSituations(lessonByNumber(5))).toEqual(['raise', 'raise-and-calls']);
  expect(practiceSituations(lessonByNumber(2))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(3))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(1))).toBeUndefined();
  for (const n of [1, 2, 3, 4, 5]) expect(hasPractice(lessonByNumber(n)), `lesson ${n}`).toBe(true);
  const lesson99: Lesson = {
    ...lessonByNumber(1),
    id: 'lesson-99',
    number: 99,
    title: 'No practice',
  };
  expect(hasPractice(lesson99)).toBe(false);

  const before = [...DRILLABLE_SPOTS];
  for (const n of [4, 5]) {
    const situations = practiceSituations(lessonByNumber(n)) ?? [];
    expect(dealAdvancedPractice(createRandom(42), situations)).toEqual(
      dealAdvancedPractice(createRandom(42), situations),
    );
  }
  expect(DRILLABLE_SPOTS).toEqual(before);
});
