import { expect, it } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';

const DRAWS = 10_000;
// Each 10,000-draw test below uses a 30_000 ms timeout, as the raise tests do (TASK-1.15).
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const RE_RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise');
const RE_RAISE_NOT_MINE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise-not-mine');

it('10,000 prior actions per re-raise spot from UTG to SB have my raise first in, one later re-raise and folds elsewhere', () => {
  const spots = RE_RAISE_SPOTS.filter((s) => s.seat !== 'BB');
  expect(spots.map((s) => s.seat)).toEqual(['UTG', 'UTG+1', 'MP', 'LJ', 'HJ', 'CO', 'BTN', 'SB']);
  const random = createRandom(51);
  for (const spot of spots) {
    const learner = SEATS.indexOf(spot.seat);
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expect(
        prior.map((a) => a.seat),
        name,
      ).toEqual(SEATS);
      const kinds = prior.map((a) => a.kind);
      expect(
        kinds.slice(0, learner).every((k) => k === 'fold'),
        name,
      ).toBe(true);
      expect(kinds[learner], name).toBe('raise');
      const after = kinds.slice(learner + 1);
      expect(
        after.filter((k) => k === 're-raise'),
        name,
      ).toHaveLength(1);
      expect(
        after.every((k) => k === 're-raise' || k === 'fold'),
        name,
      ).toBe(true);
      if (spot.seat === 'SB') {
        expect(prior, name).toEqual([
          ...SEATS.slice(0, 7).map((seat) => ({ seat, kind: 'fold' })),
          { seat: 'SB', kind: 'raise' },
          { seat: 'BB', kind: 're-raise' },
        ]);
      }
    }
  }
}, 30_000);

it('10,000 BB re-raise prior actions have one to three limpers, my raise and one limper re-raising', () => {
  const random = createRandom(52);
  const spot: SpotId = { seat: 'BB', situation: 're-raise' };
  const before = SEATS.slice(0, 8);
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(spot, random);
    const name = `draw ${i}: ${JSON.stringify(prior)}`;
    const round1 = prior.slice(0, 8);
    expect(
      round1.map((a) => a.seat),
      name,
    ).toEqual(before);
    const limpers = round1.filter((a) => a.kind !== 'fold');
    const k = limpers.length;
    expect(k >= 1 && k <= 3, name).toBe(true);
    for (const a of limpers) expect(a.kind, name).toBe(a.seat === 'SB' ? 'complete' : 'limp');
    expect(prior[8], name).toEqual({ seat: 'BB', kind: 'raise' });
    expect(prior, name).toHaveLength(9 + k);
    const round2 = prior.slice(9);
    expect(
      round2.map((a) => a.seat),
      name,
    ).toEqual(limpers.map((a) => a.seat));
    expect(
      round2.filter((a) => a.kind === 're-raise'),
      name,
    ).toHaveLength(1);
    expect(
      round2.every((a) => a.kind === 're-raise' || a.kind === 'fold'),
      name,
    ).toBe(true);
  }
}, 30_000);

it('10,000 prior actions per re-raise-not-mine spot have a raise and a later re-raise before me and no action of mine', () => {
  expect(RE_RAISE_NOT_MINE_SPOTS.map((s) => s.seat)).toEqual([
    'MP',
    'LJ',
    'HJ',
    'CO',
    'BTN',
    'SB',
    'BB',
  ]);
  const random = createRandom(53);
  for (const spot of RE_RAISE_NOT_MINE_SPOTS) {
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const name = `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`;
      expect(
        prior.map((a) => a.seat),
        name,
      ).toEqual(SEATS.slice(0, SEATS.indexOf(spot.seat)));
      const kinds = prior.map((a) => a.kind);
      expect(
        kinds.filter((k) => k === 'raise'),
        name,
      ).toHaveLength(1);
      expect(
        kinds.filter((k) => k === 're-raise'),
        name,
      ).toHaveLength(1);
      expect(kinds.indexOf('re-raise') > kinds.indexOf('raise'), name).toBe(true);
      expect(
        kinds.every((k) => k === 'raise' || k === 're-raise' || k === 'fold'),
        name,
      ).toBe(true);
      if (spot.seat === 'MP') {
        expect(prior, name).toEqual([
          { seat: 'UTG', kind: 'raise' },
          { seat: 'UTG+1', kind: 're-raise' },
        ]);
      }
    }
  }
}, 30_000);

it('the classifier returns re-raise or re-raise-not-mine for 10,000 dealt cards of each', () => {
  expect(RE_RAISE_SPOTS).toHaveLength(9);
  expect(RE_RAISE_NOT_MINE_SPOTS).toHaveLength(7);
  const cases: [number, readonly SpotId[]][] = [
    [54, RE_RAISE_SPOTS],
    [55, RE_RAISE_NOT_MINE_SPOTS],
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
