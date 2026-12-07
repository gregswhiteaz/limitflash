// REQ-057.1, REQ-028.1: the stored deck record and the unfinished-deck slot (TASK-7.15 Q-1, Q-2). Plain JSON data.

import { formatCard } from '../cards/cards';
import type { Seat } from '../chart/chart';
import type { ActionKind } from '../prior-action/seat-action';
import type { AdvancedDeckCard, BasicDeckCard } from './deck';

export const DECK_RECORD_VERSION = 1;

/** 'focus' is added by TASK-7.12. */
export type DeckMode = 'basic' | 'advanced';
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
}

/** One deck card as the slot keeps it: its card key, the two card codes and (Advanced) the prior action. */
export interface SlotCard {
  readonly key: string;
  readonly cards: readonly [string, string];
  readonly prior: readonly { readonly seat: Seat; readonly kind: ActionKind }[];
}

export interface UnfinishedDeck {
  readonly schemaVersion: typeof DECK_RECORD_VERSION;
  readonly deckId: string;
  readonly mode: DeckMode;
  readonly cards: readonly SlotCard[];
  /** Cards answered. */
  readonly position: number;
  /** Always [] until TASK-7.5 defines retry entries. */
  readonly retries: readonly never[];
}

/** 'deck-<startedAt>-<seed>': unique on the device, since a seed alone repeats after ~49.7 days (D-9). */
export function deckId(startedAt: number, seed: number): string {
  return `deck-${String(startedAt)}-${String(seed)}`;
}

/** A new deck's record: in progress, no end time. */
export function startDeckRecord(
  mode: DeckMode,
  size: number,
  startedAt: number,
  seed: number,
): DeckRecord {
  return {
    schemaVersion: DECK_RECORD_VERSION,
    id: deckId(startedAt, seed),
    mode,
    size,
    startedAt,
    endedAt: null,
    status: 'in-progress',
  };
}

/** The slot value for `record`'s `cards` with `position` answered. Throws RangeError('Invalid position <n>') unless
 *  position is an integer in 0..cards.length. */
export function unfinishedDeckOf(
  record: DeckRecord,
  cards: readonly (BasicDeckCard | AdvancedDeckCard)[],
  position: number,
): UnfinishedDeck {
  if (!Number.isInteger(position) || position < 0 || position > cards.length) {
    throw new RangeError(`Invalid position ${String(position)}`);
  }
  return {
    schemaVersion: DECK_RECORD_VERSION,
    deckId: record.id,
    mode: record.mode,
    cards: cards.map((card) => ({
      key: card.key,
      cards: [formatCard(card.cards[0]), formatCard(card.cards[1])],
      prior: 'prior' in card ? card.prior.map(({ seat, kind }) => ({ seat, kind })) : [],
    })),
    position,
    retries: [],
  };
}
