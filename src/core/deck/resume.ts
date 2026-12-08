// REQ-010.3, REQ-028.2: the stored unfinished deck to resume (TASK-7.6). The slot and deck records come from
// IndexedDB, so every field is validated before any value is used (R1).

import { makeCard, RANK_CHARS, SUIT_CHARS, type Card } from '../cards/cards';
import { SEATS } from '../chart/chart';
import { focusFilterFrom } from '../focus/focus-filter';
import { ACTION_KINDS, type SeatAction } from '../prior-action/seat-action';
import { MAX_SEED } from '../random/random';
import { parseCardKey } from '../schedule/schedule';
import { ANSWER_TIMERS, type AnswerTimer } from '../settings/settings';
import type { AdvancedDeckCard, BasicDeckCard } from './deck';
import { deckId, DECK_RECORD_VERSION, type DeckMode, type DeckRecord } from './deck-record';
import { MAX_RETRIES, type DeckRetry } from './retry';

interface Resumable<M extends DeckMode, C extends BasicDeckCard | AdvancedDeckCard> {
  readonly mode: M;
  readonly record: DeckRecord;
  readonly seed: number;
  readonly cards: readonly C[];
  readonly retries: readonly DeckRetry<C>[];
  /** Cards answered, in played order (retries included). */
  readonly position: number;
  /** The deck's answer timer; absent for a slot stored before TASK-7.16 (the current setting applies, Q-1). */
  readonly timer?: AnswerTimer;
}

/** A Focus deck's record carries its filter, read through focusFilterFrom (TASK-7.12 A-1). */
export type ResumableDeck =
  | Resumable<'basic', BasicDeckCard>
  | Resumable<'advanced', AdvancedDeckCard>
  | Resumable<'focus', AdvancedDeckCard>;

const DECK_SIZES: readonly number[] = [10, 20, 30, 50];
/** The longest stored prior action: the BB re-raise story (8 + 1 + up to 3 entries). */
const MAX_PRIOR = 12;
const DECK_ID = /^deck-(\d{1,16})-(\d{1,10})$/;
const CARD_CODE = /^[2-9TJQKA][cdhs]$/;

type Plain = Record<string, unknown>;

function isPlain(value: unknown): value is Plain {
  return Object.prototype.toString.call(value) === '[object Object]';
}

function hasExactKeys(value: unknown, keys: readonly string[]): value is Plain {
  return (
    isPlain(value) &&
    Object.keys(value).length === keys.length &&
    keys.every((key) => Object.hasOwn(value, key))
  );
}

const isIndex = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;

/** The two hole cards for `hand`, or null unless they are 2 distinct codes of its ranks in order. */
function parseCodes(value: unknown, hand: string): readonly [Card, Card] | null {
  if (!Array.isArray(value) || value.length !== 2) return null;
  const [a, b] = value as unknown[];
  if (typeof a !== 'string' || typeof b !== 'string' || a === b) return null;
  if (!CARD_CODE.test(a) || !CARD_CODE.test(b)) return null;
  if (a.charAt(0) !== hand.charAt(0) || b.charAt(0) !== hand.charAt(1)) return null;
  if ((a.charAt(1) === b.charAt(1)) !== hand.endsWith('s')) return null;
  const card = (code: string) =>
    makeCard(RANK_CHARS.indexOf(code.charAt(0)), SUIT_CHARS.indexOf(code.charAt(1)));
  return [card(a), card(b)];
}

/** DEV-1: at most MAX_PRIOR {seat, kind} entries of known seats and kinds; no ordering rule. */
function parsePrior(value: unknown): SeatAction[] | null {
  if (!Array.isArray(value) || value.length > MAX_PRIOR) return null;
  const prior: SeatAction[] = [];
  for (const entry of value as unknown[]) {
    if (!hasExactKeys(entry, ['seat', 'kind'])) return null;
    const seat = SEATS.find((s) => s === entry.seat);
    const kind = ACTION_KINDS.find((k) => k === entry.kind);
    if (seat === undefined || kind === undefined) return null;
    prior.push({ seat, kind });
  }
  return prior;
}

type DeckCard = BasicDeckCard | AdvancedDeckCard;

/** One slot card rebuilt with origin 'resumed' (A-3), or null when invalid for `mode`. */
function parseCard(value: unknown, keys: readonly string[], mode: DeckMode): DeckCard | null {
  if (!hasExactKeys(value, keys) || typeof value.key !== 'string') return null;
  const parsed = parseCardKey(value.key);
  if (parsed === null || (parsed.spot === null) !== (mode === 'basic')) return null;
  const cards = parseCodes(value.cards, parsed.hand);
  const prior = parsePrior(value.prior);
  if (cards === null || prior === null) return null;
  const { key } = value;
  if (parsed.spot === null) {
    return prior.length === 0 ? { hand: parsed.hand, cards, key, origin: 'resumed' } : null;
  }
  return { spot: parsed.spot, hand: parsed.hand, cards, prior, key, origin: 'resumed' };
}

const RECORD_KEYS = ['schemaVersion', 'id', 'mode', 'size', 'startedAt', 'endedAt', 'status'];
const FOCUS_RECORD_KEYS = [...RECORD_KEYS, 'filter'];
const SLOT_KEYS = ['schemaVersion', 'deckId', 'mode', 'cards', 'position', 'retries'];
const TIMED_SLOT_KEYS = [...SLOT_KEYS, 'timer'];
const CARD_KEYS = ['key', 'cards', 'prior'];
const RETRY_KEYS = ['index', ...CARD_KEYS];

/** The deck, null when valid but not resumable (nothing stored, not started, finished or discarded), or
 *  'invalid'. */
function parse(slot: unknown, decks: readonly unknown[]): ResumableDeck | null | 'invalid' {
  if (slot === undefined) return null;
  if (
    !(hasExactKeys(slot, SLOT_KEYS) || hasExactKeys(slot, TIMED_SLOT_KEYS)) ||
    slot.schemaVersion !== DECK_RECORD_VERSION
  ) {
    return 'invalid';
  }
  const { mode, cards, retries, position } = slot;
  const timer = ANSWER_TIMERS.find((t) => t === slot.timer);
  if (Object.hasOwn(slot, 'timer') && timer === undefined) return 'invalid';
  if (mode !== 'basic' && mode !== 'advanced' && mode !== 'focus') return 'invalid';
  const id = typeof slot.deckId === 'string' ? DECK_ID.exec(slot.deckId) : null;
  const seed = Number(id?.[2]);
  if (id === null || seed > MAX_SEED) return 'invalid';

  const matching = decks.filter((d) => isPlain(d) && d.id === slot.deckId);
  const record = matching[0];
  if (
    matching.length !== 1 ||
    !hasExactKeys(record, mode === 'focus' ? FOCUS_RECORD_KEYS : RECORD_KEYS) ||
    record.schemaVersion !== DECK_RECORD_VERSION ||
    record.mode !== mode ||
    typeof record.size !== 'number' ||
    !DECK_SIZES.includes(record.size) ||
    !isIndex(record.startedAt) ||
    deckId(record.startedAt, seed) !== slot.deckId
  ) {
    return 'invalid';
  }
  if (record.status === 'finished' || record.status === 'discarded') return null;
  if (record.status !== 'in-progress' || record.endedAt !== null) return 'invalid';

  if (!Array.isArray(cards) || cards.length < 1 || cards.length > record.size) return 'invalid';
  const base: DeckCard[] = [];
  for (const value of cards as unknown[]) {
    const card = parseCard(value, CARD_KEYS, mode);
    if (card === null || base.some((c) => c.key === card.key)) return 'invalid';
    base.push(card);
  }

  if (!Array.isArray(retries) || retries.length > MAX_RETRIES) return 'invalid';
  const total = base.length + retries.length;
  const rebuilt: DeckRetry<DeckCard>[] = [];
  for (const value of retries as unknown[]) {
    const card = parseCard(value, RETRY_KEYS, mode);
    if (card === null) return 'invalid';
    const { index } = value as Plain;
    if (
      !isIndex(index) ||
      index < 1 ||
      index >= total ||
      index <= (rebuilt.at(-1)?.index ?? 0) ||
      !base.some((c) => c.key === card.key)
    ) {
      return 'invalid';
    }
    rebuilt.push({ index, card });
  }

  if (!isIndex(position) || position > total) return 'invalid';
  if (position === 0 || position === total) return null;
  return {
    mode,
    record: (mode === 'focus'
      ? { ...record, filter: focusFilterFrom(record.filter) }
      : record) as unknown as DeckRecord,
    seed,
    cards: base,
    retries: rebuilt,
    position,
    ...(timer === undefined ? {} : { timer }),
  } as ResumableDeck;
}

/** The stored deck to resume, or null unless every rule R1 holds (never throws). An invalid slot logs one fixed
 *  message (A-7); nothing is stored, deleted or rewritten. */
export function resumableDeck(slot: unknown, decks: readonly unknown[]): ResumableDeck | null {
  const deck = parse(slot, decks);
  if (deck !== 'invalid') return deck;
  console.error('Unfinished deck could not be resumed');
  return null;
}

/** In-session: the same value built from a run's state and the deck's timer; null unless 1 <= position < cards + retries (Q-2). */
export function resumableOf<C extends DeckCard>(
  record: DeckRecord,
  seed: number,
  cards: readonly C[],
  retries: readonly DeckRetry<C>[],
  position: number,
  timer?: AnswerTimer,
): ResumableDeck | null {
  if (position < 1 || position >= cards.length + retries.length) return null;
  return {
    mode: record.mode,
    record,
    seed,
    cards,
    retries,
    position,
    ...(timer === undefined ? {} : { timer }),
  } as ResumableDeck;
}

/** Cards not yet answered, retries added so far included. */
export function cardsLeft(deck: ResumableDeck): number {
  return deck.cards.length + deck.retries.length - deck.position;
}

const MODE_WORDS = { basic: 'Basic', advanced: 'Advanced', focus: 'Focus' } as const;

/** The unfinished deck's mode and cards left, e.g. "Basic · 16 cards left" (Home's Resume deck and TASK-7.9). */
export function unfinishedDeckText(deck: ResumableDeck): string {
  const left = cardsLeft(deck);
  return `${MODE_WORDS[deck.mode]} · ${String(left)} ${left === 1 ? 'card' : 'cards'} left`;
}
