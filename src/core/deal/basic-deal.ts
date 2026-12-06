import { makeCard, RANK_CHARS, type Card } from '../cards/cards';
import { HAND_CLASSES, type HandClass } from '../chart/hand-class';
import type { Random } from '../random/random';

const ECHO_CHARS = 20;

/** The Basic card set: the 169 hand classes (REQ-015.4), in grid order. Same array as HAND_CLASSES. */
export const BASIC_CARD_SET: readonly HandClass[] = HAND_CLASSES;

/** One Basic card: a hand class and two concrete hole cards, first rank of the class first. */
export interface BasicCard {
  readonly hand: HandClass;
  readonly cards: readonly [Card, Card];
}

/**
 * Deals `hand` with seeded suits: suited hands share one suit (1 draw); offsuit hands and pairs get
 * two different suits (2 draws). Every combo of the class is equally likely.
 * Throws RangeError('Unknown hand class <hand>') if hand is not in HAND_CLASSES.
 */
export function dealBasicCard(random: Random, hand: HandClass): BasicCard {
  if (!HAND_CLASSES.includes(hand)) {
    const text = String(hand);
    const shown = text.length <= ECHO_CHARS ? text : `${text.slice(0, ECHO_CHARS)}...`;
    throw new RangeError(`Unknown hand class ${shown}`);
  }
  const high = RANK_CHARS.indexOf(hand.charAt(0));
  const low = RANK_CHARS.indexOf(hand.charAt(1));
  if (hand.length === 3 && hand.charAt(2) === 's') {
    const suit = random.int(4);
    return { hand, cards: [makeCard(high, suit), makeCard(low, suit)] };
  }
  const first = random.int(4);
  const second = (first + 1 + random.int(3)) % 4;
  return { hand, cards: [makeCard(high, first), makeCard(low, second)] };
}

/** Picks a class from `hands` with `random`, then deals it from the same stream. */
export function dealRandomBasicCard(
  random: Random,
  hands: readonly HandClass[] = BASIC_CARD_SET,
): BasicCard {
  return dealBasicCard(random, random.pick(hands));
}
