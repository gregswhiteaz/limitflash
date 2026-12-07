import { expect, it } from 'vitest';
import { SEATS, type SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const LIMPERS_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 'limpers');
const BB_LIMPERS: SpotId = { seat: 'BB', situation: 'limpers' };
const limperSeats = (prior: readonly { seat: string; kind: string }[]) =>
  prior.filter((a) => a.kind !== 'fold').map((a) => a.seat);

it('priorActionFor rejects a missing random source for limpers stories, UTG limpers and non-blind seats in blind spots', () => {
  expect(() => priorActionFor({ seat: 'CO', situation: 'limpers' })).toThrow(
    new RangeError('A random source is needed for CO limpers'),
  );
  expect(() => priorActionFor(BB_LIMPERS)).toThrow(
    new RangeError('A random source is needed for BB limpers'),
  );

  const random = createRandom(1);
  expect(() => priorActionFor({ seat: 'UTG', situation: 'limpers' }, random)).toThrow(
    new RangeError('Not a drillable spot: UTG limpers'),
  );
  const unbuilt: SpotId[] = [
    { seat: 'UTG', situation: 'blind-defence' },
    { seat: 'BTN', situation: 'blind-defence' },
    { seat: 'UTG+1', situation: 'blind-defence-early' },
    { seat: 'CO', situation: 'blind-defence-early' },
  ];
  for (const spot of unbuilt) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
    );
  }
});

it('limpers cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed', () => {
  expect(LIMPERS_SPOTS).toHaveLength(8);
  const a = createRandom(7);
  const b = createRandom(7);
  for (let i = 0; i < 200; i++) {
    const card = dealAdvancedCard(a, LIMPERS_SPOTS);
    const spot = b.pick(LIMPERS_SPOTS);
    const hand = b.pick(HAND_CLASSES);
    const { cards } = dealBasicCard(b, hand);
    const prior = priorActionFor(spot, b);
    expect(card, `card ${i}`).toEqual({ spot, hand, cards, prior });
  }

  const sequence = (seed: number) => {
    const random = createRandom(seed);
    return Array.from({ length: 50 }, () => dealAdvancedCard(random, LIMPERS_SPOTS));
  };
  expect(sequence(11)).toEqual(sequence(11));
});

it('BB limpers and the BB re-raise limp round match for the same seed', () => {
  for (let seed = 0; seed < 100; seed++) {
    const limpers = priorActionFor(BB_LIMPERS, createRandom(seed));
    const reRaise = priorActionFor({ seat: 'BB', situation: 're-raise' }, createRandom(seed));
    expect(reRaise.slice(0, 8), `seed ${seed}`).toEqual(limpers);
  }
});

it('every limper count and limping seat occurs', () => {
  const random = createRandom(65);
  for (const spot of LIMPERS_SPOTS) {
    const learner = SEATS.indexOf(spot.seat);
    const counts = new Set<number>();
    const seats = new Set<string>();
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      const limpers = limperSeats(prior);
      counts.add(limpers.length);
      for (const seat of limpers) seats.add(seat);
      if (spot.seat === 'BB' && limpers.includes('SB')) {
        expect(prior.find((a) => a.seat === 'SB')?.kind).toBe('complete');
      }
    }
    expect([...counts].sort(), key(spot)).toEqual([1, 2, 3].slice(0, Math.min(3, learner)));
    expect([...seats].sort(), key(spot)).toEqual(SEATS.slice(0, learner).sort());
  }
}, 30_000);

it('BB and MP limpers tallies match the approved distribution', () => {
  const random = createRandom(66);
  const near = (count: number, total: number, p: number, label: string) =>
    expect(Math.abs(count / total - p), `${label}: ${count}/${total}`).toBeLessThanOrEqual(
      0.15 * p,
    );

  const bbCounts = [0, 0, 0, 0];
  const bbSeats = new Map<string, number>();
  let sbAlone = 0;
  for (let i = 0; i < DRAWS; i++) {
    const limpers = limperSeats(priorActionFor(BB_LIMPERS, random));
    bbCounts[limpers.length] = (bbCounts[limpers.length] ?? 0) + 1;
    for (const seat of limpers) bbSeats.set(seat, (bbSeats.get(seat) ?? 0) + 1);
    if (limpers.length === 1 && limpers[0] === 'SB') sbAlone++;
  }
  for (const k of [1, 2, 3]) near(bbCounts[k] ?? 0, DRAWS, 1 / 3, `BB ${k} limpers`);
  for (const seat of SEATS.slice(0, 8)) {
    near(bbSeats.get(seat) ?? 0, DRAWS, 1 / 4, `BB limper ${seat}`);
  }
  near(sbAlone, DRAWS, 1 / 24, 'BB: SB alone completes');

  const mpCounts = [0, 0, 0];
  const mpSingle = new Map<string, number>();
  for (let i = 0; i < DRAWS; i++) {
    const limpers = limperSeats(priorActionFor({ seat: 'MP', situation: 'limpers' }, random));
    mpCounts[limpers.length] = (mpCounts[limpers.length] ?? 0) + 1;
    if (limpers.length === 1) {
      const seat = limpers[0] ?? '?';
      mpSingle.set(seat, (mpSingle.get(seat) ?? 0) + 1);
    }
  }
  for (const k of [1, 2]) near(mpCounts[k] ?? 0, DRAWS, 1 / 2, `MP ${k} limpers`);
  for (const seat of ['UTG', 'UTG+1']) {
    near(mpSingle.get(seat) ?? 0, mpCounts[1] ?? 0, 1 / 2, `MP single limper ${seat}`);
  }
}, 30_000);
