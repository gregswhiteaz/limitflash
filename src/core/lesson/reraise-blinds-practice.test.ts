import { expect, it } from 'vitest';
import { legalAnswers } from '../answer/answer';
import { cardRank, cardSuit, RANK_CHARS } from '../cards/cards';
import { SEATS } from '../chart/chart';
import type { DealtAdvancedCard } from '../deal/advanced-card';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { EARLY_RAISERS } from '../prior-action/prior-action';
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

const count = <T>(items: readonly T[], item: T): number => items.filter((i) => i === item).length;

/** The prior story for a re-raise spot at UTG–SB: folds, the learner's raise, one later re-raise. */
function expectReRaiseStory(card: DealtAdvancedCard): void {
  const { seat } = card.spot;
  expect(card.prior.map((a) => a.seat)).toEqual(SEATS);
  const at = SEATS.indexOf(seat);
  const kinds = card.prior.map((a) => a.kind);
  expect(kinds.slice(0, at).every((k) => k === 'fold')).toBe(true);
  expect(kinds[at]).toBe('raise');
  const after = kinds.slice(at + 1);
  expect(count(after, 're-raise')).toBe(1);
  expect(after.every((k) => k === 're-raise' || k === 'fold')).toBe(true);
}

/** The BB re-raise story: a limp round over UTG–SB, the BB raise, then each limper once. */
function expectBbReRaiseStory(card: DealtAdvancedCard): void {
  const round = card.prior.slice(0, 8);
  expect(round.map((a) => a.seat)).toEqual(SEATS.slice(0, 8));
  for (const { seat, kind } of round) {
    expect(seat === 'SB' ? ['fold', 'complete'] : ['fold', 'limp']).toContain(kind);
  }
  const entered = round.filter((a) => a.kind !== 'fold').map((a) => a.seat);
  expect(entered.length).toBeGreaterThanOrEqual(1);
  expect(entered.length).toBeLessThanOrEqual(3);
  expect(card.prior[8]).toEqual({ seat: 'BB', kind: 'raise' });
  const back = card.prior.slice(9);
  expect(back.map((a) => a.seat)).toEqual(entered);
  const kinds = back.map((a) => a.kind);
  expect(count(kinds, 're-raise')).toBe(1);
  expect(kinds.every((k) => k === 're-raise' || k === 'fold')).toBe(true);
}

/** The re-raise-not-mine story: before the learner, one raise, one re-raise after it, the rest fold. */
function expectReRaiseNotMineStory(card: DealtAdvancedCard): void {
  expect(card.prior.map((a) => a.seat)).toEqual(seatsBefore(card));
  const kinds = card.prior.map((a) => a.kind);
  expect(count(kinds, 'raise')).toBe(1);
  expect(count(kinds, 're-raise')).toBe(1);
  expect(kinds.indexOf('re-raise')).toBeGreaterThan(kinds.indexOf('raise'));
  expect(kinds.every((k) => k === 'raise' || k === 're-raise' || k === 'fold')).toBe(true);
}

it('with a fixed seed 1,000 practice runs of lesson 6 each deal 5 distinct cards in drillable re-raise or re-raise-not-mine spots and both situations appear', () => {
  const situations = practiceSituations(lessonByNumber(6));
  expect(situations).toEqual(['re-raise', 're-raise-not-mine']);
  const random = createRandom(20261210);
  const counts = { 're-raise': 0, 're-raise-not-mine': 0 };
  let bbCards = 0;
  for (let run = 0; run < 1000; run++) {
    const cards = dealAdvancedPractice(random, situations ?? []);
    expect(cards).toHaveLength(5);
    for (const card of cards) {
      const { seat, situation } = card.spot;
      expect(['re-raise', 're-raise-not-mine']).toContain(situation);
      expect(isDrillable(card)).toBe(true);
      expect(situation === 're-raise-not-mine' && (seat === 'UTG' || seat === 'UTG+1')).toBe(false);
      expect(formsHand(card)).toBe(true);
      expect(legalAnswers(card.spot)).toEqual(['fold', 'call', 'raise']);
      if (situation === 're-raise-not-mine') expectReRaiseNotMineStory(card);
      else if (seat === 'BB') expectBbReRaiseStory(card);
      else expectReRaiseStory(card);
      if (situation === 're-raise' && seat === 'BB') bbCards++;
      counts[situation as keyof typeof counts]++;
    }
    expect(new Set(cards.map((c) => cardKey(c.hand, c.spot))).size).toBe(5);
  }
  expect(counts['re-raise']).toBeGreaterThan(0);
  expect(counts['re-raise-not-mine']).toBeGreaterThan(0);
  expect(bbCards).toBeGreaterThan(0);
  const share = counts['re-raise'] / 5000;
  expect(share).toBeGreaterThanOrEqual(0.52);
  expect(share).toBeLessThanOrEqual(0.61);
}, 30_000);

it('with a fixed seed 1,000 practice runs of lesson 7 each deal 5 distinct blind-defence cards with the learner in SB or BB and both situations appear', () => {
  const situations = practiceSituations(lessonByNumber(7));
  expect(situations).toEqual(['blind-defence-early', 'blind-defence']);
  const random = createRandom(20261211);
  const counts = { 'blind-defence-early': 0, 'blind-defence': 0 };
  const seats = { SB: 0, BB: 0 };
  for (let run = 0; run < 1000; run++) {
    const cards = dealAdvancedPractice(random, situations ?? []);
    expect(cards).toHaveLength(5);
    for (const card of cards) {
      const { seat, situation } = card.spot;
      expect(['SB', 'BB']).toContain(seat);
      expect(['blind-defence-early', 'blind-defence']).toContain(situation);
      expect(isDrillable(card)).toBe(true);
      expect(formsHand(card)).toBe(true);
      expect(legalAnswers(card.spot)).toEqual(['fold', 'call', 'raise']);
      expect(card.prior.map((a) => a.seat)).toEqual(seatsBefore(card));
      const raisers = card.prior.filter((a) => a.kind === 'raise');
      expect(raisers).toHaveLength(1);
      expect(card.prior.every((a) => a.kind === 'raise' || a.kind === 'fold')).toBe(true);
      const raiser = raisers[0]?.seat;
      expect(EARLY_RAISERS.includes(raiser as (typeof EARLY_RAISERS)[number])).toBe(
        situation === 'blind-defence-early',
      );
      counts[situation as keyof typeof counts]++;
      seats[seat as keyof typeof seats]++;
    }
    expect(new Set(cards.map((c) => cardKey(c.hand, c.spot))).size).toBe(5);
  }
  expect(counts['blind-defence-early']).toBeGreaterThan(0);
  expect(counts['blind-defence']).toBeGreaterThan(0);
  expect(seats.SB).toBeGreaterThan(0);
  expect(seats.BB).toBeGreaterThan(0);
  const share = counts['blind-defence-early'] / 5000;
  expect(share).toBeGreaterThanOrEqual(0.46);
  expect(share).toBeLessThanOrEqual(0.54);
}, 30_000);

it('lessons 6 and 7 have their own practice scopes and deal deterministically per seed', () => {
  expect(practiceSituations(lessonByNumber(6))).toEqual(['re-raise', 're-raise-not-mine']);
  expect(practiceSituations(lessonByNumber(7))).toEqual(['blind-defence-early', 'blind-defence']);
  expect(practiceSituations(lessonByNumber(5))).toEqual(['raise', 'raise-and-calls']);
  expect(practiceSituations(lessonByNumber(4))).toEqual(['limpers']);
  expect(practiceSituations(lessonByNumber(3))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(2))).toEqual(['unopened']);
  expect(practiceSituations(lessonByNumber(1))).toBeUndefined();
  for (const n of [1, 2, 3, 4, 5, 6, 7]) {
    expect(hasPractice(lessonByNumber(n)), `lesson ${n}`).toBe(true);
  }
  const lesson99: Lesson = {
    ...lessonByNumber(1),
    id: 'lesson-99',
    number: 99,
    title: 'No practice',
  };
  expect(hasPractice(lesson99)).toBe(false);
  expect(LESSONS.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7]);

  const before = [...DRILLABLE_SPOTS];
  for (const n of [6, 7]) {
    const situations = practiceSituations(lessonByNumber(n)) ?? [];
    expect(dealAdvancedPractice(createRandom(42), situations)).toEqual(
      dealAdvancedPractice(createRandom(42), situations),
    );
  }
  expect(DRILLABLE_SPOTS).toEqual(before);
});
