import { expect, it } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions, type SeatAction } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

const DRAWS = 10_000;
// The 10,000-draw tests below use a 30_000 ms timeout: they took 5623 ms under coverage on CI (run 47711748297).
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise');
const RAISE_AND_CALLS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise-and-calls');

/** Each seat before the learner exactly once, in SEATS order, and no other seat. */
function expectSeatsBefore(prior: readonly SeatAction[], spot: SpotId, name: string): void {
  expect(
    prior.map((a) => a.seat),
    name,
  ).toEqual(SEATS.slice(0, SEATS.indexOf(spot.seat)));
}

it('10,000 prior actions per raise spot have one raiser, only folds after it and folds or limps before it', () => {
  expect(RAISE_SPOTS.map((s) => s.seat)).toEqual(['UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN']);
  const random = createRandom(31);
  for (const spot of RAISE_SPOTS) {
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expectSeatsBefore(prior, spot, name);
      const kinds = prior.map((a) => a.kind);
      expect(
        kinds.filter((k) => k === 'raise'),
        name,
      ).toHaveLength(1);
      const r = kinds.indexOf('raise');
      expect(
        kinds.slice(r + 1).every((k) => k === 'fold'),
        name,
      ).toBe(true);
      expect(
        kinds.slice(0, r).every((k) => k === 'fold' || k === 'limp'),
        name,
      ).toBe(true);
      expect(
        kinds.some((k) => k === 're-raise' || k === 'complete' || k === 'call'),
        name,
      ).toBe(false);
    }
  }
}, 30_000);

it('the UTG+1 raise spot is UTG raising and no other seat acting', () => {
  for (let s = 0; s < 100; s++) {
    expect(
      priorActionFor({ seat: 'UTG+1', situation: 'raise' }, createRandom(s)),
      `seed ${s}`,
    ).toEqual([{ seat: 'UTG', kind: 'raise' }]);
  }
});

it('10,000 prior actions per raise-and-calls spot have one raiser, one or two callers after it and folds elsewhere', () => {
  expect(RAISE_AND_CALLS_SPOTS.map((s) => s.seat)).toEqual(['MP', 'LJ', 'HJ', 'CO', 'BTN']);
  const random = createRandom(32);
  for (const spot of RAISE_AND_CALLS_SPOTS) {
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expectSeatsBefore(prior, spot, name);
      const kinds = prior.map((a) => a.kind);
      expect(
        kinds.filter((k) => k === 'raise'),
        name,
      ).toHaveLength(1);
      const r = kinds.indexOf('raise');
      const calls = kinds.filter((k) => k === 'call').length;
      expect(calls === 1 || calls === 2, name).toBe(true);
      expect(kinds.slice(0, r).includes('call'), name).toBe(false);
      expect(
        kinds.every((k) => k === 'raise' || k === 'call' || k === 'fold'),
        name,
      ).toBe(true);
      if (spot.seat === 'MP') {
        expect(prior, name).toEqual([
          { seat: 'UTG', kind: 'raise' },
          { seat: 'UTG+1', kind: 'call' },
        ]);
      }
    }
  }
}, 30_000);

it('the classifier returns raise or raise-and-calls for 10,000 dealt cards of each', () => {
  const cases: [number, readonly SpotId[]][] = [
    [33, RAISE_SPOTS],
    [34, RAISE_AND_CALLS_SPOTS],
  ];
  for (const [seed, spots] of cases) {
    const random = createRandom(seed);
    const allowed = new Set(spots.map(key));
    const seen = new Set<string>();
    for (let i = 0; i < DRAWS; i++) {
      const card = dealAdvancedCard(random, spots);
      const name = `seed ${seed} card ${i} ${key(card.spot)}: ${JSON.stringify(card.prior)}`;
      expect(allowed.has(key(card.spot)), name).toBe(true);
      seen.add(key(card.spot));
      expect(classifyPriorAction(toClassifierActions(card.prior), card.spot.seat), name).toBe(
        card.spot.situation,
      );
    }
    expect([...seen].sort()).toEqual([...allowed].sort());
  }
}, 30_000);
