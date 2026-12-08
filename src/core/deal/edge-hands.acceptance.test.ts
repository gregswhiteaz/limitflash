import { expect, it } from 'vitest';
import { chartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { tierOf, TIERS, type Tier } from '../tier/tier';
import { spotHands } from './edge-hands';

// TASK-7.11 AC#1, AC#2: edge hands vs obvious folds, checked against an oracle built from chartCell and tierOf.

const actionOf = (spot: SpotId, hand: string) =>
  chartCell(FULL_RING_CHART, spot.seat, spot.situation, hand).action;
const rank = (tier: Tier) => TIERS.indexOf(tier);

function oracle(spot: SpotId) {
  const played = HAND_CLASSES.filter((hand) => actionOf(spot, hand) !== 'fold');
  const weakest = Math.max(...played.map((hand) => rank(tierOf(hand))));
  const edge = HAND_CLASSES.filter(
    (hand) => actionOf(spot, hand) !== 'fold' || rank(tierOf(hand)) <= weakest + 1,
  );
  return { edge, folds: HAND_CLASSES.filter((hand) => !edge.includes(hand)), weakest };
}

it('CO unopened: call or raise hands and folded hands of its weakest tier or one weaker are edge hands, the rest obvious folds', () => {
  const spot: SpotId = { seat: 'CO', situation: 'unopened' };
  const { edge, folds } = spotHands(spot);
  const played = HAND_CLASSES.filter((hand) => actionOf(spot, hand) !== 'fold');
  expect(played).toHaveLength(51);
  for (const hand of played) expect(edge, hand).toContain(hand);

  const expected = oracle(spot);
  expect(TIERS[expected.weakest]).toBe('speculative');
  for (const hand of HAND_CLASSES.filter((h) => actionOf(spot, h) === 'fold')) {
    const tier = tierOf(hand);
    if (tier === 'speculative' || tier === 'trash') expect(edge, hand).toContain(hand);
  }
  expect(edge).toEqual(expected.edge);
  expect(folds).toEqual(expected.folds);
  expect(folds).toEqual([]);
  expect(edge).toEqual(HAND_CLASSES);
});

it('UTG unopened: folded Playable hands are edge hands, folded Speculative and Trash hands are obvious folds', () => {
  const spot: SpotId = { seat: 'UTG', situation: 'unopened' };
  const played = HAND_CLASSES.filter((hand) => actionOf(spot, hand) !== 'fold');
  expect(played.length).toBeGreaterThan(0);
  for (const hand of played) {
    expect(actionOf(spot, hand), hand).toBe('raise');
    expect(['premium', 'strong'], hand).toContain(tierOf(hand));
  }

  const { edge, folds } = spotHands(spot);
  for (const hand of HAND_CLASSES.filter((h) => actionOf(spot, h) === 'fold')) {
    const tier = tierOf(hand);
    if (tier === 'playable') expect(edge, hand).toContain(hand);
    if (tier === 'speculative' || tier === 'trash') expect(folds, hand).toContain(hand);
  }
  const expected = oracle(spot);
  expect(edge).toEqual(expected.edge);
  expect(folds).toEqual(expected.folds);
  expect([edge.length, folds.length]).toEqual([41, 128]);
});
