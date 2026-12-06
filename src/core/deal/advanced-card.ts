import type { Card } from '../cards/cards';
import { SEATS, type SpotId } from '../chart/chart';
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

/** unopened: one {seat, kind:'fold'} per seat before spot.seat in SEATS order ([] for UTG). */
export function priorActionFor({ seat, situation }: SpotId): SeatAction[] {
  if (!DRILLABLE_SPOTS.some((s) => s.seat === seat && s.situation === situation)) {
    throw new RangeError(`Not a drillable spot: ${seat} ${situation}`);
  }
  if (situation !== 'unopened') {
    throw new RangeError(`No prior action yet for ${seat} ${situation}`);
  }
  return SEATS.slice(0, SEATS.indexOf(seat)).map((s) => ({ seat: s, kind: 'fold' }));
}

/** spot = pick(spots), hand = pick(HAND_CLASSES), cards = dealBasicCard(random, hand).cards, prior = priorActionFor(spot). */
export function dealAdvancedCard(
  random: Random,
  spots: readonly SpotId[] = UNOPENED_SPOTS,
): DealtAdvancedCard {
  const spot = random.pick(spots);
  const hand = random.pick(HAND_CLASSES);
  const { cards } = dealBasicCard(random, hand);
  return { spot, hand, cards, prior: priorActionFor(spot) };
}
