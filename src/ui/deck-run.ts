import { useContext, useEffect, useRef, useState } from 'react';
import type { AdvancedDeckCard, BasicDeckCard } from '../core/deck/deck';
import {
  startDeckRecord,
  unfinishedDeckOf,
  type DeckMode,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, scheduleAnswer } from '../core/schedule/schedule';
import { DEFAULT_SETTINGS } from '../core/settings/settings';
import type { ProgressStore, StoredValue } from '../storage/progress-store';
import { storeSchedule } from '../storage/store-answer';
import { StoredProgressContext } from './stored-progress';

const DECK_SIZE = DEFAULT_SETTINGS.deckSize; // Settings are read by TASK-7.13 (A-1).

/** Replaces the unfinished-deck slot. The slot is plain JSON data (a StoredValue). */
const writeSlot = (store: ProgressStore, slot: UnfinishedDeck): Promise<void> =>
  store.writeSlot('unfinishedDeck', slot as unknown as StoredValue);

const logDeckError = (error: unknown): void => {
  console.error('Deck progress could not be saved', error);
};

/**
 * One drill screen's deck (TASK-7.15): deals `build`'s cards in order and ends after the last (TASK-7.3 D-4).
 * Inside a StorageGate it stores the deck record and the unfinished-deck slot, and stores each answer record
 * before its feedback shows (REQ-028.1); the schedule and slot writes follow in the background, all on one serial
 * chain. Outside one it stores nothing (A-7).
 */
export function useDeckRun<C extends BasicDeckCard | AdvancedDeckCard, P>(options: {
  readonly mode: DeckMode;
  /** Builds a deck from the current session state; called once per deck, never in a state updater. */
  readonly build: (seed: number, now: number) => readonly C[];
  readonly seeds: () => number;
}): {
  readonly record: DeckRecord;
  readonly card: C;
  readonly pick: P | undefined;
  /** Milliseconds since the current card was shown. */
  readonly elapsed: () => number;
  /** Shows `pick`'s feedback once `answer` (built with deckId = record.id) is stored, then calls `onShown`.
   *  Ignored while a pick is shown or being saved (A-6). */
  readonly answer: (pick: P, answer: AnswerRecord, onShown?: () => void) => void;
  readonly next: () => void;
  /** Cards whose feedback has been shown (TASK-7.3 A-1). */
  readonly answered: number;
  /** The deck's card count. */
  readonly total: number;
  /** True once the last card is continued; nothing more is dealt in this mount. */
  readonly ended: boolean;
} {
  const { mode, build, seeds } = options;
  const { store, schedules, recordAnswer } = useContext(StoredProgressContext);
  const start = () => {
    const seed = seeds();
    const now = Date.now();
    return { record: startDeckRecord(mode, DECK_SIZE, now, seed), cards: build(seed, now) };
  };
  const [deck] = useState(start);
  const [index, setIndex] = useState(0);
  const [ended, setEnded] = useState(false);
  const [pick, setPick] = useState<P | undefined>();
  const saving = useRef(false);
  const chain = useRef<Promise<void>>(Promise.resolve());
  const shownAt = useRef(0);

  useEffect(() => {
    shownAt.current = performance.now();
  }, [deck, index]);

  // Same values on a repeat run (StrictMode), so the writes are idempotent.
  useEffect(() => {
    if (store === null) return;
    const { record, cards } = deck;
    chain.current = chain.current
      .then(() => store.putDeck(record))
      .then(() => writeSlot(store, unfinishedDeckOf(record, cards, 0)))
      .catch(logDeckError);
  }, [deck, store]);

  const answer = (picked: P, answered: AnswerRecord, onShown?: () => void): void => {
    if (ended || pick !== undefined || saving.current) return;
    const show = (): void => {
      setPick(picked);
      onShown?.();
    };
    if (store === null) {
      show();
      return;
    }
    saving.current = true;
    const { record, cards } = deck;
    const position = index + 1;
    const previous = schedules.get(cardKey(answered.hand, answered.spot));
    chain.current = chain.current
      .then(() => store.addAnswer(answered))
      .then(
        async () => {
          saving.current = false;
          recordAnswer(answered, scheduleAnswer(previous, answered.grade, answered.answeredAt));
          show();
          await storeSchedule(store, answered);
          await writeSlot(store, unfinishedDeckOf(record, cards, position));
        },
        (error: unknown) => {
          saving.current = false;
          console.error('Answer could not be saved', error);
          show();
        },
      )
      .catch(logDeckError);
  };

  const next = (): void => {
    if (index + 1 < deck.cards.length) {
      setIndex(index + 1);
    } else {
      setEnded(true);
    }
    setPick(undefined);
  };

  const elapsed = (): number => performance.now() - shownAt.current;

  const total = deck.cards.length;
  const answered = ended ? total : index + (pick === undefined ? 0 : 1);

  return {
    record: deck.record,
    card: deck.cards[index] as C,
    pick,
    elapsed,
    answer,
    next,
    answered,
    total,
    ended,
  };
}
