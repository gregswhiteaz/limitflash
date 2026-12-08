import { expect, it } from 'vitest';
import { chartCell, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { dealAdvancedCard } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

const DRAWS = 10_000;
const RE_RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise');

it("10,000 re-raise cards per seat from UTG to SB hold only hands that raise in that seat's unopened spot", () => {
  const spots = RE_RAISE_SPOTS.filter((s) => s.seat !== 'BB');
  expect(spots.map((s) => s.seat)).toEqual(['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB']);
  const random = createRandom(1811);
  for (const spot of spots) {
    for (let i = 0; i < DRAWS; i++) {
      const card = dealAdvancedCard(random, [spot]);
      const name = `${spot.seat} re-raise draw ${i}: ${card.hand}`;
      expect(card.spot, name).toEqual(spot);
      expect(chartCell(FULL_RING_CHART, spot.seat, 'unopened', card.hand).action, name).toBe(
        'raise',
      );
    }
  }
}, 30_000);

it('10,000 BB re-raise cards hold only hands that raise in the BB limpers spot', () => {
  const spot: SpotId = { seat: 'BB', situation: 're-raise' };
  expect(RE_RAISE_SPOTS).toContainEqual(spot);
  const random = createRandom(1812);
  for (let i = 0; i < DRAWS; i++) {
    const card = dealAdvancedCard(random, [spot]);
    expect(
      chartCell(FULL_RING_CHART, 'BB', 'limpers', card.hand).action,
      `BB re-raise draw ${i}: ${card.hand}`,
    ).toBe('raise');
  }
}, 30_000);

it('10,000 UTG re-raise cards never hold 72o and hold every hand that raises UTG unopened', () => {
  const spot: SpotId = { seat: 'UTG', situation: 're-raise' };
  const random = createRandom(1813);
  const dealt = new Set<string>();
  for (let i = 0; i < DRAWS; i++) {
    const { hand } = dealAdvancedCard(random, [spot]);
    expect(hand, `UTG re-raise draw ${i}`).not.toBe('72o');
    dealt.add(hand);
  }
  const raising = HAND_CLASSES.filter(
    (h) => chartCell(FULL_RING_CHART, 'UTG', 'unopened', h).action === 'raise',
  );
  expect(raising).toHaveLength(20);
  expect([...dealt].sort()).toEqual([...raising].sort());
}, 30_000);
