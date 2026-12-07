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

it('priorActionFor rejects a missing random source, excluded spots and non-blind seats in blind spots', () => {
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
    { seat: 'BTN', situation: 'blind-defence-early' },
    { seat: 'UTG', situation: 'blind-defence-early' },
    { seat: 'CO', situation: 'blind-defence' },
  ];
  for (const spot of unbuilt) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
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

it('BTN raise and raise-and-calls tallies match the approved distributions (D-2, D-3)', () => {
  const random = createRandom(43);
  const near = (count: number, total: number, p: number, label: string) =>
    expect(Math.abs(count / total - p), `${label}: ${count}/${total}`).toBeLessThanOrEqual(
      0.15 * p,
    );
  const before = SEATS.slice(0, SEATS.indexOf('BTN'));

  const raisers = new Map<string, number>();
  const limpersGivenLateRaiser = [0, 0, 0, 0];
  let lateRaisers = 0;
  let maxLimpers = 0;
  let limperAfterUtg = false;
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor({ seat: 'BTN', situation: 'raise' }, random);
    const r = prior.findIndex((a) => a.kind === 'raise');
    const limpers = prior.filter((a) => a.kind === 'limp');
    raisers.set(before[r] ?? '?', (raisers.get(before[r] ?? '?') ?? 0) + 1);
    maxLimpers = Math.max(maxLimpers, limpers.length);
    if (limpers.some((a) => a.seat !== 'UTG')) limperAfterUtg = true;
    if (r >= 3) {
      lateRaisers++;
      limpersGivenLateRaiser[limpers.length] = (limpersGivenLateRaiser[limpers.length] ?? 0) + 1;
    }
  }
  expect(maxLimpers).toBeLessThanOrEqual(3);
  expect(limperAfterUtg).toBe(true);
  for (const seat of before) near(raisers.get(seat) ?? 0, DRAWS, 1 / 6, `BTN raise raiser ${seat}`);
  limpersGivenLateRaiser.forEach((n, k) => near(n, lateRaisers, 1 / 4, `BTN raise ${k} limpers`));

  const callRaisers = new Map<string, number>();
  const callerCounts = [0, 0, 0];
  let roomyRaisers = 0;
  const callsAfterUtgRaise = new Map<string, number>();
  let utgRaises = 0;
  const callerSeatsByRaiser = new Map<number, Set<string>>();
  let callerNotNextToRaiser = false;
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor({ seat: 'BTN', situation: 'raise-and-calls' }, random);
    const r = prior.findIndex((a) => a.kind === 'raise');
    const callers = prior.filter((a) => a.kind === 'call').map((a) => a.seat);
    callRaisers.set(before[r] ?? '?', (callRaisers.get(before[r] ?? '?') ?? 0) + 1);
    if (before.length - r - 1 >= 2) {
      roomyRaisers++;
      callerCounts[callers.length] = (callerCounts[callers.length] ?? 0) + 1;
    }
    const seen = callerSeatsByRaiser.get(r) ?? new Set<string>();
    callers.forEach((seat) => seen.add(seat));
    callerSeatsByRaiser.set(r, seen);
    if (callers.some((seat) => seat !== before[r + 1])) callerNotNextToRaiser = true;
    if (r === 0) {
      utgRaises++;
      for (const seat of callers)
        callsAfterUtgRaise.set(seat, (callsAfterUtgRaise.get(seat) ?? 0) + 1);
    }
  }
  expect(callerNotNextToRaiser).toBe(true);
  for (const seat of before.slice(0, -1)) {
    near(callRaisers.get(seat) ?? 0, DRAWS, 1 / 5, `BTN raise-and-calls raiser ${seat}`);
  }
  near(callerCounts[1] ?? 0, roomyRaisers, 1 / 2, 'BTN raise-and-calls 1 caller');
  near(callerCounts[2] ?? 0, roomyRaisers, 1 / 2, 'BTN raise-and-calls 2 callers');
  for (const [r, seen] of callerSeatsByRaiser) {
    expect([...seen].sort(), `callers after ${before[r]}`).toEqual(before.slice(r + 1).sort());
  }
  // UTG raises: 1 or 2 of the 5 seats between call, so each calls 1.5 / 5 of the time.
  for (const seat of before.slice(1)) {
    near(callsAfterUtgRaise.get(seat) ?? 0, utgRaises, 0.3, `calls after UTG raise: ${seat}`);
  }
});
