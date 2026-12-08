// REQ-057.1, REQ-028.1: the stored deck record and the unfinished-deck slot (TASK-7.15 Q-1, Q-2). Plain JSON data.

import { formatCard } from '../cards/cards';
import type { Seat } from '../chart/chart';
import type { FocusFilter } from '../focus/focus-filter';
import type { ActionKind } from '../prior-action/seat-action';
import type { AnswerTimer } from '../settings/settings';
import type { AdvancedDeckCard, BasicDeckCard } from './deck';
import type { DeckRetry } from './retry';

export const DECK_RECORD_VERSION = 1;

export type DeckMode = 'basic' | 'advanced' | 'focus';
export type DeckStatus = 'in-progress' | 'finished' | 'discarded';

export interface DeckRecord {
  readonly schemaVersion: typeof DECK_RECORD_VERSION;
  readonly id: string;
  readonly mode: DeckMode;
  readonly size: number;
  /** Epoch ms. */
  readonly startedAt: number;
  /** Epoch ms; null until the deck ends (TASK-7.4). */
  readonly endedAt: number | null;
  readonly status: DeckStatus;
  /** The Focus choice; present exactly when mode is 'focus' (TASK-7.12 Q-1). */
  readonly filter?: FocusFilter;
}

/** One deck card as the slot keeps it: its card key, the two card codes and (Advanced) the prior action. */
export interface SlotCard {
  readonly key: string;
  readonly cards: readonly [string, string];
  readonly prior: readonly { readonly seat: Seat; readonly kind: ActionKind }[];
}

/** One retry card as the slot keeps it, with its index in the played order (TASK-7.5 Q-3). */
export type SlotRetry = SlotCard & { readonly index: number };

export interface UnfinishedDeck {
  readonly schemaVersion: typeof DECK_RECORD_VERSION;
  readonly deckId: string;
  readonly mode: DeckMode;
  /** The base deck, without retries. */
  readonly cards: readonly SlotCard[];
  /** Cards answered, in played order (retries included). */
  readonly position: number;
  /** The retry cards so far, ascending by index. */
  readonly retries: readonly SlotRetry[];
  /** The deck's answer timer, kept for the whole deck (TASK-7.16 Q-1); absent in a slot stored before it. */
  readonly timer?: AnswerTimer;
}

/** 'deck-<startedAt>-<seed>': unique on the device, since a seed alone repeats after ~49.7 days (D-9). */
export function deckId(startedAt: number, seed: number): string {
  return `deck-${String(startedAt)}-${String(seed)}`;
}

/** A new deck's record: in progress, no end time. A Focus deck needs `filter`; no other mode takes one
 *  (RangeError). */
export function startDeckRecord(
  mode: DeckMode,
  size: number,
  startedAt: number,
  seed: number,
  filter?: FocusFilter,
): DeckRecord {
  if (mode === 'focus' && filter === undefined) throw new RangeError('focus deck needs a filter');
  if (mode !== 'focus' && filter !== undefined) {
    throw new RangeError('only a focus deck has a filter');
  }
  return {
    schemaVersion: DECK_RECORD_VERSION,
    id: deckId(startedAt, seed),
    mode,
    size,
    startedAt,
    endedAt: null,
    status: 'in-progress',
    ...(filter === undefined ? {} : { filter: { group: filter.group, level: filter.level } }),
  };
}

type DeckCard = BasicDeckCard | AdvancedDeckCard;

function slotCard(card: DeckCard): SlotCard {
  return {
    key: card.key,
    cards: [formatCard(card.cards[0]), formatCard(card.cards[1])],
    prior: 'prior' in card ? card.prior.map(({ seat, kind }) => ({ seat, kind })) : [],
  };
}

/** The slot value for `record`'s `cards` and `retries` with `position` answered and the deck's `timer`. Throws
 *  RangeError('Invalid position <n>') unless position is an integer in 0..cards.length + retries.length. */
export function unfinishedDeckOf<C extends DeckCard>(
  record: DeckRecord,
  cards: readonly C[],
  position: number,
  retries: readonly DeckRetry<C>[] = [],
  timer: AnswerTimer = 'off',
): UnfinishedDeck {
  if (!Number.isInteger(position) || position < 0 || position > cards.length + retries.length) {
    throw new RangeError(`Invalid position ${String(position)}`);
  }
  return {
    schemaVersion: DECK_RECORD_VERSION,
    deckId: record.id,
    mode: record.mode,
    cards: cards.map(slotCard),
    position,
    retries: retries.map(({ index, card }) => ({ index, ...slotCard(card) })),
    timer,
  };
}
