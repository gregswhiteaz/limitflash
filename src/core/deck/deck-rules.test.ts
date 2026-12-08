import { expect, it } from 'vitest';
import type { SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import { reRaiseHands } from '../deal/advanced-card';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { spotHands } from '../deal/edge-hands';
import { dealableSpots } from '../deal/level-deal';
import { cardKey, type CardSchedule } from '../schedule/schedule';
import type { DeckSize } from '../settings/settings';
import { buildAdvancedDeck, buildBasicDeck, dueShare } from './deck';

const T = Date.parse('2026-01-10T12:00:00Z');
const H = 3_600_000;
const SEED_BASE = 72_000;
const sched = (dueAt: number): CardSchedule => ({ box: 1, dueAt, answeredAt: dueAt });
const basicKey = (i: number) => cardKey(HAND_CLASSES[i] as string, null);

it('the due share is 60 percent rounded down and spare due cards come first in the soonest-due fill', () => {
  const sizes: readonly DeckSize[] = [10, 20, 30, 50];
  expect(sizes.map(dueShare)).toEqual([6, 12, 18, 30]);

  const forty = new Map<string, CardSchedule>();
  for (let i = 0; i < 40; i++) forty.set(basicKey(i), sched(T - (i + 1) * H));
  for (const size of sizes) {
    const deck = buildBasicDeck({ size, schedules: forty, now: T, seed: 9 });
    expect(deck).toHaveLength(size);
    expect(deck.filter((c) => c.origin === 'due')).toHaveLength(dueShare(size));
    expect(deck.filter((c) => c.origin === 'new')).toHaveLength(size - dueShare(size));
  }

  const all = new Map<string, CardSchedule>();
  for (let i = 0; i < 169; i++)
    all.set(basicKey(i), sched(i < 15 ? T - (i + 1) * H : T + (i + 1) * H));
  const deck = buildBasicDeck({ size: 20, schedules: all, now: T, seed: 10 });
  const expected = [
    ...Array.from({ length: 12 }, (_, j) => [basicKey(14 - j), 'due']),
    ...[2, 1, 0].map((i) => [basicKey(i), 'soonest']),
    ...[15, 16, 17, 18, 19].map((i) => [basicKey(i), 'soonest']),
  ];
  expect(deck.map((c) => [c.key, c.origin])).toEqual(expected);
});

it('a spot with every class already answered is never picked for a new Advanced card', () => {
  const schedules = new Map<string, CardSchedule>();
  HAND_CLASSES.forEach((hand, i) =>
    schedules.set(`adv:UTG:unopened:${hand}`, sched(T + (i + 1) * H)),
  );
  for (let i = 0; i < 200; i++) {
    const deck = buildAdvancedDeck({
      size: 20,
      unlocked: [1],
      schedules,
      now: T,
      seed: SEED_BASE + i,
    });
    expect(deck).toHaveLength(20);
    expect(new Set(deck.map((c) => c.key)).size).toBe(20);
    for (const card of deck.filter((c) => c.origin === 'new')) {
      expect(card.spot.situation).toBe('unopened');
      expect(card.spot.seat).not.toBe('UTG');
    }
  }
});

it('the Advanced soonest-due fill uses only cards in unlocked levels', () => {
  const spots = dealableSpots([1]);
  expect(spots).toHaveLength(8);
  const schedules = new Map<string, CardSchedule>();
  const ordered: string[] = [];
  spots.forEach((spot, s) =>
    HAND_CLASSES.forEach((hand, h) => {
      const key = cardKey(hand, spot);
      schedules.set(key, sched(T + (s * 169 + h + 1) * H));
      ordered.push(key);
    }),
  );
  schedules.set('adv:BTN:limpers:AA', sched(T + 1));
  schedules.set('basic:AA', sched(T + 1));

  const deck = buildAdvancedDeck({ size: 20, unlocked: [1], schedules, now: T, seed: 12 });

  expect(deck.every((c) => c.origin === 'soonest')).toBe(true);
  expect(deck.map((c) => c.key)).toEqual(ordered.slice(0, 20));
});

it('schedules under unreadable or undealable keys are ignored', () => {
  const unreadable = ['basic:XYZ', 'adv:UTG:raise:AKs', 'adv:CO:nowhere:AKs', 'junk', 'basic:'];
  const schedules = new Map<string, CardSchedule>(unreadable.map((key) => [key, sched(T - 9 * H)]));
  schedules.set('basic:AA', sched(T - H));

  const basic = buildBasicDeck({ size: 20, schedules, now: T, seed: 13 });
  expect(basic).toHaveLength(20);
  expect([basic[0]?.key, basic[0]?.origin]).toEqual(['basic:AA', 'due']);
  expect(basic.slice(1).every((c) => c.origin === 'new')).toBe(true);

  const advanced = buildAdvancedDeck({ size: 20, unlocked: [1, 2], schedules, now: T, seed: 13 });
  expect(advanced).toHaveLength(20);
  expect(advanced.every((c) => c.origin === 'new')).toBe(true);

  for (const card of [...basic, ...advanced]) expect(unreadable).not.toContain(card.key);
});

it('the deck is the same whatever order the schedules were stored in', () => {
  const advancedSpots = dealableSpots([1, 2]);
  const entries: [string, CardSchedule][] = [];
  for (let i = 0; i < 10; i++) {
    // Two pairs share a dueAt: Basic 0/1 and Advanced 0/1.
    entries.push([basicKey(i * 7), sched(T - Math.max(i, 1) * H)]);
    entries.push([
      cardKey(HAND_CLASSES[i * 11] as string, advancedSpots[i] as SpotId),
      sched(T - Math.max(i, 1) * 2 * H),
    ]);
    entries.push([
      i % 2 === 0 ? basicKey(100 + i) : cardKey('AA', advancedSpots[i] as SpotId),
      sched(T + (i + 1) * H),
    ]);
  }
  expect(new Set(entries.map(([key]) => key)).size).toBe(30);
  const forward = new Map(entries);
  const backward = new Map([...entries].reverse());
  const snapshot = (map: ReadonlyMap<string, CardSchedule>) => JSON.stringify([...map]);
  const before = [snapshot(forward), snapshot(backward)];

  expect(buildBasicDeck({ size: 20, schedules: backward, now: T, seed: 11 })).toEqual(
    buildBasicDeck({ size: 20, schedules: forward, now: T, seed: 11 }),
  );
  const unlocked = [1, 2] as const;
  expect(buildAdvancedDeck({ size: 20, unlocked, schedules: backward, now: T, seed: 11 })).toEqual(
    buildAdvancedDeck({ size: 20, unlocked, schedules: forward, now: T, seed: 11 }),
  );
  expect([snapshot(forward), snapshot(backward)]).toEqual(before);
});

it('the fold budget is floor of 20 percent of the new cards and folds never fill for missing edge hands', () => {
  const spots = dealableSpots([1]);
  expect(spots.filter((spot) => spotHands(spot).folds.length > 0)).toHaveLength(5);
  let full = 0;
  for (let seed = 9000; seed < 10_000; seed++) {
    const deck = buildAdvancedDeck({ size: 20, unlocked: [1], schedules: new Map(), now: T, seed });
    const fresh = deck.filter((c) => c.origin === 'new');
    expect(fresh, `seed ${seed}`).toHaveLength(20);
    const folds = fresh.filter((c) => spotHands(c.spot).folds.includes(c.hand)).length;
    expect(folds, `seed ${seed}`).toBeLessThanOrEqual(4);
    if (folds === 4) full++;
  }
  expect(full).toBeGreaterThan(500);

  const schedules = new Map<string, CardSchedule>();
  for (const spot of spots) {
    const hands = ['CO', 'BTN', 'SB'].includes(spot.seat) ? HAND_CLASSES : spotHands(spot).edge;
    hands.forEach((hand, i) => schedules.set(cardKey(hand, spot), sched(T + (i + 1) * H)));
  }
  const deck = buildAdvancedDeck({ size: 20, unlocked: [1], schedules, now: T, seed: 9 });
  expect(deck.filter((c) => c.origin === 'new')).toHaveLength(0);
  expect(deck.filter((c) => c.origin === 'soonest')).toHaveLength(20);
}, 30_000);

it("spotHands splits each spot's candidates into edge hands and obvious folds", () => {
  expect(DRILLABLE_SPOTS).toHaveLength(47);
  const order = (hands: readonly string[]) => hands.map((hand) => HAND_CLASSES.indexOf(hand));
  const ascending = (hands: readonly string[]) =>
    order(hands).every((index, i, all) => index >= 0 && (i === 0 || index > (all[i - 1] ?? -1)));
  let noFolds = 0;
  for (const spot of DRILLABLE_SPOTS) {
    const name = `${spot.seat} ${spot.situation}`;
    const { edge, folds } = spotHands(spot);
    const candidates = spot.situation === 're-raise' ? reRaiseHands(spot.seat) : HAND_CLASSES;
    expect(ascending(edge) && ascending(folds), name).toBe(true);
    expect(
      edge.filter((hand) => folds.includes(hand)),
      name,
    ).toEqual([]);
    expect([...edge, ...folds].sort(), name).toEqual([...candidates].sort());
    if (spot.situation === 're-raise') {
      expect(edge, name).toEqual(reRaiseHands(spot.seat));
      expect(folds, name).toEqual([]);
    }
    if (folds.length === 0) noFolds++;
    expect(spotHands(spot), name).toBe(spotHands(spot));
    expect(spotHands({ ...spot }).edge, name).toBe(edge);
  }
  expect(noFolds).toBe(25);
});
