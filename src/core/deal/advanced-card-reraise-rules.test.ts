import { expect, it } from 'vitest';
import { chartCell, SEATS, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES } from '../chart/hand-class';
import { createRandom } from '../random/random';
import { dealAdvancedCard, priorActionFor, reRaiseHands } from './advanced-card';
import { DRILLABLE_SPOTS } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

const DRAWS = 10_000;
const key = (spot: SpotId) => `${spot.seat} ${spot.situation}`;
const RE_RAISE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise');
const RE_RAISE_NOT_MINE_SPOTS = DRILLABLE_SPOTS.filter((s) => s.situation === 're-raise-not-mine');
const BB_RE_RAISE: SpotId = { seat: 'BB', situation: 're-raise' };
const seatOf = (prior: readonly { seat: string; kind: string }[], kind: string) =>
  prior.find((a) => a.kind === kind)?.seat ?? '?';

it('priorActionFor rejects a missing random source for re-raise stories, the excluded re-raise-not-mine spots and non-blind seats in blind spots', () => {
  expect(() => priorActionFor({ seat: 'HJ', situation: 're-raise' })).toThrow(
    new RangeError('A random source is needed for HJ re-raise'),
  );
  expect(() => priorActionFor({ seat: 'BB', situation: 're-raise-not-mine' })).toThrow(
    new RangeError('A random source is needed for BB re-raise-not-mine'),
  );

  const random = createRandom(1);
  const excluded: SpotId[] = [
    { seat: 'UTG', situation: 're-raise-not-mine' },
    { seat: 'UTG+1', situation: 're-raise-not-mine' },
  ];
  for (const spot of excluded) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
    );
  }
  const unbuilt: SpotId[] = [
    { seat: 'UTG', situation: 'blind-defence' },
    { seat: 'HJ', situation: 'blind-defence' },
    { seat: 'LJ', situation: 'blind-defence-early' },
  ];
  for (const spot of unbuilt) {
    expect(() => priorActionFor(spot, random)).toThrow(
      new RangeError(`Not a drillable spot: ${key(spot)}`),
    );
  }
});

it('re-raise cards draw spot, hand, suits, then the prior action from one stream and repeat for the same seed', () => {
  const spots = [...RE_RAISE_SPOTS, ...RE_RAISE_NOT_MINE_SPOTS];
  expect(spots).toHaveLength(16);
  const a = createRandom(7);
  const b = createRandom(7);
  for (let i = 0; i < 200; i++) {
    const card = dealAdvancedCard(a, spots);
    const spot = b.pick(spots);
    const hand = b.pick(spot.situation === 're-raise' ? reRaiseHands(spot.seat) : HAND_CLASSES);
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

it('every re-raiser, raiser and limper count occurs', () => {
  const random = createRandom(57);
  for (const spot of RE_RAISE_SPOTS.filter((s) => s.seat !== 'BB')) {
    const reRaisers = new Set<string>();
    for (let i = 0; i < DRAWS; i++) reRaisers.add(seatOf(priorActionFor(spot, random), 're-raise'));
    expect([...reRaisers].sort(), key(spot)).toEqual(
      SEATS.slice(SEATS.indexOf(spot.seat) + 1).sort(),
    );
  }

  const limperCounts = new Set<number>();
  const bbReRaisers = new Set<string>();
  let sbCompletes = false;
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(BB_RE_RAISE, random);
    limperCounts.add(prior.length - 9);
    bbReRaisers.add(seatOf(prior, 're-raise'));
    if (prior.some((a) => a.kind === 'complete')) sbCompletes = true;
  }
  expect([...limperCounts].sort()).toEqual([1, 2, 3]);
  expect(sbCompletes).toBe(true);
  expect([...bbReRaisers].sort()).toEqual(SEATS.slice(0, 8).sort());

  for (const spot of RE_RAISE_NOT_MINE_SPOTS) {
    const learner = SEATS.indexOf(spot.seat);
    const raisers = new Set<string>();
    const reRaisers = new Set<string>();
    for (let i = 0; i < DRAWS; i++) {
      const prior = priorActionFor(spot, random);
      raisers.add(seatOf(prior, 'raise'));
      reRaisers.add(seatOf(prior, 're-raise'));
    }
    expect([...raisers].sort(), key(spot)).toEqual(SEATS.slice(0, learner - 1).sort());
    expect([...reRaisers].sort(), key(spot)).toEqual(SEATS.slice(1, learner).sort());
  }
}, 30_000);

it('UTG re-raise, BB re-raise and BB re-raise-not-mine tallies match the approved distributions', () => {
  const random = createRandom(58);
  const near = (count: number, total: number, p: number, label: string) =>
    expect(Math.abs(count / total - p), `${label}: ${count}/${total}`).toBeLessThanOrEqual(
      0.15 * p,
    );
  const tally = (map: Map<string, number>, k: string) => map.set(k, (map.get(k) ?? 0) + 1);

  const utgReRaisers = new Map<string, number>();
  for (let i = 0; i < DRAWS; i++) {
    tally(
      utgReRaisers,
      seatOf(priorActionFor({ seat: 'UTG', situation: 're-raise' }, random), 're-raise'),
    );
  }
  for (const seat of SEATS.slice(1)) {
    near(utgReRaisers.get(seat) ?? 0, DRAWS, 1 / 8, `UTG re-raise re-raiser ${seat}`);
  }

  const limperCounts = [0, 0, 0, 0];
  // positionByCount[k][j]: how often the j-th limper (SEATS order) re-raised with k limpers.
  const positionByCount = [[], [0], [0, 0], [0, 0, 0]] as number[][];
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor(BB_RE_RAISE, random);
    const k = prior.length - 9;
    limperCounts[k] = (limperCounts[k] ?? 0) + 1;
    const j = prior.slice(9).findIndex((a) => a.kind === 're-raise');
    const row = positionByCount[k] ?? [];
    row[j] = (row[j] ?? 0) + 1;
  }
  for (const k of [1, 2, 3]) {
    near(limperCounts[k] ?? 0, DRAWS, 1 / 3, `BB re-raise ${k} limpers`);
    (positionByCount[k] ?? []).forEach((n, j) =>
      near(n, limperCounts[k] ?? 0, 1 / k, `BB re-raise limper ${j} of ${k} re-raises`),
    );
  }

  const raisers = new Map<string, number>();
  const reRaisersAfterUtg = new Map<string, number>();
  let utgRaises = 0;
  for (let i = 0; i < DRAWS; i++) {
    const prior = priorActionFor({ seat: 'BB', situation: 're-raise-not-mine' }, random);
    const raiser = seatOf(prior, 'raise');
    tally(raisers, raiser);
    if (raiser === 'UTG') {
      utgRaises++;
      tally(reRaisersAfterUtg, seatOf(prior, 're-raise'));
    }
  }
  for (const seat of SEATS.slice(0, 7)) {
    near(raisers.get(seat) ?? 0, DRAWS, 1 / 7, `BB re-raise-not-mine raiser ${seat}`);
  }
  for (const seat of SEATS.slice(1, 8)) {
    near(reRaisersAfterUtg.get(seat) ?? 0, utgRaises, 1 / 7, `re-raiser after UTG raise: ${seat}`);
  }
}, 30_000);

it("reRaiseHands lists the raise cells of the seat's unopened spot, or BB limpers, borderline raises included", () => {
  const lengths = { UTG: 20, 'UTG+1': 23, MP: 29, LJ: 34, HJ: 41, CO: 51, BTN: 73, SB: 51, BB: 18 };
  for (const seat of SEATS) {
    const source = seat === 'BB' ? 'limpers' : 'unopened';
    const expected = HAND_CLASSES.filter(
      (h) => chartCell(FULL_RING_CHART, seat, source, h).action === 'raise',
    );
    expect(reRaiseHands(seat), seat).toEqual(expected);
    expect(reRaiseHands(seat), seat).toHaveLength(lengths[seat]);
  }
  expect(chartCell(FULL_RING_CHART, 'UTG', 'unopened', 'AJo').borderline).toBe(true);
  expect(chartCell(FULL_RING_CHART, 'UTG', 'unopened', '66').borderline).toBe(true);
  expect(chartCell(FULL_RING_CHART, 'UTG', 'unopened', 'KTs')).toEqual({
    action: 'fold',
    borderline: true,
    alternative: 'raise',
  });
  expect(reRaiseHands('UTG')).toEqual(expect.arrayContaining(['AJo', '66']));
  expect(reRaiseHands('UTG')).not.toContain('KTs');
  expect(reRaiseHands('UTG')).not.toContain('72o');
  expect(reRaiseHands('BB')).toEqual(expect.arrayContaining(['QJs', '88']));
});

it('BB re-raise hands are uniform over the reachable classes', () => {
  const random = createRandom(1814);
  const counts = new Map<string, number>();
  for (let i = 0; i < 18_000; i++) {
    const { hand } = dealAdvancedCard(random, [BB_RE_RAISE]);
    counts.set(hand, (counts.get(hand) ?? 0) + 1);
  }
  const reachable = reRaiseHands('BB');
  expect(reachable).toHaveLength(18);
  expect([...counts.keys()].sort()).toEqual([...reachable].sort());
  for (const hand of reachable) {
    expect(
      Math.abs((counts.get(hand) ?? 0) - 1000),
      `${hand}: ${counts.get(hand)}`,
    ).toBeLessThanOrEqual(200);
  }
}, 30_000);
