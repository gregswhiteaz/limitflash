import { useContext, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import type { AdvancedDeckCard, BasicDeckCard } from '../core/deck/deck';
import {
  startDeckRecord,
  unfinishedDeckOf,
  type DeckMode,
  type DeckRecord,
  type UnfinishedDeck,
} from '../core/deck/deck-record';
import { resumableOf, type ResumableDeck } from '../core/deck/resume';
import { addRetry, isWrong, playedCards, type DeckRetry } from '../core/deck/retry';
import { rankChanges, type RankStep } from '../core/rank/rank';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, scheduleAnswer } from '../core/schedule/schedule';
import type { FocusFilter } from '../core/focus/focus-filter';
import type { DeckSize } from '../core/settings/settings';
import { timerMs } from '../core/timer/countdown';
import type { ProgressStore, StoredValue } from '../storage/progress-store';
import { storeSchedule } from '../storage/store-answer';
import { BROWSER_CLOCK, useCountdown, type Clock } from './countdown';
import { StoredAnswersContext } from './stored-answers';
import { StoredProgressContext } from './stored-progress';
import { useSettings } from './stored-settings';

/** Replaces the unfinished-deck slot. The slot is plain JSON data (a StoredValue). */
const writeSlot = (store: ProgressStore, slot: UnfinishedDeck): Promise<void> =>
  store.writeSlot('unfinishedDeck', slot as unknown as StoredValue);

const NO_CHANGES: readonly RankStep[] = [];

const logDeckError = (error: unknown): void => {
  console.error('Deck progress could not be saved', error);
};

/** Stores `record` as discarded, ended now, on the screen's write chain (TASK-7.9 D-4). The slot is left to the
 *  new deck's own write; the deck's answers are kept. */
export function discardDeck(
  store: ProgressStore,
  record: DeckRecord,
  chain: RefObject<Promise<void>>,
): void {
  chain.current = chain.current
    .then(() => store.putDeck({ ...record, status: 'discarded', endedAt: Date.now() }))
    .catch(logDeckError);
}

/**
 * One drill screen's deck (TASK-7.15): deals `build`'s cards in order, each Wrong card's retry among them
 * (TASK-7.5), and ends after the last (TASK-7.3 D-4). A retry answer is stored but never moves its card's schedule.
 * Inside a StorageGate it stores the deck record and the unfinished-deck slot, and stores each answer record
 * before its feedback shows (REQ-028.1); the schedule and slot writes follow in the background, all on one serial
 * chain. Outside one it stores nothing (A-7). Continuing the last card stores the record as finished (TASK-7.4).
 * With `resume` it continues that stored deck at its position and writes nothing at mount (TASK-7.6 A-5).
 * `end` ends it early over the cards answered so far (TASK-7.7). While the Settings answer timer (read when the deck
 * starts; a resumed deck keeps its stored one, TASK-7.16) is on, each card counts down from when it is shown and
 * calls `onTimeOut` at zero (TASK-10.4); the countdown pauses while the page is hidden (TASK-10.5).
 */
export function useDeckRun<C extends BasicDeckCard | AdvancedDeckCard, P>(options: {
  readonly mode: DeckMode;
  /** A Focus deck's filter, stored on its record (TASK-7.12); required for mode 'focus' only. */
  readonly filter?: FocusFilter;
  /** Builds a deck from the current session state; called once per deck, never in a state updater. */
  readonly build: (seed: number, now: number, size: DeckSize) => readonly C[];
  readonly seeds: () => number;
  /** Test hook (TASK-7.5 Q-2); default: the Settings deck size, read once when the deck starts (TASK-7.13). */
  readonly deckSize?: DeckSize;
  /** The write chain shared by consecutive decks of one drill screen (TASK-7.4 D-4); default: the deck's own. */
  readonly chain?: RefObject<Promise<void>>;
  /** A stored deck of the same mode to continue instead of building one (TASK-7.6); read once. */
  readonly resume?: ResumableDeck;
  /** Called once when the shown card's countdown reaches 0; the caller answers it as timed out (TASK-10.4). */
  readonly onTimeOut?: () => void;
  /** Test hook (TASK-10.4 A-6); default BROWSER_CLOCK. The countdown and `elapsed` read it. */
  readonly clock?: Clock;
}): {
  readonly record: DeckRecord;
  readonly card: C;
  /** True when the shown card is a retry card. */
  readonly retry: boolean;
  readonly pick: P | undefined;
  /** Milliseconds since the current card was shown; while the timer is on, time the page was hidden is left out. */
  readonly elapsed: () => number;
  /** Shows `pick`'s feedback once `answer` (built with deckId = record.id) is stored, then calls `onShown`.
   *  Only the first call per card is accepted (A-6, TASK-10.4 D-5). */
  readonly answer: (pick: P, answer: AnswerRecord, onShown?: () => void) => void;
  readonly next: () => void;
  /** Ends the deck early (TASK-7.7): pending cards and retries are dropped. While an answer is being saved, the deck
   *  ends once that write settles and the answer counts, its feedback never shown (A-3). */
  readonly end: () => void;
  /** Cards whose feedback has been shown (TASK-7.3 A-1). */
  readonly answered: number;
  /** The deck's card count, retries added so far included. */
  readonly total: number;
  /** True once the last card is continued or the deck is ended early; nothing more is dealt in this mount. */
  readonly ended: boolean;
  /** The deck's answer records: its earlier ones from the session, then each this mount accepted (TASK-7.4 A-1). */
  readonly answers: readonly AnswerRecord[];
  /** The rank changes caused by the deck's stored answers (TASK-9.10); empty until `ended` (A-4). */
  readonly rankChanges: readonly RankStep[];
  /** Whole seconds left on the shown card; null when the timer is off, the card is answered or the deck ended. */
  readonly secondsLeft: number | null;
} {
  const { deckSize: chosen, timer: settingsTimer } = useSettings();
  const {
    mode,
    filter,
    build,
    seeds,
    deckSize = chosen,
    resume,
    onTimeOut,
    clock = BROWSER_CLOCK,
  } = options;
  const { store, schedules, recordAnswer, noteDeck, recordDeck, bestAfter } =
    useContext(StoredProgressContext);
  const session = useContext(StoredAnswersContext);
  const start = () => {
    const seed = seeds();
    const now = Date.now();
    return {
      record: startDeckRecord(mode, deckSize, now, seed, filter),
      cards: build(seed, now, deckSize),
      seed,
      resumed: false,
    };
  };
  const [deck] = useState(() =>
    resume === undefined
      ? start()
      : {
          record: resume.record,
          cards: resume.cards as readonly C[],
          seed: resume.seed,
          resumed: true,
        },
  );
  const [retries, setRetries] = useState<readonly DeckRetry<C>[]>(
    () => (resume?.retries ?? []) as readonly DeckRetry<C>[],
  );
  const [index, setIndex] = useState(resume?.position ?? 0);
  const [ended, setEnded] = useState(false);
  /** The summary's count after an early end (TASK-7.7 Q-3). */
  const [cut, setCut] = useState<{ readonly answered: number; readonly total: number } | null>(
    null,
  );
  const [pick, setPick] = useState<P | undefined>();
  const [own, setOwn] = useState<readonly AnswerRecord[]>([]);
  const saving = useRef(false);
  const finished = useRef(false);
  const endRequested = useRef(false);
  const ownChain = useRef<Promise<void>>(Promise.resolve());
  const chain = options.chain ?? ownChain;
  const shownAt = useRef(0);
  // Read once when the deck starts, like its size (A-1); a resumed deck keeps its own (TASK-7.16).
  const [timer] = useState(() => resume?.timer ?? settingsTimer);
  const totalMs = timerMs(timer);
  // Set synchronously by the first accepted answer of the shown card (D-5); `locked` stops its countdown.
  const taken = useRef(false);
  const [locked, setLocked] = useState(false);
  // TASK-10.5 (timer on only, A-5): the shown card's hidden time so far, and since when the page is hidden.
  const pausedMs = useRef(0);
  const hiddenSince = useRef<number | null>(null);
  const [hidden, setHidden] = useState(() => totalMs !== null && clock.hidden?.() === true);

  useEffect(() => {
    const now = clock.now();
    shownAt.current = now;
    pausedMs.current = 0;
    hiddenSince.current = totalMs !== null && clock.hidden?.() === true ? now : null;
  }, [deck, index, clock, totalMs]);

  useEffect(() => {
    if (totalMs === null || clock.onVisibilityChange === undefined) return;
    return clock.onVisibilityChange(() => {
      const now = clock.now();
      const isHidden = clock.hidden?.() === true;
      if (isHidden && hiddenSince.current === null) {
        hiddenSince.current = now;
      } else if (!isHidden && hiddenSince.current !== null) {
        pausedMs.current += now - hiddenSince.current;
        hiddenSince.current = null;
      }
      setHidden(isHidden);
    });
  }, [clock, totalMs]);

  const secondsLeft = useCountdown({
    totalMs,
    card: index,
    startedAt: () => shownAt.current + pausedMs.current,
    stopped: locked || ended,
    paused: hidden,
    onZero: () => onTimeOut?.(),
    clock,
  });

  // Same values on a repeat run (StrictMode), so the writes are idempotent.
  useEffect(() => {
    if (store === null || deck.resumed) return;
    const { record, cards } = deck;
    // A new deck replaces the slot, so there is nothing to resume until it has an answer (Q-3).
    noteDeck(null);
    chain.current = chain.current
      .then(() => store.putDeck(record))
      .then(() => writeSlot(store, unfinishedDeckOf(record, cards, 0, [], timer)))
      .catch(logDeckError);
  }, [chain, deck, store, noteDeck, timer]);

  const played = playedCards(deck.cards, retries);
  const retry = retries.some((r) => r.index === index);

  // Once per deck, after every earlier write of this deck on the shared chain (D-5).
  const finish = (): void => {
    setEnded(true);
    if (store !== null && !finished.current) {
      finished.current = true;
      const finishedRecord: DeckRecord = {
        ...deck.record,
        status: 'finished',
        endedAt: Date.now(),
      };
      chain.current = chain.current
        .then(() => store.putDeck(finishedRecord))
        .then(() => recordDeck(finishedRecord))
        .catch(logDeckError);
    }
  };

  /** R1: ends with `count` cards answered; retries not yet played are dropped. */
  const endAfter = (count: number, list: readonly DeckRetry<C>[]): void => {
    setCut({
      answered: count,
      total: deck.cards.length + list.filter((r) => r.index < count).length,
    });
    noteDeck(null);
    finish();
  };

  const answer = (picked: P, answered: AnswerRecord, onShown?: () => void): void => {
    if (ended || pick !== undefined || saving.current || taken.current) return;
    taken.current = true;
    setLocked(true);
    // Added when the feedback shows, even if the write failed (A-4, A-6).
    const nextRetries = addRetry(deck.cards, retries, index, isWrong(answered), deck.seed);
    const show = (): void => {
      setOwn((list) => [...list, answered]);
      setRetries(nextRetries);
      setPick(picked);
      onShown?.();
    };
    if (store === null) {
      show();
      return;
    }
    saving.current = true;
    const { record, cards, seed } = deck;
    const position = index + 1;
    const previous = schedules.get(cardKey(answered.hand, answered.spot));
    chain.current = chain.current
      .then(() => store.addAnswer(answered, bestAfter(answered)))
      .then(
        async () => {
          saving.current = false;
          // A retry keeps its card's schedule (A-5).
          recordAnswer(
            answered,
            retry ? null : scheduleAnswer(previous, answered.grade, answered.answeredAt),
          );
          if (endRequested.current) {
            setOwn((list) => [...list, answered]);
            endAfter(position, nextRetries);
          } else {
            show();
            noteDeck(resumableOf(record, seed, cards, nextRetries, position, timer));
          }
          if (!retry) await storeSchedule(store, answered);
          await writeSlot(store, unfinishedDeckOf(record, cards, position, nextRetries, timer));
        },
        (error: unknown) => {
          saving.current = false;
          console.error('Answer could not be saved', error);
          // A newer version took over the database: nothing is shown as graded, the gate asks for a reload
          // (TASK-7.17 D-1).
          if (store.superseded()) return;
          if (endRequested.current) {
            setOwn((list) => [...list, answered]);
            endAfter(position, nextRetries);
          } else {
            show();
          }
        },
      )
      .catch(logDeckError);
  };

  const next = (): void => {
    if (ended) return;
    if (index + 1 < played.length) {
      setIndex(index + 1);
    } else {
      finish();
    }
    setPick(undefined);
    taken.current = false;
    setLocked(false);
  };

  const end = (): void => {
    if (ended) return;
    if (saving.current) {
      endRequested.current = true;
      return;
    }
    endAfter(index + (pick === undefined ? 0 : 1), retries);
  };

  // Hidden time does not count (TASK-10.5 Q-1); it is only tracked while the timer is on.
  const elapsed = (): number => {
    const now = clock.now();
    const hiddenNow = hiddenSince.current === null ? 0 : now - hiddenSince.current;
    return now - shownAt.current - pausedMs.current - hiddenNow;
  };

  const total = cut?.total ?? played.length;
  const answered = cut?.answered ?? (ended ? total : index + (pick === undefined ? 0 : 1));
  const changes = useMemo(
    () => (ended ? rankChanges(session, deck.record.id) : NO_CHANGES),
    [ended, session, deck.record.id],
  );
  const answers = [
    // By identity: a record this mount added to the session is the same object as in `own`.
    ...session.filter((r) => r.deckId === deck.record.id && !own.includes(r)),
    ...own,
  ];

  return {
    record: deck.record,
    card: played[index] as C,
    retry,
    pick,
    elapsed,
    answer,
    next,
    end,
    answered,
    total,
    ended,
    answers,
    rankChanges: changes,
    secondsLeft,
  };
}
