import { expect, it } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise');
const RAISE_AND_CALLS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'raise-and-calls');

it('priorActionFor rejects a missing random source, excluded spots and situations not built yet', () => {
  expect(() => priorActionFor({ seat: 'CO', situation: 'raise' })).toThrow(
    new RangeError('A random source is needed for CO raise'),
  );
  expect(() => priorActionFor({ seat: 'BTN', situation: 'raise-and-calls' })).toThrow(
    new RangeError('A random source is needed for BTN raise-and-calls'),
  );

  const random = createRandom(1);
  const excluded: SpotId[] = [
    { seat: 'UTG', situation: 'raise' },
    { seat: 'UTG', situation: 'raise-and-calls' },
    { seat: 'UTG+1', situation: 'raise-and-calls' },
  ];
  for (const spot of excluded) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
    );
  }
  const unbuilt: SpotId[] = [
    { seat: 'CO', situation: 'limpers' },
    { seat: 'HJ', situation: 're-raise' },
    { seat: 'BB', situation: 'blind-defence' },
  ];
  for (const spot of unbuilt) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`No prior action yet for ${key(spot)}`),
    );
  }

  const fresh = createRandom(9);
  const used = createRandom(9);
  expect(priorActionFor({ seat: 'CO', situation: 'unopened' }, used)).toEqual(
    ['UTG', 'UTG+1', 'MP', 'LJ', 'HJ'].map((seat) => ({ seat, kind: 'fold' })),
  );
  expect(used.nextUint32()).toBe(fresh.nextUint32());
});

it('raise cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed', () => {
  const spots = [...RAISE_SPOTS, ...RAISE_AND_CALLS_SPOTS];
  expect(spots).toHaveLength(11);
  const a = createRandom(7);
  const b = createRandom(7);
  for (let i = 0; i < 200; i++) {
    const card = dealAdvancedCard(a, spots);
    const spot = b.pick(spots);
    const hand = b.pick(HAND_CLASSES);
    const { cards } = dealBasicCard(b, hand);
    const prior = priorActionFor(spot, b);
    expect(card, `card ${i}`).toEqual({ spot, hand, cards, prior });
  }

  const sequence = (seed: number) => {
    const random = createRandom(seed);
    return Array.from({ length: 50 }, () => dealAdvancedCard(random, spots));
  };
  expect(sequence(11)).toEqual(sequence(11));
});

it('every raiser seat and every caller count occurs', () => {
  const random = createRandom(41);
  for (const spot of RAISE_SPOTS) {
    const learner = SEATS.indexOf(spot.seat);
    const raisers = new Set<string>();
    const limperCounts = new Set<number>();
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      raisers.add(prior.find((a) => a.kind === 'raise')?.seat ?? '?');
      limperCounts.add(prior.filter((a) => a.kind === 'limp').length);
    }
    expect([...raisers].sort(), key(spot)).toEqual(SEATS.slice(0, learner).sort());
    if (spot.seat === 'BTN') {
      expect(limperCounts.has(0), key(spot)).toBe(true);
      expect(
        [...limperCounts].some((n) => n > 0),
        key(spot),
      ).toBe(true);
    }
  }
  for (const spot of RAISE_AND_CALLS_SPOTS) {
    const learner = SEATS.indexOf(spot.seat);
    const raisers = new Set<string>();
    const callerCounts = new Set<number>();
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      raisers.add(prior.find((a) => a.kind === 'raise')?.seat ?? '?');
      callerCounts.add(prior.filter((a) => a.kind === 'call').length);
    }
    expect([...raisers].sort(), key(spot)).toEqual(SEATS.slice(0, learner - 1).sort());
    expect([...callerCounts].sort(), key(spot)).toEqual(spot.seat === 'MP' ? [1] : [1, 2]);
  }
});
