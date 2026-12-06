import type { Card } from '../cards/cards';
import { SEATS, type Seat, type SpotId } from '../chart/chart';
import { HAND_CLASSES } from '../chart/hand-class';
import type { SeatAction } from '../prior-action/seat-action';
import type { Random } from '../random/random';
import { DRILLABLE_SPOTS, type AdvancedCard } from './advanced-deal';
import { dealBasicCard } from './basic-deal';

/** A dealt Advanced card: spot, hand class, the two hole cards (first rank first), and the prior action. */
export interface DealtAdvancedCard extends AdvancedCard {
  readonly cards: readonly [Card, Card];
  /** Every action before the learner, in acting order, blind posts excluded. */
  readonly prior: readonly SeatAction[];
}

/** The 8 level-1 spots: DRILLABLE_SPOTS with situation 'unopened' (UTG, UTG+1, MP, LJ, HJ, CO, BTN, SB). */
export const UNOPENED_SPOTS: readonly SpotId[] = DRILLABLE_SPOTS.filter(
  (spot) => spot.situation === 'unopened',
);

/** k distinct items of `from`, chosen uniformly with one int draw each. */
function chooseInOrder<T>(random: Random, from: readonly T[], k: number): Set<T> {
  const remaining = [...from];
  const chosen = new Set<T>();
  for (let i = 0; i < k; i++) {
    chosen.add(remaining.splice(random.int(remaining.length), 1)[0] as T);
  }
  return chosen;
}

/** raise (D-2, D-3): one raiser before the learner, 0–3 limpers before it, folds elsewhere. */
function raiseStory(random: Random, before: readonly Seat[]): SeatAction[] {
  const r = random.int(before.length);
  const limpers = chooseInOrder(random, before.slice(0, r), random.int(Math.min(3, r) + 1));
  return before.map((seat, i) => ({
    seat,
    kind: i === r ? 'raise' : limpers.has(seat) ? 'limp' : 'fold',
  }));
}

/** raise-and-calls (D-2): one raiser at least two seats before the learner, 1–2 callers after it, folds elsewhere. */
function raiseAndCallsStory(random: Random, before: readonly Seat[]): SeatAction[] {
  const r = random.int(before.length - 1);
  const between = before.slice(r + 1);
  const callers = chooseInOrder(random, between, 1 + random.int(Math.min(2, between.length)));
  return before.map((seat, i) => ({
    seat,
    kind: i === r ? 'raise' : callers.has(seat) ? 'call' : 'fold',
  }));
}

/**
 * Every action before spot.seat in SEATS order. unopened: all folds, no draws. raise and raise-and-calls: a
 * random story drawn from `random` (RangeError without one). Other situations are not built yet.
 */
export function priorActionFor({ seat, situation }: SpotId, random?: Random): SeatAction[] {
  if (!DRILLABLE_SPOTS.some((s) => s.seat === seat && s.situation === situation)) {
    throw new RangeError(`Not a drillable spot: ${seat} ${situation}`);
  }
  const before = SEATS.slice(0, SEATS.indexOf(seat));
  if (situation === 'unopened') return before.map((s) => ({ seat: s, kind: 'fold' }));
  if (situation === 'raise' || situation === 'raise-and-calls') {
    if (random === undefined) {
      throw new RangeError(`A random source is needed for ${seat} ${situation}`);
    }
    return situation === 'raise' ? raiseStory(random, before) : raiseAndCallsStory(random, before);
  }
  throw new RangeError(`No prior action yet for ${seat} ${situation}`);
}

/** spot = pick(spots), hand = pick(HAND_CLASSES), cards = dealBasicCard(random, hand).cards, prior = priorActionFor(spot, random). */
export function dealAdvancedCard(
  random: Random,
  spots: readonly SpotId[] = UNOPENED_SPOTS,
): DealtAdvancedCard {
  const spot = random.pick(spots);
  const hand = random.pick(HAND_CLASSES);
  const { cards } = dealBasicCard(random, hand);
  return { spot, hand, cards, prior: priorActionFor(spot, random) };
}
