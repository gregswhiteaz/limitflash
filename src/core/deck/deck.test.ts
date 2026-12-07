import { expect, it } from 'vitest';
import { HAND_CLASSES } from '../chart/hand-class';
import { DRILLABLE_SPOTS } from '../deal/advanced-deal';
import { dealableSpots } from '../deal/level-deal';
import type { Level } from '../level/level';
import { cardKey, type CardSchedule } from '../schedule/schedule';
import { buildAdvancedDeck, buildBasicDeck } from './deck';

const T = Date.parse('2026-01-10T12:00:00Z');
const H = 3_600_000;
const SEED_BASE = 72_000;
const sched = (dueAt: number): CardSchedule => ({ box: 1, dueAt, answeredAt: dueAt });
const basicKey = (i: number) => cardKey(HAND_CLASSES[i] as string, null);
const spotName = (spot: { seat: string; situation: string }) => `${spot.seat} ${spot.situation}`;

it('with 15 Basic cards due a deck of 20 starts with the 12 oldest due cards, oldest first, then 8 new cards', () => {
  const schedules = new Map<string, CardSchedule>();
  for (let i = 0; i < 15; i++) schedules.set(basicKey(i), sched(T - (i + 1) * H));

  const deck = buildBasicDeck({ size: 20, schedules, now: T, seed: 1 });

  expect(deck).toHaveLength(20);
  const oldest = Array.from({ length: 12 }, (_, j) => basicKey(14 - j));
  expect(deck.slice(0, 12).map((c) => c.key)).toEqual(oldest);
  expect(deck.slice(0, 12).every((c) => c.origin === 'due')).toBe(true);
  for (const card of deck.slice(12)) {
    expect(card.origin).toBe('new');
    expect(schedules.has(card.key)).toBe(false);
  }
  expect(new Set(deck.map((c) => c.key)).size).toBe(20);
});

it('with 4 Basic cards due a deck of 20 holds those 4 due cards and 16 new cards', () => {
  const schedules = new Map<string, CardSchedule>();
  for (let i = 3; i >= 0; i--) schedules.set(basicKey(i), sched(T - (4 - i) * H));

  const deck = buildBasicDeck({ size: 20, schedules, now: T, seed: 2 });

  expect(deck).toHaveLength(20);
  expect(deck.slice(0, 4).map((c) => c.key)).toEqual([0, 1, 2, 3].map(basicKey));
  expect(deck.slice(0, 4).every((c) => c.origin === 'due')).toBe(true);
  const rest = deck.slice(4);
  expect(rest.every((c) => c.origin === 'new' && !schedules.has(c.key))).toBe(true);
  expect(new Set(rest.map((c) => c.key)).size).toBe(16);
});

it('an Advanced deck with levels 1 and 2 unlocked holds no level-3 due card and no Basic due card', () => {
  const schedules = new Map<string, CardSchedule>([
    ['adv:CO:unopened:AKs', sched(T - 3 * H)],
    ['adv:BTN:limpers:KQs', sched(T - 2 * H)],
    ['adv:CO:raise:AKs', sched(T - 5 * H)],
    ['adv:HJ:raise:QQ', sched(T - 4 * H)],
    ['basic:AKs', sched(T - 6 * H)],
    ['basic:72o', sched(T - 6 * H)],
  ]);

  const deck = buildAdvancedDeck({ size: 20, unlocked: [1, 2], schedules, now: T, seed: 3 });

  expect(deck).toHaveLength(20);
  expect(deck.slice(0, 2).map((c) => [c.key, c.origin])).toEqual([
    ['adv:CO:unopened:AKs', 'due'],
    ['adv:BTN:limpers:KQs', 'due'],
  ]);
  const open = new Set(dealableSpots([1, 2]).map(spotName));
  for (const card of deck) {
    expect(card.key.startsWith('basic:')).toBe(false);
    expect(card.spot.situation).not.toBe('raise');
    expect(open.has(spotName(card.spot))).toBe(true);
  }
  expect(new Set(deck.map((c) => c.key)).size).toBe(20);
});

it('with 160 classes answered and none due a deck of 20 holds the 9 never-answered classes then the 11 cards due soonest', () => {
  const schedules = new Map<string, CardSchedule>();
  for (let i = 0; i < 160; i++) schedules.set(basicKey(i), sched(T + (i + 1) * H));

  const deck = buildBasicDeck({ size: 20, schedules, now: T, seed: 4 });

  expect(deck).toHaveLength(20);
  const fresh = deck.slice(0, 9);
  expect(fresh.every((c) => c.origin === 'new')).toBe(true);
  expect(new Set(fresh.map((c) => c.hand))).toEqual(new Set(HAND_CLASSES.slice(160)));
  const fill = deck.slice(9);
  expect(fill.every((c) => c.origin === 'soonest')).toBe(true);
  expect(fill.map((c) => c.key)).toEqual(Array.from({ length: 11 }, (_, i) => basicKey(i)));
  expect(new Set(deck.map((c) => c.key)).size).toBe(20);
});

it('10,000 Basic decks from an empty history repeat no card and draw each class within 20% of its uniform share', () => {
  const schedules = new Map<string, CardSchedule>();
  const counts = new Map<string, number>();
  let total = 0;
  for (let i = 0; i < 10_000; i++) {
    const deck = buildBasicDeck({ size: 20, schedules, now: T, seed: SEED_BASE + i });
    expect(deck).toHaveLength(20);
    expect(new Set(deck.map((c) => c.key)).size).toBe(20);
    for (const card of deck) {
      expect(card.origin).toBe('new');
      counts.set(card.hand, (counts.get(card.hand) ?? 0) + 1);
      total++;
    }
  }
  expect(total).toBe(200_000);
  expect(counts.size).toBe(169);
  for (const count of counts.values()) {
    expect(count).toBeGreaterThanOrEqual(947);
    expect(count).toBeLessThanOrEqual(1_420);
  }
}, 30_000);

it('1,000 Advanced decks with levels 1 and 2 unlocked pick only unopened and limpers spots, each within 20% of its uniform share', () => {
  const unlocked: readonly Level[] = [1, 2];
  const schedules = new Map<string, CardSchedule>();
  const allowed = new Set(
    DRILLABLE_SPOTS.filter((s) => s.situation === 'unopened' || s.situation === 'limpers').map(
      spotName,
    ),
  );
  expect(allowed.size).toBe(16);
  const counts = new Map<string, number>();
  for (let i = 0; i < 1_000; i++) {
    const deck = buildAdvancedDeck({ size: 20, unlocked, schedules, now: T, seed: SEED_BASE + i });
    expect(deck).toHaveLength(20);
    expect(new Set(deck.map((c) => c.key)).size).toBe(20);
    for (const card of deck) {
      expect(card.origin).toBe('new');
      const name = spotName(card.spot);
      expect(allowed.has(name)).toBe(true);
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  expect(counts.size).toBe(16);
  for (const count of counts.values()) {
    expect(count).toBeGreaterThanOrEqual(1_000);
    expect(count).toBeLessThanOrEqual(1_500);
  }
}, 30_000);

it('the same seed and stored state give the same deck with the same suits and prior actions, and another seed gives another deck', () => {
  const unlocked: readonly Level[] = [1, 2, 3, 4, 5, 6];
  const advanced = new Map<string, CardSchedule>([
    ['adv:CO:raise:AKs', sched(T - 3 * H)],
    ['adv:BB:re-raise:QQ', sched(T - 2 * H)],
    ['adv:SB:blind-defence:K9s', sched(T - H)],
    ['adv:BTN:limpers:AA', sched(T + H)],
    ['adv:MP:unopened:72o', sched(T + 2 * H)],
  ]);
  const a7 = buildAdvancedDeck({ size: 20, unlocked, schedules: advanced, now: T, seed: 7 });
  const a7again = buildAdvancedDeck({ size: 20, unlocked, schedules: advanced, now: T, seed: 7 });
  const a8 = buildAdvancedDeck({ size: 20, unlocked, schedules: advanced, now: T, seed: 8 });
  expect(a7again).toEqual(a7);
  expect(a8).not.toEqual(a7);

  const basic = new Map<string, CardSchedule>([
    ['basic:AKs', sched(T - 3 * H)],
    ['basic:QQ', sched(T - 2 * H)],
    ['basic:K9s', sched(T - H)],
    ['basic:AA', sched(T + H)],
    ['basic:72o', sched(T + 2 * H)],
  ]);
  const b7 = buildBasicDeck({ size: 20, schedules: basic, now: T, seed: 7 });
  const b7again = buildBasicDeck({ size: 20, schedules: basic, now: T, seed: 7 });
  const b8 = buildBasicDeck({ size: 20, schedules: basic, now: T, seed: 8 });
  expect(b7again).toEqual(b7);
  expect(b8).not.toEqual(b7);

  for (const card of a7) expect(card.key).toBe(cardKey(card.hand, card.spot));
  for (const card of b7) expect(card.key).toBe(cardKey(card.hand, null));
});

it('3,000 Basic decks of 10 draw new cards only from the 30 never-answered classes, each within 20% of its uniform share', () => {
  const schedules = new Map<string, CardSchedule>();
  for (let i = 0; i < 139; i++) schedules.set(basicKey(i), sched(T + (i + 1) * H));
  const fresh = new Set(HAND_CLASSES.slice(139));
  expect(fresh.size).toBe(30);
  const counts = new Map<string, number>();
  for (let i = 0; i < 3_000; i++) {
    const deck = buildBasicDeck({ size: 10, schedules, now: T, seed: SEED_BASE + i });
    expect(deck).toHaveLength(10);
    expect(new Set(deck.map((c) => c.key)).size).toBe(10);
    for (const card of deck) {
      expect(card.origin).toBe('new');
      expect(fresh.has(card.hand)).toBe(true);
      counts.set(card.hand, (counts.get(card.hand) ?? 0) + 1);
    }
  }
  expect(counts.size).toBe(30);
  for (const count of counts.values()) {
    expect(count).toBeGreaterThanOrEqual(800);
    expect(count).toBeLessThanOrEqual(1_200);
  }
}, 30_000);
