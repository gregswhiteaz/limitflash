import { expect, it } from 'vitest';
import { CHART_SPOTS, SEATS, SITUATIONS, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { DRILLABLE_SPOTS, drawAdvancedCard } from './advanced-deal';

const EXCLUDED_KEYS = [
  'UTG raise',
  'UTG raise-and-calls',
  'UTG re-raise-not-mine',
  'UTG+1 raise-and-calls',
  'UTG+1 re-raise-not-mine',
];

const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;

it('the table has exactly nine seats in the order UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB, BB', () => {
  expect(SEATS).toEqual(['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB', 'BB']);
  expect(new Set(SEATS).size).toBe(9);
  for (const spot of DRILLABLE_SPOTS) {
    expect(SEATS, key(spot)).toContain(spot.seat);
  }
});

it('the 47 drillable spots are the 52 chart spots minus the five unreachable UTG and UTG+1 spots', () => {
  expect(FULL_RING_CHART.spots).toHaveLength(52);
  const keys = DRILLABLE_SPOTS.map(key);
  expect(keys).toHaveLength(47);
  expect(new Set(keys).size).toBe(47);
  expect(keys).toEqual(CHART_SPOTS.map(key).filter((k) => !EXCLUDED_KEYS.includes(k)));
  for (const excluded of EXCLUDED_KEYS) {
    expect(keys).not.toContain(excluded);
  }
  expect(keys).toContain('UTG unopened');
  expect(keys).toContain('UTG re-raise');

  const chartKeys = new Set(FULL_RING_CHART.spots.map(key));
  for (const k of keys) {
    expect(chartKeys.has(k), k).toBe(true);
  }
  const counts = SITUATIONS.map(
    (situation) => DRILLABLE_SPOTS.filter((spot) => spot.situation === situation).length,
  );
  expect(counts).toEqual([8, 8, 6, 5, 9, 7, 2, 2]);
});

it('10,000 Advanced cards drawn with a fixed seed never use an excluded spot', () => {
  const random = createRandom(1);
  const drillableKeys = new Set(DRILLABLE_SPOTS.map(key));
  const hands = new Set(HAND_CLASSES);
  const seenSpots = new Set<string>();
  const seenHands = new Set<string>();
  for (let i = 0; i < 10_000; i++) {
    const card = drawAdvancedCard(random);
    const k = key(card.spot);
    expect(EXCLUDED_KEYS).not.toContain(k);
    expect(drillableKeys.has(k), k).toBe(true);
    expect(hands.has(card.hand), card.hand).toBe(true);
    seenSpots.add(k);
    seenHands.add(card.hand);
  }
  expect(seenSpots.size).toBe(47);
  expect(seenHands.size).toBe(169);
});

it('drawAdvancedCard picks the spot then the hand class from the same stream', () => {
  const a = createRandom(5);
  const b = createRandom(5);
  for (let round = 0; round < 50; round++) {
    expect(drawAdvancedCard(a)).toEqual({
      spot: DRILLABLE_SPOTS[b.int(47)],
      hand: HAND_CLASSES[b.int(169)],
    });
  }

  const random = createRandom(1);
  expect(Array.from({ length: 3 }, () => drawAdvancedCard(random))).toEqual([
    { spot: { seat: 'BTN', situation: 'raise-and-calls' }, hand: '54s' },
    { spot: { seat: 'SB', situation: 're-raise-not-mine' }, hand: 'T8o' },
    { spot: { seat: 'MP', situation: 'raise-and-calls' }, hand: '42o' },
  ]);
});
