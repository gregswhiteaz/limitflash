import { createContext, useCallback, useMemo, useState, type JSX, type ReactNode } from 'react';
import { deckRecordsFrom } from '../core/deck/deck-history';
import type { DeckRecord } from '../core/deck/deck-record';
import type { ResumableDeck } from '../core/deck/resume';
import type { AnswerRecord } from '../core/record/answer-record';
import { cardKey, schedulesFrom, type CardSchedule } from '../core/schedule/schedule';
import type { ProgressStore, StoredValue } from '../storage/progress-store';
import { StoredAnswersContext, StoredDecksContext } from './stored-answers';

export interface StoredProgressValue {
  /** The store drills write to; null outside a StorageGate, where nothing is saved (TASK-7.15 A-7). */
  readonly store: ProgressStore | null;
  /** The valid schedules StorageGate loaded, plus each schedule recorded since. */
  readonly schedules: ReadonlyMap<string, CardSchedule>;
  /** Adds a stored answer record and its card's new schedule to the session; null keeps the card's schedule (a
   *  retry, TASK-7.5 A-5). */
  readonly recordAnswer: (record: AnswerRecord, schedule: CardSchedule | null) => void;
  /** The deck Home offers to resume (TASK-7.6): the launch load's, then as each deck run last wrote its slot. */
  readonly unfinished: ResumableDeck | null;
  /** Sets `unfinished` (D-4). */
  readonly noteDeck: (deck: ResumableDeck | null) => void;
  /** Adds a stored deck record to the session, replacing the one with the same id (TASK-9.5). */
  readonly recordDeck: (record: DeckRecord) => void;
}

/** Default (no provider): no store, no schedules, nothing to resume, and recordAnswer, noteDeck and recordDeck do
 *  nothing. */
export const StoredProgressContext = createContext<StoredProgressValue>({
  store: null,
  schedules: new Map(),
  recordAnswer: () => undefined,
  unfinished: null,
  noteDeck: () => undefined,
  recordDeck: () => undefined,
});

/** The session's stored answers, schedules and deck records (TASK-7.15 D-8, TASK-9.5 D-1): the launch load, refreshed
 *  after each stored answer and finished deck. The answers are also provided through StoredAnswersContext, the deck
 *  records through StoredDecksContext. */
export function StoredProgressProvider({
  store,
  answers,
  schedules,
  unfinished: loaded = null,
  decks = [],
  children,
}: {
  readonly store: ProgressStore;
  /** Read once. */
  readonly answers: readonly AnswerRecord[];
  /** LoadedProgress.schedules; read once and validated. */
  readonly schedules: ReadonlyMap<string, StoredValue>;
  /** The launch load's resumable deck; read once. */
  readonly unfinished?: ResumableDeck | null;
  /** LoadedProgress.decks; read once and validated (A-2). */
  readonly decks?: readonly unknown[];
  readonly children: ReactNode;
}): JSX.Element {
  const [session, setSession] = useState(() => ({
    answers,
    schedules: schedulesFrom(schedules) as ReadonlyMap<string, CardSchedule>,
  }));
  const recordAnswer = useCallback((record: AnswerRecord, schedule: CardSchedule | null) => {
    setSession((held) => ({
      answers: [...held.answers, record],
      schedules:
        schedule === null
          ? held.schedules
          : new Map(held.schedules).set(cardKey(record.hand, record.spot), schedule),
    }));
  }, []);
  const [sessionDecks, setSessionDecks] = useState<readonly DeckRecord[]>(() =>
    deckRecordsFrom(decks),
  );
  const recordDeck = useCallback((record: DeckRecord) => {
    setSessionDecks((held) =>
      held.some((d) => d.id === record.id)
        ? held.map((d) => (d.id === record.id ? record : d))
        : [...held, record],
    );
  }, []);
  const [unfinished, noteDeck] = useState(loaded);
  const value = useMemo(
    () => ({ store, schedules: session.schedules, recordAnswer, unfinished, noteDeck, recordDeck }),
    [store, session.schedules, recordAnswer, unfinished, recordDeck],
  );
  return (
    <StoredAnswersContext.Provider value={session.answers}>
      <StoredDecksContext.Provider value={sessionDecks}>
        <StoredProgressContext.Provider value={value}>{children}</StoredProgressContext.Provider>
      </StoredDecksContext.Provider>
    </StoredAnswersContext.Provider>
  );
}
