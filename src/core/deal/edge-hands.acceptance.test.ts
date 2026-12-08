import { expect, it } from 'vitest';
import { chartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { tierOf, TIERS, type Tier } from '../tier/tier';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { spotHands } from './edge-hands';

// TASK-7.11 AC#1, AC#2 and TASK-7.19 AC#1, AC#2: edge hands vs obvious folds, checked against an oracle built from
// chartCell and tierOf.

const actionOf = (spot: SpotId, hand: string) =>
  chartCell(FULL_RING_CHART, spot.seat, spot.situation, hand).action;
const rank = (tier: Tier) => TIERS.indexOf(tier);

function oracle(spot: SpotId) {
  const played = HAND_CLASSES.filter((hand) => actionOf(spot, hand) !== 'fold');
  const weakest = Math.max(...played.map((hand) => rank(tierOf(hand))));
  const candidates =
    spot.situation === 're-raise'
      ? HAND_CLASSES.filter(
          (hand) =>
            chartCell(FULL_RING_CHART, spot.seat, spot.seat === 'BB' ? 'limpers' : 'unopened', hand)
              .action === 'raise',
        )
      : HAND_CLASSES;
  const edge = candidates.filter(
    (hand) =>
      actionOf(spot, hand) !== 'fold' ||
      (rank(tierOf(hand)) <= weakest + 1 && tierOf(hand) !== 'trash'),
  );
  return { edge, folds: candidates.filter((hand) => !edge.includes(hand)), weakest };
}

it('every drillable spot: call or raise hands, and folded hands of its weakest tier or one weaker except folding Trash hands, are edge hands', () => {
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  for (const spot of DRILLABLE_SPOTS) {
    const name = `${spot.seat} ${spot.situation}`;
    const { edge, folds } = spotHands(spot);
    const expected = oracle(spot);
    expect(edge, name).toEqual(expected.edge);
    expect(folds, name).toEqual(expected.folds);
    for (const hand of edge) {
      if (tierOf(hand) === 'trash')
        expect(actionOf(spot, hand), `${name}: ${hand}`).not.toBe('fold');
    }
  }
  const bb = spotHands({ seat: 'BB', situation: 'blind-defence' });
  expect([bb.edge.length, bb.folds.length]).toEqual([82, 87]);
});

it('CO unopened: call or raise hands and folded Speculative hands are edge hands, the 96 folding Trash hands are obvious folds', () => {
  const spot: SpotId = { seat: 'CO', situation: 'unopened' };
  const { edge, folds } = spotHands(spot);
  const played = HAND_CLASSES.filter((hand) => actionOf(spot, hand) !== 'fold');
  expect(played).toHaveLength(51);
  for (const hand of played) expect(edge, hand).toContain(hand);

  const expected = oracle(spot);
  expect(TIERS[expected.weakest]).toBe('speculative');
  for (const hand of HAND_CLASSES.filter((h) => actionOf(spot, h) === 'fold')) {
    const tier = tierOf(hand);
    if (tier === 'speculative') expect(edge, hand).toContain(hand);
    if (tier === 'trash') expect(folds, hand).toContain(hand);
  }
  expect(
    HAND_CLASSES.filter((h) => actionOf(spot, h) === 'fold' && tierOf(h) === 'speculative'),
  ).toHaveLength(22);
  expect(edge).toEqual(expected.edge);
  expect(folds).toEqual(expected.folds);
  expect(folds).toEqual(
    HAND_CLASSES.filter((h) => actionOf(spot, h) === 'fold' && tierOf(h) === 'trash'),
  );
  expect([edge.length, folds.length]).toEqual([73, 96]);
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
