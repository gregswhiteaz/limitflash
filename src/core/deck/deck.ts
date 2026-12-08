import type { SpotId } from '../chart/chart';
import type { HandClass } from '../chart/hand-class';
import { priorActionFor, type DealtAdvancedCard } from '../deal/advanced-card';
import { BASIC_CARD_SET, dealBasicCard, type BasicCard } from '../deal/basic-deal';
import { spotHands } from '../deal/edge-hands';
import { dealableSpots, inSpotFilter, type SpotFilter } from '../deal/level-deal';
import { spotFilterOf, type FocusFilter } from '../focus/focus-filter';
import { levelOf, type Level } from '../level/level';
import { createRandom, type Random } from '../random/random';
import {
  cardKey,
  dueCards,
  parseCardKey,
  type CardSchedule,
  type DueCard,
  type ParsedCardKey,
} from '../schedule/schedule';
import type { DeckSize } from '../settings/settings';

/** Where a deck card came from: due share, new card, the soonest-due fill (REQ-025.1, .2), or a resumed deck's
 *  slot (TASK-7.6 A-3). */
export type DeckCardOrigin = 'due' | 'new' | 'soonest' | 'resumed';

export interface BasicDeckCard extends BasicCard {
  /** cardKey(hand, null). */
  readonly key: string;
  readonly origin: DeckCardOrigin;
}

export interface AdvancedDeckCard extends DealtAdvancedCard {
  /** cardKey(hand, spot). */
  readonly key: string;
  readonly origin: DeckCardOrigin;
}

export interface BasicDeckOptions {
  readonly size: DeckSize;
  /** Stored schedules by card key (TASK-7.1 D-1); keys of other modes and invalid keys are ignored (A-4). */
  readonly schedules: ReadonlyMap<string, CardSchedule>;
  /** Clock reading, epoch ms: a card is due when now >= dueAt. */
  readonly now: number;
  /** 0..MAX_SEED; RangeError from createRandom otherwise. */
  readonly seed: number;
}

export interface AdvancedDeckOptions extends BasicDeckOptions {
  /** The unlocked levels, e.g. unlockedLevels(history). */
  readonly unlocked: readonly Level[];
  /** Focus narrowing (TASK-7.12 D-2): new-card pools, due cards and the soonest fill all pass it. */
  readonly filter?: SpotFilter;
}

/** floor(size × 60%): 10→6, 20→12, 30→18, 50→30 (D-4). */
export function dueShare(size: DeckSize): number {
  return Math.floor((size * 3) / 5);
}

type PlannedCard<K extends ParsedCardKey> = K & {
  readonly key: string;
  readonly origin: DeckCardOrigin;
};

/** Removes and returns a uniform entry of a non-empty `pool`. */
function takeFrom(pool: HandClass[], random: Random): HandClass {
  return pool.splice(random.int(pool.length), 1)[0] as HandClass;
}

/**
 * Phase 1 (keys only): the eligible due cards up to the due share, then new cards from `drawNew(free slots)` until
 * it returns null, then the eligible scheduled cards due soonest. Distinct keys, at most `size` of them.
 */
function planDeck<K extends ParsedCardKey>(
  { size, schedules, now }: BasicDeckOptions,
  eligible: (parsed: ParsedCardKey) => parsed is K,
  drawNew: (slots: number) => K | null,
): PlannedCard<K>[] {
  const readable = (cards: readonly DueCard[], origin: DeckCardOrigin): PlannedCard<K>[] =>
    cards.flatMap(({ key }) => {
      const parsed = parseCardKey(key);
      return parsed !== null && eligible(parsed) ? [{ ...parsed, key, origin }] : [];
    });

  const deck = readable(dueCards(schedules, now), 'due').slice(0, dueShare(size));
  while (deck.length < size) {
    const card = drawNew(size - deck.length);
    if (card === null) break;
    deck.push({ ...card, key: cardKey(card.hand, card.spot), origin: 'new' });
  }
  if (deck.length < size) {
    const taken = new Set(deck.map((card) => card.key));
    // Every schedule is due at +Infinity, so this is all of them ordered by dueAt, then key (A-1, A-2).
    const fill = readable(dueCards(schedules, Number.POSITIVE_INFINITY), 'soonest').filter(
      (card) => !taken.has(card.key),
    );
    deck.push(...fill.slice(0, size - deck.length));
  }
  return deck;
}

interface BasicKey extends ParsedCardKey {
  readonly spot: null;
}

interface AdvancedKey extends ParsedCardKey {
  readonly spot: SpotId;
}

/** A Basic deck: up to `size` distinct cards, due share first, then new, then soonest-due fill. */
export function buildBasicDeck(options: BasicDeckOptions): BasicDeckCard[] {
  const random = createRandom(options.seed);
  const { schedules } = options;
  const pool = BASIC_CARD_SET.filter((hand) => !schedules.has(cardKey(hand, null)));
  const plan = planDeck(
    options,
    (parsed): parsed is BasicKey => parsed.spot === null,
    (): BasicKey | null =>
      pool.length === 0 ? null : { hand: takeFrom(pool, random), spot: null },
  );
  return plan.map(({ hand, key, origin }) => ({ ...dealBasicCard(random, hand), key, origin }));
}

/**
 * An Advanced deck over the unlocked levels' drillable spots, same rules. New cards (TASK-7.11): N = the most free
 * slots the unanswered edge hands plus at most floor(N/5) obvious folds can fill; each picks a spot uniformly, then
 * a fold with probability (folds budget left / new cards left) when both kinds remain, then a uniform hand.
 */
export function buildAdvancedDeck(options: AdvancedDeckOptions): AdvancedDeckCard[] {
  const random = createRandom(options.seed);
  const { schedules, unlocked, filter = {} } = options;
  const unanswered = (spot: SpotId, hands: readonly HandClass[]) =>
    hands.filter((hand) => !schedules.has(cardKey(hand, spot)));
  const pools = dealableSpots(unlocked, filter).map((spot) => {
    const { edge, folds } = spotHands(spot);
    return { spot, edge: unanswered(spot, edge), folds: unanswered(spot, folds) };
  });
  let left = -1;
  let budget = 0;
  const plan = planDeck(
    options,
    (parsed): parsed is AdvancedKey =>
      parsed.spot !== null &&
      unlocked.includes(levelOf(parsed.spot.situation)) &&
      inSpotFilter(parsed.spot, filter),
    (slots): AdvancedKey | null => {
      if (left < 0) {
        const edges = pools.reduce((sum, pool) => sum + pool.edge.length, 0);
        const folds = pools.reduce((sum, pool) => sum + pool.folds.length, 0);
        left = slots;
        while (left - Math.min(edges, left) > Math.min(folds, Math.floor(left / 5))) left--;
        budget = Math.floor(left / 5);
      }
      if (left === 0) return null;
      const open = pools.filter(
        (pool) => pool.edge.length > 0 || (budget > 0 && pool.folds.length > 0),
      );
      if (open.length === 0) return null;
      const { spot, edge, folds } = random.pick(open);
      const fold =
        edge.length > 0 && folds.length > 0 && budget > 0
          ? random.int(left) < budget
          : edge.length === 0;
      if (fold) budget--;
      left--;
      return { hand: takeFrom(fold ? folds : edge, random), spot };
    },
  );
  return plan.map(({ spot, hand, key, origin }) => {
    const { cards } = dealBasicCard(random, hand);
    return { spot, hand, cards, prior: priorActionFor(spot, random), key, origin };
  });
}

/** A Focus deck (TASK-7.12): an Advanced deck whose cards all pass `filter`. */
export function buildFocusDeck(
  options: AdvancedDeckOptions,
  filter: FocusFilter,
): AdvancedDeckCard[] {
  return buildAdvancedDeck({ ...options, filter: spotFilterOf(filter) });
}
