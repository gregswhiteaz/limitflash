import { expect, it } from 'vitest';
import { SITUATIONS, type SpotId } from '../chart/chart';
import { LEVELS, levelOf, unlockedLevels, type Level, type LevelAnswer } from '../level/level';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { UNOPENED_SPOTS, type DealtAdvancedCard } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealLevelCard } from './level-deal';

// TASK-5.7 (REQ-019.1–.3, REQ-002.3, REQ-048.3): the level-aware Advanced dealer.

const DEALS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const DRILLABLE = new Set(DRILLABLE_SPOTS.map(key));

function deal(seed: number, unlocked: readonly Level[], count: number): DealtAdvancedCard[] {
  const random = createRandom(seed);
  return Array.from({ length: count }, () => dealLevelCard(random, unlocked));
}

function expectClassifiesBack(card: DealtAdvancedCard, name: string): void {
  expect(classifyPriorAction(toClassifierActions(card.prior), card.spot.seat), name).toBe(
    card.spot.situation,
  );
}

it('with only level 1 unlocked 10,000 dealt cards are all unopened', () => {
  const levels = unlockedLevels([]);
  expect(levels).toEqual([1]);
  const unopened = new Set(UNOPENED_SPOTS.map(key));
  deal(71, levels, DEALS).forEach((card, i) => {
    const name = `card ${i} ${key(card.spot)}`;
    expect(card.spot.situation, name).toBe('unopened');
    expect(unopened.has(key(card.spot)), name).toBe(true);
    expectClassifiesBack(card, name);
  });
}, 30_000);

it('with levels 1 to 3 unlocked 10,000 cards are unopened, limpers or raise and each occurs', () => {
  const allowed = ['unopened', 'limpers', 'raise'];
  const seen = new Set<string>();
  deal(72, [1, 2, 3], DEALS).forEach((card, i) => {
    const name = `card ${i} ${key(card.spot)}`;
    expect(allowed, name).toContain(card.spot.situation);
    expect(DRILLABLE.has(key(card.spot)), name).toBe(true);
    expectClassifiesBack(card, name);
    seen.add(card.spot.situation);
  });
  expect([...seen].sort()).toEqual([...allowed].sort());
}, 30_000);

it('with all six levels unlocked 10,000 cards cover all 8 situations and no excluded spot', () => {
  const excluded = [
    'UTG raise',
    'UTG raise-and-calls',
    'UTG re-raise-not-mine',
    'UTG+1 raise-and-calls',
    'UTG+1 re-raise-not-mine',
  ];
  const seen = new Set<string>();
  deal(73, LEVELS, DEALS).forEach((card, i) => {
    const name = `card ${i} ${key(card.spot)}`;
    expect(excluded, name).not.toContain(key(card.spot));
    expectClassifiesBack(card, name);
    seen.add(card.spot.situation);
  });
  expect([...seen].sort()).toEqual([...SITUATIONS].sort());
}, 30_000);

it('after 45 of the last 50 level-1 answers are Correct the next 1,000 cards include limpers and nothing from levels 3 to 6', () => {
  const answer = (grade: 'wrong' | 'correct'): LevelAnswer => ({
    mode: 'advanced',
    spot: { seat: 'UTG', situation: 'unopened' },
    grade,
  });
  const history = [
    ...Array.from({ length: 5 }, () => answer('wrong')),
    ...Array.from({ length: 45 }, () => answer('correct')),
  ];
  const levels = unlockedLevels(history);
  expect(levels).toEqual([1, 2]);
  const cards = deal(74, levels, 1_000);
  expect(cards.some((card) => card.spot.situation === 'limpers')).toBe(true);
  for (const [i, card] of cards.entries()) {
    expect(levelOf(card.spot.situation), `card ${i} ${key(card.spot)}`).toBeLessThan(3);
  }
});

it('the same seed deals the same 100 cards with the same spots, hands, suits and prior actions', () => {
  const first = deal(75, LEVELS, 100);
  const second = deal(75, LEVELS, 100);
  expect(second).toEqual(first);
  expect(new Set(first.map((card) => card.spot.situation)).size).toBeGreaterThan(1);
});
