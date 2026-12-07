// REQ-023.4, REQ-023.6: retry cards in a deck (TASK-7.5).

import type { GradedAnswer } from '../accuracy/accuracy';
import { dealBasicCard } from '../deal/basic-deal';
import { createRandom } from '../random/random';
import type { AdvancedDeckCard, BasicDeckCard } from './deck';

/** A Wrong card comes back after this many other cards (REQ-023.4). */
export const RETRY_GAP = 3;
/** Retry cards per deck at most. */
export const MAX_RETRIES = 5;

type DeckCard = BasicDeckCard | AdvancedDeckCard;

/** One retry card and its index in the played order. */
export interface DeckRetry<C extends DeckCard> {
  readonly index: number;
  readonly card: C;
}

/** Wrong, a time-out included whatever its grade (A-3). Acceptable is not Wrong. */
export function isWrong(answer: GradedAnswer): boolean {
  return answer.grade === 'wrong' || answer.timedOut === true;
}

/** The seed of the deck's `ordinal`-th retry (0-based): stateless in the ordinal (A-2). */
export function retrySeed(deckSeed: number, ordinal: number): number {
  return (deckSeed + Math.imul(0x9e3779b9, ordinal + 1)) >>> 0;
}

/** `card` again with seeded new suits; hand, spot, prior action, key and origin unchanged. */
export function retryCard<C extends DeckCard>(card: C, deckSeed: number, ordinal: number): C {
  const { cards } = dealBasicCard(createRandom(retrySeed(deckSeed, ordinal)), card.hand);
  return { ...card, cards };
}

/** The played order: `cards` with each retry at its index. `retries` ascend by index. */
export function playedCards<C extends DeckCard>(
  cards: readonly C[],
  retries: readonly DeckRetry<C>[],
): C[] {
  const played: C[] = [];
  let base = 0;
  let next = 0;
  const total = cards.length + retries.length;
  while (played.length < total) {
    const retry = retries[next];
    if (retry !== undefined && retry.index === played.length) {
      played.push(retry.card);
      next++;
    } else {
      played.push(cards[base++] as C);
    }
  }
  return played;
}

/**
 * The retries after the played card at `at` was answered: `retries` itself unless `wrong`, that card is not a
 * retry and fewer than MAX_RETRIES exist; else `retries` plus that card's retry at min(at + RETRY_GAP + 1, total)
 * (A-1). Throws RangeError('Invalid retry position <at>') unless `at` is an index of the played order.
 */
export function addRetry<C extends DeckCard>(
  cards: readonly C[],
  retries: readonly DeckRetry<C>[],
  at: number,
  wrong: boolean,
  deckSeed: number,
): readonly DeckRetry<C>[] {
  const total = cards.length + retries.length;
  if (!Number.isInteger(at) || at < 0 || at >= total) {
    throw new RangeError(`Invalid retry position ${String(at)}`);
  }
  if (!wrong || retries.length >= MAX_RETRIES || retries.some((r) => r.index === at)) {
    return retries;
  }
  const original = playedCards(cards, retries)[at] as C;
  return [
    ...retries,
    {
      index: Math.min(at + RETRY_GAP + 1, total),
      card: retryCard(original, deckSeed, retries.length),
    },
  ];
}
