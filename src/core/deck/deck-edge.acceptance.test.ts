import { expect, it } from 'vitest';
import { chartCell, SEATS, type SpotId } from '../chart/chart';
import { FULL_RING_CHART } from '../chart/full-ring';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import { LEVELS } from '../level/level';
import { cardKey, type CardSchedule } from '../schedule/schedule';
import type { DeckSize } from '../settings/settings';
import { tierOf, TIERS } from '../tier/tier';
import { buildAdvancedDeck, buildFocusDeck, type AdvancedDeckCard } from './deck';

// TASK-7.11 AC#3–AC#6: new Advanced deck cards favour edge hands, hold at most 20% obvious folds, pick edge hands
// uniformly and deal re-raise spots only reachable hands. TASK-7.19: folding Trash hands are always obvious folds.
// The oracle reads chartCell and tierOf directly.

const T = Date.parse('2026-03-01T12:00:00Z');
const H = 3_600_000;
const EMPTY = new Map<string, CardSchedule>();

const playsIn = (spot: SpotId, hand: HandClass) =>
  chartCell(FULL_RING_CHART, spot.seat, spot.situation, hand).action !== 'fold';
const rank = (hand: HandClass) => TIERS.indexOf(tierOf(hand));

const ORACLE = new Map<string, ReadonlySet<HandClass>>();
/** The oracle obvious folds of `spot`, over all 169 hand classes. */
function obviousFolds(spot: SpotId): ReadonlySet<HandClass> {
  const name = `${spot.seat} ${spot.situation}`;
  let folds = ORACLE.get(name);
  if (folds === undefined) {
    const weakest = Math.max(
      ...HAND_CLASSES.filter((hand) => playsIn(spot, hand)).map((hand) => rank(hand)),
    );
    folds = new Set(
      HAND_CLASSES.filter(
        (hand) => !playsIn(spot, hand) && (rank(hand) > weakest + 1 || tierOf(hand) === 'trash'),
      ),
    );
    ORACLE.set(name, folds);
  }
  return folds;
}

const isObviousFold = (card: AdvancedDeckCard) => obviousFolds(card.spot).has(card.hand);
const newCards = (deck: readonly AdvancedDeckCard[]) => deck.filter((c) => c.origin === 'new');

it('1,000 Advanced decks from an empty history hold at most 20 percent obvious folds among their new cards', () => {
  const sizes: readonly DeckSize[] = [10, 20, 30, 50];
  let coTrashFolds = 0;
  for (let i = 0; i < 1000; i++) {
    const seed = 7110 + i;
    const size = sizes[i % sizes.length] as DeckSize;
    const fresh = newCards(
      buildAdvancedDeck({ size, unlocked: LEVELS, schedules: EMPTY, now: T, seed }),
    );
    const folds = fresh.filter(isObviousFold).length;
    expect(folds, `seed ${seed} size ${size}`).toBeLessThanOrEqual(Math.floor(fresh.length / 5));
    const coTrash = fresh.filter(
      (c) =>
        c.spot.seat === 'CO' &&
        c.spot.situation === 'unopened' &&
        tierOf(c.hand) === 'trash' &&
        !playsIn(c.spot, c.hand),
    );
    for (const card of coTrash) expect(isObviousFold(card), `seed ${seed}: ${card.key}`).toBe(true);
    expect(coTrash.length, `seed ${seed} size ${size}`).toBeLessThanOrEqual(
      Math.floor(fresh.length / 5),
    );
    coTrashFolds += coTrash.length;
  }
  expect(coTrashFolds).toBeGreaterThan(0);
}, 30_000);

it('a deck with 4 new Advanced cards holds no obvious fold', () => {
  const utg: SpotId = { seat: 'UTG', situation: 'unopened' };
  const schedules = new Map<string, CardSchedule>();
  HAND_CLASSES.slice(0, 6).forEach((hand, i) =>
    schedules.set(cardKey(hand, utg), { box: 1, dueAt: T - (i + 1) * H, answeredAt: T - 9 * H }),
  );
  for (let i = 0; i < 200; i++) {
    const seed = 7400 + i;
    const deck = buildAdvancedDeck({ size: 10, unlocked: LEVELS, schedules, now: T, seed });
    expect(
      deck.filter((c) => c.origin === 'due'),
      `seed ${seed}`,
    ).toHaveLength(6);
    const fresh = newCards(deck);
    expect(fresh, `seed ${seed}`).toHaveLength(4);
    for (const card of fresh) {
      expect(isObviousFold(card), `seed ${seed}: ${card.key}`).toBe(false);
    }
  }
});

it('100,000 new BTN unopened picks cover every edge hand, each within 20 percent of its uniform share', () => {
  const btn: SpotId = { seat: 'BTN', situation: 'unopened' };
  const edge = HAND_CLASSES.filter((hand) => !obviousFolds(btn).has(hand));
  expect(edge).toHaveLength(73);
  const counts = new Map<HandClass, number>();
  let picks = 0;
  for (let seed = 7200; picks < 100_000; seed++) {
    if (seed > 7200 + 20_000) throw new Error(`only ${picks} BTN unopened picks by seed ${seed}`);
    const deck = buildFocusDeck(
      { size: 50, unlocked: LEVELS, schedules: EMPTY, now: T, seed },
      { group: 'late', level: 1 },
    );
    for (const card of newCards(deck)) {
      expect(['CO', 'BTN'], `seed ${seed}`).toContain(card.spot.seat);
      expect(card.spot.situation, `seed ${seed}`).toBe('unopened');
      if (card.spot.seat !== 'BTN' || picks === 100_000 || isObviousFold(card)) continue;
      counts.set(card.hand, (counts.get(card.hand) ?? 0) + 1);
      picks++;
    }
  }
  const share = 100_000 / edge.length;
  for (const hand of edge) {
    const count = counts.get(hand) ?? 0;
    expect(count, hand).toBeGreaterThanOrEqual(share * 0.8);
    expect(count, hand).toBeLessThanOrEqual(share * 1.2);
  }
}, 30_000);

it("10,000 new re-raise deck cards hold only hands the learner's earlier raise could hold", () => {
  const seats = new Set<string>();
  let picks = 0;
  for (let seed = 7300; picks < 10_000; seed++) {
    if (seed > 7300 + 20_000) throw new Error(`only ${picks} re-raise picks by seed ${seed}`);
    const deck = buildAdvancedDeck({
      size: 50,
      unlocked: LEVELS,
      schedules: EMPTY,
      now: T,
      seed,
    });
    for (const card of newCards(deck)) {
      if (card.spot.situation !== 're-raise' || picks === 10_000) continue;
      const { seat } = card.spot;
      const source = seat === 'BB' ? 'limpers' : 'unopened';
      expect(
        chartCell(FULL_RING_CHART, seat, source, card.hand).action,
        `seed ${seed}: ${card.key}`,
      ).toBe('raise');
      seats.add(seat);
      picks++;
    }
  }
  expect([...seats].sort()).toEqual([...SEATS].sort());
}, 30_000);
