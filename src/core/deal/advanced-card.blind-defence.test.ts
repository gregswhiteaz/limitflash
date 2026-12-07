import { expect, it } from 'vitest';
import { SEATS, type Seat, type SpotId } from '../chart/chart';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions, type SeatAction } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const EARLY_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'blind-defence-early');
const LATE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'blind-defence');

/**
 * Checks one blind-defence story: each seat before the learner once in SEATS order, exactly one raise from
 * `raisers`, folds elsewhere. Returns the raiser.
 */
function expectOneRaise(
  prior: readonly SeatAction[],
  spot: SpotId,
  raisers: readonly Seat[],
  name: string,
): Seat {
  expect(
    prior.map((a) => a.seat),
    name,
  ).toEqual(SEATS.slice(0, SEATS.indexOf(spot.seat)));
  const raises = prior.filter((a) => a.kind === 'raise');
  expect(raises, name).toHaveLength(1);
  const raiser = (raises[0] as SeatAction).seat;
  expect(raisers, name).toContain(raiser);
  expect(
    prior.filter((a) => a.seat !== raiser).every((a) => a.kind === 'fold'),
    name,
  ).toBe(true);
  return raiser;
}

it('10,000 blind-defence-early prior actions per blind have one raise from UTG to LJ, every raiser appearing, and folds elsewhere', () => {
  expect(EARLY_SPOTS.map((s) => s.seat)).toEqual(['SB', 'BB']);
  const allowed: Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ'];
  const random = createRandom(71);
  for (const spot of EARLY_SPOTS) {
    const seen = new Set<Seat>();
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expect(prior, name).toHaveLength(spot.seat === 'SB' ? 7 : 8);
      seen.add(expectOneRaise(prior, spot, allowed, name));
    }
    expect([...seen].sort(), key(spot)).toEqual([...allowed].sort());
  }
}, 30_000);

it('10,000 SB blind-defence prior actions have one raise from HJ, CO or BTN and folds elsewhere', () => {
  const spot: SpotId = { seat: 'SB', situation: 'blind-defence' };
  const random = createRandom(72);
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(spot, random);
    const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
    expect(prior, name).toHaveLength(7);
    expectOneRaise(prior, spot, ['HJ', 'CO', 'BTN'], name);
  }
}, 30_000);

it('10,000 BB blind-defence prior actions have one raise from HJ, CO, BTN or SB, every raiser appearing, and folds elsewhere', () => {
  const spot: SpotId = { seat: 'BB', situation: 'blind-defence' };
  const allowed: Seat[] = ['HJ', 'CO', 'BTN', 'SB'];
  const random = createRandom(73);
  const seen = new Set<Seat>();
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(spot, random);
    const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
    expect(prior, name).toHaveLength(8);
    seen.add(expectOneRaise(prior, spot, allowed, name));
  }
  expect([...seen].sort()).toEqual([...allowed].sort());
}, 30_000);

it("the classifier returns the card's situation for 10,000 dealt blind-defence-early and 10,000 blind-defence cards", () => {
  const random = createRandom(74);
  for (const [situation, spots] of [
    ['blind-defence-early', EARLY_SPOTS],
    ['blind-defence', LATE_SPOTS],
  ] as const) {
    expect(spots, situation).toHaveLength(2);
    const seats = new Set<Seat>();
    for (let i = 0; i < DRAWS; i++) {
      const card = dealAdvancedCard(random, spots);
      const name = `${situation} card ${i} ${key(card.spot)}: ${JSON.stringify(card.prior)}`;
      expect(card.spot.situation, name).toBe(situation);
      expect(classifyPriorAction(toClassifierActions(card.prior), card.spot.seat), name).toBe(
        card.spot.situation,
      );
      seats.add(card.spot.seat);
    }
    expect([...seats].sort(), situation).toEqual(['BB', 'SB']);
  }
}, 30_000);
