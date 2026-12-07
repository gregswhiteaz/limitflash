import { expect, it } from 'vitest';
import { type Seat, type SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import { classifyPriorAction } from '../prior-action/prior-action';
import { toClassifierActions, type SeatAction } from '../prior-action/seat-action';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const BLIND_SPOTS = DRILLABLE_SPOTS.filter(
  (s) => s.situation === 'blind-defence-early' || s.situation === 'blind-defence',
);
const EARLY: Seat[] = ['UTG', 'UTG+1', 'MP', 'LJ'];
const RAISERS: readonly (readonly [SpotId, readonly Seat[]])[] = [
  [{ seat: 'SB', situation: 'blind-defence-early' }, EARLY],
  [{ seat: 'BB', situation: 'blind-defence-early' }, EARLY],
  [{ seat: 'SB', situation: 'blind-defence' }, ['HJ', 'CO', 'BTN']],
  [{ seat: 'BB', situation: 'blind-defence' }, ['HJ', 'CO', 'BTN', 'SB']],
];
const raiserOf = (prior: readonly SeatAction[]) =>
  prior.find((a) => a.kind === 'raise')?.seat ?? '?';

it('priorActionFor rejects a missing random source for blind-defence stories and non-blind seats in blind spots', () => {
  for (const [spot] of RAISERS) {
    expect(() => priorActionFor(spot)).toThrow(
      new RangeError(`A random source is needed for ${key(spot)}`),
    );
  }

  const random = createRandom(1);
  const nonBlind: SpotId[] = [
    { seat: 'UTG', situation: 'blind-defence-early' },
    { seat: 'BTN', situation: 'blind-defence-early' },
    { seat: 'UTG', situation: 'blind-defence' },
    { seat: 'CO', situation: 'blind-defence' },
  ];
  for (const spot of nonBlind) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
    );
  }
});

it('blind-defence cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed', () => {
  expect(BLIND_SPOTS).toHaveLength(4);
  const a = createRandom(7);
  const b = createRandom(7);
  for (let i = 0; i < 200; i++) {
    const card = dealAdvancedCard(a, BLIND_SPOTS);
    const spot = b.pick(BLIND_SPOTS);
    const hand = b.pick(HAND_CLASSES);
    const { cards } = dealBasicCard(b, hand);
    const prior = priorActionFor(spot, b);
    expect(card, `card ${i}`).toEqual({ spot, hand, cards, prior });
  }

  const sequence = (seed: number) => {
    const random = createRandom(seed);
    return Array.from({ length: 50 }, () => dealAdvancedCard(random, BLIND_SPOTS));
  };
  expect(sequence(11)).toEqual(sequence(11));
});

it('the raiser is one uniform pick from the allowed raisers', () => {
  for (let s = 0; s < 100; s++) {
    for (const [spot, raisers] of RAISERS) {
      const a = createRandom(s);
      const b = createRandom(s);
      const name = `seed ${s} ${key(spot)}`;
      expect(raiserOf(priorActionFor(spot, a)), name).toBe(b.pick(raisers));
      expect(a.nextUint32(), name).toBe(b.nextUint32());
    }
  }
});

it('blind-defence raiser tallies are uniform over the allowed raisers', () => {
  const random = createRandom(78);
  for (const [spot, raisers] of RAISERS) {
    const counts = new Map<string, number>();
    for (let i = 0; i < DRAWS; i++) {
      const raiser = raiserOf(priorActionFor(spot, random));
      counts.set(raiser, (counts.get(raiser) ?? 0) + 1);
    }
    const p = 1 / raisers.length;
    expect([...counts.keys()].sort(), key(spot)).toEqual([...raisers].sort());
    for (const seat of raisers) {
      const count = counts.get(seat) ?? 0;
      expect(
        Math.abs(count / DRAWS - p),
        `${key(spot)} raiser ${seat}: ${count}/${DRAWS}`,
      ).toBeLessThanOrEqual(0.15 * p);
    }
  }
}, 30_000);

it('every drillable spot has a prior action that classifies back to its situation', () => {
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  const random = createRandom(77);
  for (const spot of DRILLABLE_SPOTS) {
    for (let i = 0; i < 100; i++) {
      const prior = priorActionFor(spot, random);
      expect(
        classifyPriorAction(toClassifierActions(prior), spot.seat),
        `${key(spot)} draw ${i}: ${JSON.stringify(prior)}`,
      ).toBe(spot.situation);
    }
  }
});
